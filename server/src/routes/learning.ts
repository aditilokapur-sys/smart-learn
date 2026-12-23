import crypto from 'node:crypto';
import { Router } from 'express';
import { AttemptSubmission, ChildProfile, SubjectId, TopicProgress } from '../../../shared/types.js';
import { ALL_TOPICS, SUBJECT_META, getTopicById } from '../data/curriculum.js';
import { db, mapChildRow } from '../db/database.js';
import { AuthenticatedRequest, requireAuth } from '../middleware/auth.js';
import { adaptivePolicy, createInitialTopicProgress } from '../services/adaptiveEngine.js';
import { evaluateAndGrantRewards } from '../services/rewardEngine.js';

export const learningRouter = Router();
learningRouter.use(requireAuth);

function getAuthorizedChild(parentId: string, childId: string): ChildProfile | null {
  const row = db
    .prepare('SELECT * FROM children WHERE id = ? AND parent_id = ?')
    .get(childId, parentId) as Record<string, unknown> | undefined;
  return row ? mapChildRow(row) : null;
}

function getOrCreateProgress(child: ChildProfile, topicId: string): TopicProgress {
  const row = db
    .prepare('SELECT * FROM topic_progress WHERE child_id = ? AND topic_id = ?')
    .get(child.id, topicId) as Record<string, unknown> | undefined;

  if (row) {
    return {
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
      preferredModality: String(row.preferred_modality) as TopicProgress['preferredModality'],
      qValues: JSON.parse(String(row.q_values_json || '{}')),
      lastPracticedAt: row.last_practiced_at ? String(row.last_practiced_at) : null,
      nextReviewAt: row.next_review_at ? String(row.next_review_at) : null,
    };
  }

  const topic = getTopicById(topicId)!;
  const initial = createInitialTopicProgress(child, topic);
  saveProgress(initial);
  return initial;
}

function saveProgress(p: TopicProgress): void {
  db.prepare(
    `INSERT INTO topic_progress (
      child_id, topic_id, subject_id, current_level, mastery_score,
      correct_count, incorrect_count, attempts_count, repeated_mistakes,
      avg_time_ms, completed_count, preferred_modality, q_values_json,
      last_practiced_at, next_review_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(child_id, topic_id) DO UPDATE SET
      current_level = excluded.current_level,
      mastery_score = excluded.mastery_score,
      correct_count = excluded.correct_count,
      incorrect_count = excluded.incorrect_count,
      attempts_count = excluded.attempts_count,
      repeated_mistakes = excluded.repeated_mistakes,
      avg_time_ms = excluded.avg_time_ms,
      completed_count = excluded.completed_count,
      preferred_modality = excluded.preferred_modality,
      q_values_json = excluded.q_values_json,
      last_practiced_at = excluded.last_practiced_at,
      next_review_at = excluded.next_review_at`
  ).run(
    p.childId,
    p.topicId,
    p.subjectId,
    p.currentLevel,
    p.masteryScore,
    p.correctCount,
    p.incorrectCount,
    p.attemptsCount,
    p.repeatedMistakes,
    p.avgTimeMs,
    p.completedCount,
    p.preferredModality,
    JSON.stringify(p.qValues),
    p.lastPracticedAt,
    p.nextReviewAt
  );
}

learningRouter.get('/curriculum', (req: AuthenticatedRequest, res) => {
  const childId = String(req.query.childId || '');
  const subjectFilter = req.query.subject ? String(req.query.subject) : undefined;
  const searchQuery = req.query.q ? String(req.query.q).trim().toLowerCase() : '';

  const child = childId ? getAuthorizedChild(req.auth!.parentId, childId) : null;
  const disabledSet = new Set(child?.disabledTopics || []);

  let topics = ALL_TOPICS.filter((t) => !disabledSet.has(t.id));
  if (subjectFilter) {
    topics = topics.filter((t) => t.subjectId === subjectFilter);
  }
  if (searchQuery) {
    topics = topics.filter(
      (t) =>
        t.title.toLowerCase().includes(searchQuery) ||
        t.shortDescription.toLowerCase().includes(searchQuery) ||
        t.tags.some((tag) => tag.toLowerCase().includes(searchQuery))
    );
  }

  const progressMap: Record<string, TopicProgress> = {};
  if (child) {
    for (const t of topics) {
      progressMap[t.id] = getOrCreateProgress(child, t.id);
    }
  }

  res.json({
    subjects: Object.values(SUBJECT_META),
    topics,
    progressMap,
  });
});

learningRouter.get('/adaptive-next/:childId/:topicId', (req: AuthenticatedRequest, res) => {
  const child = getAuthorizedChild(req.auth!.parentId, String(req.params.childId));
  if (!child) {
    res.status(404).json({ error: 'Child profile not found.' });
    return;
  }

  const topic = getTopicById(String(req.params.topicId));
  if (!topic) {
    res.status(404).json({ error: 'Topic not found.' });
    return;
  }

  const excludeId = req.query.exclude ? String(req.query.exclude) : undefined;
  const progress = getOrCreateProgress(child, topic.id);
  const decision = adaptivePolicy.selectNextActivity(child, topic, progress, excludeId);

  res.json({
    topic,
    progress,
    decision,
  });
});

learningRouter.get('/daily-plan/:childId', (req: AuthenticatedRequest, res) => {
  const child = getAuthorizedChild(req.auth!.parentId, String(req.params.childId));
  if (!child) {
    res.status(404).json({ error: 'Child profile not found.' });
    return;
  }

  const disabled = new Set(child.disabledTopics);
  const subjects: SubjectId[] = ['maths', 'english', 'gk', 'evs'];

  const planItems = subjects.map((subjectId) => {
    const subjectTopics = ALL_TOPICS.filter((t) => t.subjectId === subjectId && !disabled.has(t.id));
    const progresses = subjectTopics.map((t) => getOrCreateProgress(child, t.id));
    // Prefer spaced review due items, then lowest completed count
    const prioritized = [...progresses].sort((a, b) => {
      const aDue = a.nextReviewAt && new Date(a.nextReviewAt).getTime() <= Date.now() ? 1 : 0;
      const bDue = b.nextReviewAt && new Date(b.nextReviewAt).getTime() <= Date.now() ? 1 : 0;
      if (aDue !== bDue) return bDue - aDue;
      return a.completedCount - b.completedCount;
    });
    const chosenProgress = prioritized[0];
    const chosenTopic = getTopicById(chosenProgress.topicId)!;
    const decision = adaptivePolicy.selectNextActivity(child, chosenTopic, chosenProgress);
    return {
      subject: SUBJECT_META[subjectId],
      minutes: child.dailyPlanMinutes[subjectId],
      topic: chosenTopic,
      progress: chosenProgress,
      decision,
    };
  });

  const reviewQueue = ALL_TOPICS.filter((t) => !disabled.has(t.id))
    .map((t) => ({ topic: t, progress: getOrCreateProgress(child, t.id) }))
    .filter(
      ({ progress }) =>
        progress.nextReviewAt && new Date(progress.nextReviewAt).getTime() <= Date.now()
    );

  res.json({ planItems, reviewQueue });
});

learningRouter.post('/attempt', (req: AuthenticatedRequest, res) => {
  const submission = req.body as AttemptSubmission;
  const child = getAuthorizedChild(req.auth!.parentId, submission.childId);
  if (!child) {
    res.status(404).json({ error: 'Child profile not found.' });
    return;
  }

  const topic = getTopicById(submission.topicId);
  if (!topic) {
    res.status(404).json({ error: 'Topic not found.' });
    return;
  }

  // Guard against accidental double-submissions within 3 seconds for the same activity
  const recentSame = db
    .prepare(
      `SELECT created_at FROM activity_attempts
       WHERE child_id = ? AND activity_id = ? AND completed = 1
       ORDER BY created_at DESC LIMIT 1`
    )
    .get(child.id, submission.activityId) as { created_at: string } | undefined;

  if (recentSame && Date.now() - new Date(recentSame.created_at).getTime() < 3000) {
    const currentProgress = getOrCreateProgress(child, topic.id);
    const nextAdaptiveDecision = adaptivePolicy.selectNextActivity(
      child,
      topic,
      currentProgress,
      submission.activityId
    );
    res.json({
      updatedProgress: currentProgress,
      starsEarned: 0,
      pointsEarned: 0,
      newBadges: [],
      newSticker: null,
      newCertificate: null,
      encouragingMessage: "You're doing great!",
      isPracticeRepeat: true,
      levelChanged: 'same',
      rewardSignal: 0,
      nextAdaptiveDecision,
    });
    return;
  }

  const priorCompletedRow = db
    .prepare(
      `SELECT COUNT(*) as cnt FROM activity_attempts
       WHERE child_id = ? AND activity_id = ? AND completed = 1 AND is_correct = 1`
    )
    .get(child.id, submission.activityId) as { cnt: number };
  const alreadyCompletedBefore = Number(priorCompletedRow?.cnt || 0) > 0;

  const currentProgress = getOrCreateProgress(child, topic.id);
  const { updated, levelChanged, rewardSignal } = adaptivePolicy.updateAfterAttempt(
    child,
    currentProgress,
    submission
  );

  saveProgress(updated);

  db.prepare(
    `INSERT INTO activity_attempts (
      id, child_id, topic_id, subject_id, activity_id, activity_type,
      modality, level, is_correct, attempts_used, time_taken_ms, hint_used, completed, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    crypto.randomUUID(),
    child.id,
    topic.id,
    submission.subjectId,
    submission.activityId,
    submission.activityType,
    submission.modality,
    submission.level,
    submission.isCorrect ? 1 : 0,
    submission.attemptsUsed || 1,
    submission.timeTakenMs || 0,
    submission.hintUsed ? 1 : 0,
    submission.completed ? 1 : 0,
    new Date().toISOString()
  );

  const rewards = evaluateAndGrantRewards(
    child,
    updated,
    submission,
    levelChanged,
    alreadyCompletedBefore
  );
  const nextAdaptiveDecision = adaptivePolicy.selectNextActivity(
    child,
    topic,
    updated,
    submission.activityId
  );

  res.json({
    updatedProgress: updated,
    ...rewards,
    levelChanged,
    rewardSignal,
    nextAdaptiveDecision,
  });
});

learningRouter.post('/favorite/:childId/:topicId', (req: AuthenticatedRequest, res) => {
  const child = getAuthorizedChild(req.auth!.parentId, String(req.params.childId));
  if (!child) {
    res.status(404).json({ error: 'Child profile not found.' });
    return;
  }

  const topicId = String(req.params.topicId);
  const favs = new Set(child.favoriteTopics);
  if (favs.has(topicId)) favs.delete(topicId);
  else favs.add(topicId);

  const updatedFavs = Array.from(favs);
  db.prepare('UPDATE children SET favorite_topics_json = ? WHERE id = ?').run(
    JSON.stringify(updatedFavs),
    child.id
  );

  res.json({ favoriteTopics: updatedFavs });
});

learningRouter.post('/onboarding-complete/:childId', (req: AuthenticatedRequest, res) => {
  const child = getAuthorizedChild(req.auth!.parentId, String(req.params.childId));
  if (!child) {
    res.status(404).json({ error: 'Child profile not found.' });
    return;
  }
  db.prepare('UPDATE children SET onboarding_completed = 1 WHERE id = ?').run(child.id);
  res.json({ onboardingCompleted: true });
});
