import {
  ActivityPayload,
  AdaptiveDecision,
  AttemptSubmission,
  ChildProfile,
  LearningLevel,
  LearningMethod,
  SubjectId,
  TopicDefinition,
  TopicProgress,
} from '../../../shared/types.js';
import { ALL_TOPICS, getTopicById } from '../data/curriculum.js';

export type AdaptiveAction = AdaptiveDecision['recommendedAction'];

export interface AdaptivePolicy {
  selectNextActivity(
    child: ChildProfile,
    topic: TopicDefinition,
    progress: TopicProgress,
    excludeActivityId?: string
  ): AdaptiveDecision;
  updateAfterAttempt(
    child: ChildProfile,
    progress: TopicProgress,
    submission: AttemptSubmission
  ): { updated: TopicProgress; levelChanged: 'up' | 'down' | 'same'; rewardSignal: number };
}

const DEFAULT_Q_VALUES: Record<AdaptiveAction, number> = {
  scaffold_down_visual: 0.45,
  audio_hint_step: 0.45,
  practice_same_different_activity: 0.55,
  advance_difficulty: 0.35,
  spaced_revision: 0.4,
};

export function createInitialTopicProgress(child: ChildProfile, topic: TopicDefinition): TopicProgress {
  let startLevel: LearningLevel = child.initialLevel || 1;
  // Personalize starting level by demonstrated readiness from onboarding, not age alone
  if (topic.subjectId === 'maths') {
    if (child.recognizesNumbers === 'not_yet') startLevel = 1;
    else if (child.recognizesNumbers === 'emerging' && startLevel > 2) startLevel = 2;
  } else if (topic.subjectId === 'english') {
    if (child.recognizesAlphabets === 'not_yet' || child.readingAbility === 'pre_reader') {
      startLevel = Math.min(startLevel, 2) as LearningLevel;
    }
  }

  const clampedLevel = Math.max(topic.minLevel, Math.min(topic.maxLevel, startLevel)) as LearningLevel;

  return {
    childId: child.id,
    topicId: topic.id,
    subjectId: topic.subjectId,
    currentLevel: clampedLevel,
    masteryScore: 0.25 + (clampedLevel - 1) * 0.1,
    correctCount: 0,
    incorrectCount: 0,
    attemptsCount: 0,
    repeatedMistakes: 0,
    avgTimeMs: 0,
    completedCount: 0,
    preferredModality: child.preferredLearningMethod || 'Mixed',
    qValues: { ...DEFAULT_Q_VALUES },
    lastPracticedAt: null,
    nextReviewAt: null,
  };
}

function clampLevel(val: number, minLevel: LearningLevel, maxLevel: LearningLevel): LearningLevel {
  return Math.max(minLevel, Math.min(maxLevel, val)) as LearningLevel;
}

function pickModality(child: ChildProfile, progress: TopicProgress, action: AdaptiveAction): LearningMethod {
  if (action === 'scaffold_down_visual') {
    return child.learnsThroughPictures === 'strong' ? 'Visual' : 'Mixed';
  }
  if (action === 'audio_hint_step') {
    return child.learnsThroughAudio !== 'developing' ? 'Audio' : 'Mixed';
  }
  return progress.preferredModality || child.preferredLearningMethod || 'Mixed';
}

function scoreActivityCandidate(
  activity: ActivityPayload,
  targetLevel: LearningLevel,
  targetModality: LearningMethod,
  excludeActivityId?: string
): number {
  let score = 0;
  if (activity.id === excludeActivityId) score -= 50;
  const levelDiff = Math.abs(activity.level - targetLevel);
  score += Math.max(0, 30 - levelDiff * 12);
  if (activity.modality === targetModality) score += 15;
  else if (activity.modality === 'Mixed') score += 8;
  return score;
}

export class ReinforcementAdaptivePolicy implements AdaptivePolicy {
  private readonly learningRate = 0.25;
  private readonly discount = 0.7;

  selectNextActivity(
    child: ChildProfile,
    topic: TopicDefinition,
    progress: TopicProgress,
    excludeActivityId?: string
  ): AdaptiveDecision {
    const q = { ...DEFAULT_Q_VALUES, ...progress.qValues };
    const isDueForReview = Boolean(
      progress.nextReviewAt && new Date(progress.nextReviewAt).getTime() <= Date.now()
    );

    let chosenAction: AdaptiveAction = 'practice_same_different_activity';
    let targetLevel: LearningLevel = clampLevel(progress.currentLevel, topic.minLevel, topic.maxLevel);
    let reasonForParent = `Practicing ${topic.title} at Level ${targetLevel}.`;
    let gentleMessageForChild = `Let's explore ${topic.title} together!`;

    if (isDueForReview && progress.completedCount > 0) {
      chosenAction = 'spaced_revision';
      targetLevel = clampLevel(Math.max(topic.minLevel, progress.currentLevel - 1), topic.minLevel, topic.maxLevel);
      reasonForParent = `Spaced repetition review scheduled to strengthen retention in ${topic.title}.`;
      gentleMessageForChild = `Let's do a quick friendly recap of ${topic.title}!`;
    } else if (progress.repeatedMistakes >= 2 || progress.masteryScore < 0.35) {
      chosenAction =
        child.learnsThroughAudio === 'strong' && q.audio_hint_step > q.scaffold_down_visual
          ? 'audio_hint_step'
          : 'scaffold_down_visual';
      targetLevel = clampLevel(progress.currentLevel - 1, topic.minLevel, topic.maxLevel);
      reasonForParent = `Reduced difficulty to Level ${targetLevel} with visual & audio scaffolding to build confidence.`;
      gentleMessageForChild = `Let's take a gentle step with pictures and helpful hints!`;
    } else if (progress.masteryScore >= 0.78 && progress.correctCount >= 2) {
      chosenAction = 'advance_difficulty';
      targetLevel = clampLevel(progress.currentLevel + 1, topic.minLevel, topic.maxLevel);
      reasonForParent = `Strong mastery (${Math.round(progress.masteryScore * 100)}%) — advancing to Level ${targetLevel}.`;
      gentleMessageForChild = `You're doing wonderfully! Ready for a fun new challenge?`;
    } else {
      // Contextual Q-value selection among practice & modality support
      const candidates: AdaptiveAction[] = ['practice_same_different_activity', 'audio_hint_step', 'scaffold_down_visual'];
      chosenAction = candidates.reduce((best, act) => (q[act] > q[best] ? act : best), candidates[0]);
      reasonForParent = `Reinforcing ${topic.title} at Level ${targetLevel} using ${child.preferredLearningMethod} cues.`;
    }

    const recommendedModality = pickModality(child, progress, chosenAction);

    const sortedActivities = [...topic.activities].sort(
      (a, b) =>
        scoreActivityCandidate(b, targetLevel, recommendedModality, excludeActivityId) -
        scoreActivityCandidate(a, targetLevel, recommendedModality, excludeActivityId)
    );

    const chosenActivity = sortedActivities[0] || topic.activities[0];

    return {
      recommendedAction: chosenAction,
      targetLevel,
      recommendedModality,
      activity: chosenActivity,
      reasonForParent,
      gentleMessageForChild,
      needsReviewBadge: isDueForReview,
      rewardSignal: q[chosenAction] ?? 0.5,
    };
  }

  updateAfterAttempt(
    child: ChildProfile,
    progress: TopicProgress,
    submission: AttemptSubmission
  ): { updated: TopicProgress; levelChanged: 'up' | 'down' | 'same'; rewardSignal: number } {
    const topic = getTopicById(progress.topicId);
    const minLevel = topic?.minLevel ?? 1;
    const maxLevel = topic?.maxLevel ?? 5;

    const totalAttempts = progress.attemptsCount + 1;
    const newAvgTime =
      progress.attemptsCount === 0
        ? submission.timeTakenMs
        : (progress.avgTimeMs * progress.attemptsCount + submission.timeTakenMs) / totalAttempts;

    let masteryDelta = 0;
    let repeatedMistakes = progress.repeatedMistakes;
    let correctCount = progress.correctCount;
    let incorrectCount = progress.incorrectCount;

    if (submission.isCorrect) {
      correctCount += 1;
      repeatedMistakes = 0;
      const attemptBonus = submission.attemptsUsed === 1 && !submission.hintUsed ? 0.16 : 0.1;
      masteryDelta = attemptBonus;
    } else {
      incorrectCount += 1;
      repeatedMistakes += 1;
      masteryDelta = -0.09;
    }

    const newMastery = Math.max(0.1, Math.min(1.0, progress.masteryScore + masteryDelta));

    // Determine RL reward signal (bounded -1 to +1)
    const speedFactor = submission.timeTakenMs > 0 && submission.timeTakenMs < 15000 ? 0.15 : 0;
    const rewardSignal = submission.isCorrect
      ? Math.min(1, 0.7 + speedFactor - (submission.attemptsUsed - 1) * 0.15)
      : -0.35;

    // Infer which action produced this outcome and update its Q-value via temporal-difference update
    const inferredAction: AdaptiveAction =
      repeatedMistakes >= 2
        ? 'scaffold_down_visual'
        : submission.level > progress.currentLevel
          ? 'advance_difficulty'
          : submission.modality === 'Audio'
            ? 'audio_hint_step'
            : 'practice_same_different_activity';

    const qValues = { ...DEFAULT_Q_VALUES, ...progress.qValues };
    const maxNextQ = Math.max(...Object.values(qValues));
    qValues[inferredAction] = Number(
      (
        qValues[inferredAction] +
        this.learningRate * (rewardSignal + this.discount * maxNextQ - qValues[inferredAction])
      ).toFixed(4)
    );

    // Adjust topic level independently from age/disability
    let nextLevel: LearningLevel = progress.currentLevel;
    let levelChanged: 'up' | 'down' | 'same' = 'same';

    if (repeatedMistakes >= 2 && progress.currentLevel > minLevel) {
      nextLevel = clampLevel(progress.currentLevel - 1, minLevel, maxLevel);
      levelChanged = 'down';
    } else if (newMastery >= 0.78 && submission.isCorrect && repeatedMistakes === 0 && progress.currentLevel < maxLevel) {
      nextLevel = clampLevel(progress.currentLevel + 1, minLevel, maxLevel);
      levelChanged = 'up';
    }

    // Spaced repetition scheduling
    const reviewDays =
      newMastery >= 0.85 ? 7 : newMastery >= 0.6 ? 3 : repeatedMistakes >= 1 ? 1 : 2;
    const now = new Date();
    const nextReviewAt = new Date(now.getTime() + reviewDays * 86400_000).toISOString();

    // Update preferred modality subtly if child succeeds well with a modality
    const preferredModality =
      submission.isCorrect && submission.attemptsUsed === 1 && submission.modality !== 'Mixed'
        ? submission.modality
        : progress.preferredModality || child.preferredLearningMethod;

    return {
      updated: {
        ...progress,
        currentLevel: nextLevel,
        masteryScore: Number(newMastery.toFixed(3)),
        correctCount,
        incorrectCount,
        attemptsCount: totalAttempts,
        repeatedMistakes,
        avgTimeMs: Math.round(newAvgTime),
        completedCount: progress.completedCount + (submission.completed ? 1 : 0),
        preferredModality,
        qValues,
        lastPracticedAt: now.toISOString(),
        nextReviewAt,
      },
      levelChanged,
      rewardSignal,
    };
  }
}

export const adaptivePolicy = new ReinforcementAdaptivePolicy();

export function buildSupportiveParentSuggestions(
  child: ChildProfile,
  progressList: TopicProgress[]
): string[] {
  const suggestions: string[] = [];

  const improving = progressList
    .filter((p) => p.masteryScore >= 0.65 && p.correctCount >= 3)
    .sort((a, b) => b.masteryScore - a.masteryScore);

  const needsGentlePractice = progressList
    .filter((p) => p.masteryScore < 0.48 || p.repeatedMistakes >= 2)
    .sort((a, b) => a.masteryScore - b.masteryScore);

  const dueForReview = progressList.filter(
    (p) => p.nextReviewAt && new Date(p.nextReviewAt).getTime() <= Date.now()
  );

  if (improving.length > 0) {
    const topTopic = getTopicById(improving[0].topicId);
    if (topTopic) {
      suggestions.push(
        `${child.name} is showing steady confidence in ${topTopic.title} (${Math.round(
          improving[0].masteryScore * 100
        )}% mastery). Celebrate this effort!`
      );
    }
  }

  if (needsGentlePractice.length > 0) {
    const t = getTopicById(needsGentlePractice[0].topicId);
    if (t) {
      const modalityTip =
        child.learnsThroughPictures === 'strong'
          ? 'using visual objects and step-by-step stories'
          : 'with slow audio narration and guided hints';
      suggestions.push(
        `${child.name} may enjoy extra calm practice in ${t.title} ${modalityTip}.`
      );
    }
  }

  if (dueForReview.length > 0) {
    const t = getTopicById(dueForReview[0].topicId);
    if (t) {
      suggestions.push(
        `A short 3-minute spaced review in ${t.title} is ready to help reinforce earlier learning.`
      );
    }
  }

  if (suggestions.length === 0) {
    suggestions.push(
      `Start with short ${child.dailyPlanMinutes.maths}-minute visual sessions and let ${child.name} pick their favorite mascot for encouragement.`
    );
  }

  // Ensure every subject has a personalized encouragement if started
  const startedSubjects = new Set(progressList.map((p) => p.subjectId));
  const missingSubject = (['maths', 'english', 'gk', 'evs'] as SubjectId[]).find(
    (s) => !startedSubjects.has(s)
  );
  if (missingSubject) {
    const sampleTopic = ALL_TOPICS.find((t) => t.subjectId === missingSubject);
    if (sampleTopic) {
      suggestions.push(
        `Try introducing ${sampleTopic.title} next for a fresh, gentle activity.`
      );
    }
  }

  return suggestions.slice(0, 4);
}
