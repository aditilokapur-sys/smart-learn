import { Router } from 'express';
import {
  AccessibilitySettings,
  AchievementCertificate,
  ChildProfile,
  DailyPlanMinutes,
  LearningMethod,
  MascotId,
  ParentAnalyticsReport,
  RewardBadge,
  SubjectId,
  TopicProgress,
} from '../../../shared/types.js';
import { SUBJECT_META, getTopicById } from '../data/curriculum.js';
import { db, mapChildRow } from '../db/database.js';
import { AuthenticatedRequest, requireAuth } from '../middleware/auth.js';
import { buildSupportiveParentSuggestions } from '../services/adaptiveEngine.js';
import { STICKER_CATALOG } from '../services/rewardEngine.js';

export const parentRouter = Router();
parentRouter.use(requireAuth);

function getAuthorizedChild(parentId: string, childId: string): ChildProfile | null {
  const row = db
    .prepare('SELECT * FROM children WHERE id = ? AND parent_id = ?')
    .get(childId, parentId) as Record<string, unknown> | undefined;
  return row ? mapChildRow(row) : null;
}

parentRouter.post('/verify-pin', (req: AuthenticatedRequest, res) => {
  const { pinCode } = req.body as { pinCode?: string };
  const row = db
    .prepare('SELECT pin_code FROM parents WHERE id = ?')
    .get(req.auth!.parentId) as { pin_code: string } | undefined;

  if (!row || row.pin_code !== String(pinCode || '')) {
    res.status(403).json({ valid: false, error: 'PIN does not match.' });
    return;
  }
  res.json({ valid: true });
});

parentRouter.get('/report/:childId', (req: AuthenticatedRequest, res) => {
  const child = getAuthorizedChild(req.auth!.parentId, String(req.params.childId));
  if (!child) {
    res.status(404).json({ error: 'Child profile not found.' });
    return;
  }

  const progRows = db
    .prepare('SELECT * FROM topic_progress WHERE child_id = ?')
    .all(child.id) as Array<Record<string, unknown>>;

  const topicProgress: TopicProgress[] = progRows.map((row) => ({
    childId: String(row.child_id),
    topicId: String(row.topic_id),
    subjectId: String(row.subject_id) as SubjectId,
    currentLevel: Number(row.current_level) as TopicProgress['currentLevel'],
    masteryScore: Number(row.mastery_score),
    correctCount: Number(row.correct_count),
    incorrectCount: Number(row.incorrect_count),
    attemptsCount: Number(row.attempts_count),
    repeatedMistakes: Number(row.repeated_mistakes),
    avgTimeMs: Number(row.avg_time_ms),
    completedCount: Number(row.completed_count),
    preferredModality: String(row.preferred_modality) as LearningMethod,
    qValues: JSON.parse(String(row.q_values_json || '{}')),
    lastPracticedAt: row.last_practiced_at ? String(row.last_practiced_at) : null,
    nextReviewAt: row.next_review_at ? String(row.next_review_at) : null,
  }));

  const attemptRows = db
    .prepare('SELECT * FROM activity_attempts WHERE child_id = ? ORDER BY created_at DESC LIMIT 30')
    .all(child.id) as Array<Record<string, unknown>>;

  const subjects: SubjectId[] = ['maths', 'english', 'gk', 'evs'];
  const subjectSummary = subjects.map((subjectId) => {
    const items = topicProgress.filter((p) => p.subjectId === subjectId);
    const subjectAttempts = attemptRows.filter((a) => String(a.subject_id) === subjectId);
    const totalCorrect = items.reduce((sum, p) => sum + p.correctCount, 0);
    const totalTries = items.reduce((sum, p) => sum + p.attemptsCount, 0);
    const avgLevel =
      items.length > 0
        ? Number((items.reduce((sum, p) => sum + p.currentLevel, 0) / items.length).toFixed(1))
        : child.initialLevel;
    const masteryPercent =
      items.length > 0
        ? Math.round((items.reduce((sum, p) => sum + p.masteryScore, 0) / items.length) * 100)
        : 25;
    const totalMs = subjectAttempts.reduce((sum, a) => sum + Number(a.time_taken_ms || 0), 0);

    const practiced = items.filter((p) => p.attemptsCount > 0 || p.completedCount > 0);
    const completedActivities = items.reduce((sum, p) => sum + p.completedCount, 0);

    return {
      subjectId,
      subjectName: SUBJECT_META[subjectId].name,
      averageLevel: avgLevel,
      masteryPercent,
      completedActivities,
      totalTimeMinutes:
        practiced.length > 0
          ? Math.max(practiced.length, Math.round(totalMs / 60000) + completedActivities * 2)
          : 0,
      accuracyPercent: totalTries > 0 ? Math.round((totalCorrect / totalTries) * 100) : 0,
      topicsStarted: practiced.length,
    };
  });

  // Build 7-day weekly activity chart
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const weeklyActivity = Array.from({ length: 7 }, (_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - idx));
    const dateKey = d.toISOString().slice(0, 10);
    const dayAttempts = attemptRows.filter((a) => String(a.created_at).startsWith(dateKey));
    const minutes = Math.round(
      dayAttempts.reduce((sum, a) => sum + Number(a.time_taken_ms || 0), 0) / 60000
    ) + (dayAttempts.length > 0 ? dayAttempts.length * 2 : 0);
    const starsEarned = dayAttempts.reduce((sum, a) => sum + (Number(a.is_correct) ? 2 : 1), 0);

    return {
      dayLabel: dayNames[d.getDay()],
      minutes,
      activitiesCompleted: dayAttempts.length,
      starsEarned,
    };
  });

  const badgeRows = db
    .prepare('SELECT * FROM child_badges WHERE child_id = ? ORDER BY earned_at DESC')
    .all(child.id) as Array<Record<string, unknown>>;
  const badges: RewardBadge[] = badgeRows.map((b) => ({
    id: String(b.badge_id),
    title: String(b.title),
    description: String(b.description),
    icon: String(b.icon),
    category: String(b.category) as RewardBadge['category'],
    earnedAt: String(b.earned_at),
  }));

  const stickerRows = db
    .prepare('SELECT sticker_id, unlocked_at FROM child_stickers WHERE child_id = ?')
    .all(child.id) as Array<{ sticker_id: string; unlocked_at: string }>;
  const stickerMap = new Map(stickerRows.map((s) => [s.sticker_id, s.unlocked_at]));
  const stickers = STICKER_CATALOG.map((s) => ({
    ...s,
    unlocked: stickerMap.has(s.id),
    unlockedAt: stickerMap.get(s.id),
  }));

  const certRows = db
    .prepare('SELECT * FROM child_certificates WHERE child_id = ? ORDER BY issued_at DESC')
    .all(child.id) as Array<Record<string, unknown>>;
  const certificates: AchievementCertificate[] = certRows.map((c) => ({
    id: String(c.id),
    childName: String(c.child_name),
    title: String(c.title),
    subjectLabel: String(c.subject_label),
    starsEarned: Number(c.stars_earned),
    issuedAt: String(c.issued_at),
  }));

  const recentHistory = attemptRows.slice(0, 12).map((a) => {
    const topicId = String(a.topic_id);
    const topic = getTopicById(topicId);
    return {
      id: String(a.id),
      topicId,
      topicTitle: topic?.title || topicId,
      subjectId: String(a.subject_id) as SubjectId,
      activityType: String(a.activity_type) as ParentAnalyticsReport['recentHistory'][number]['activityType'],
      isCorrect: Boolean(a.is_correct),
      timeTakenMs: Number(a.time_taken_ms),
      createdAt: String(a.created_at),
    };
  });

  const report: ParentAnalyticsReport = {
    child,
    subjectSummary,
    topicProgress,
    weeklyActivity,
    supportiveSuggestions: buildSupportiveParentSuggestions(child, topicProgress),
    recentHistory,
    rewards: { badges, stickers, certificates },
  };

  res.json(report);
});

parentRouter.put('/child/:childId/settings', (req: AuthenticatedRequest, res) => {
  const child = getAuthorizedChild(req.auth!.parentId, String(req.params.childId));
  if (!child) {
    res.status(404).json({ error: 'Child profile not found.' });
    return;
  }

  const body = req.body as {
    accessibility?: Partial<AccessibilitySettings>;
    dailyPlanMinutes?: Partial<DailyPlanMinutes>;
    preferredLearningMethod?: LearningMethod;
    preferredLanguage?: ChildProfile['preferredLanguage'];
    learningGoals?: string;
    disabledTopics?: string[];
    mascot?: MascotId;
  };

  const nextAccessibility: AccessibilitySettings = {
    ...child.accessibility,
    ...(body.accessibility || {}),
    ...(body.preferredLanguage ? { language: body.preferredLanguage } : {}),
  };

  const nextDailyPlan: DailyPlanMinutes = {
    ...child.dailyPlanMinutes,
    ...(body.dailyPlanMinutes || {}),
  };

  const nextLang = body.preferredLanguage || nextAccessibility.language || child.preferredLanguage;
  const nextMethod = body.preferredLearningMethod || child.preferredLearningMethod;
  const nextGoals = body.learningGoals !== undefined ? body.learningGoals : child.learningGoals;
  const nextDisabled = body.disabledTopics !== undefined ? body.disabledTopics : child.disabledTopics;
  const nextMascot = body.mascot || child.mascot;

  db.prepare(
    `UPDATE children SET
      preferred_language = ?,
      preferred_learning_method = ?,
      learning_goals = ?,
      mascot = ?,
      accessibility_json = ?,
      daily_plan_minutes_json = ?,
      disabled_topics_json = ?
     WHERE id = ?`
  ).run(
    nextLang,
    nextMethod,
    nextGoals,
    nextMascot,
    JSON.stringify(nextAccessibility),
    JSON.stringify(nextDailyPlan),
    JSON.stringify(nextDisabled),
    child.id
  );

  const updatedRow = db.prepare('SELECT * FROM children WHERE id = ?').get(child.id) as Record<string, unknown>;
  res.json({ child: mapChildRow(updatedRow) });
});
