import assert from 'node:assert/strict';
import test from 'node:test';
import { ChildProfile } from '../../../shared/types.js';
import { MATH_TOPICS } from '../data/mathTopics.js';
import {
  adaptivePolicy,
  createInitialTopicProgress,
} from './adaptiveEngine.js';

const mockChild: ChildProfile = {
  id: 'child-test-1',
  parentId: 'parent-test-1',
  name: 'Liam',
  age: 8,
  preferredLanguage: 'en',
  initialLevel: 2,
  recognizesAlphabets: 'yes',
  recognizesNumbers: 'emerging',
  understandsSpoken: 'slow_simple',
  learnsThroughPictures: 'strong',
  learnsThroughAudio: 'moderate',
  attentionSpan: 'short',
  readingAbility: 'sight_words',
  communicationAbility: 'short_phrases',
  preferredLearningMethod: 'Visual',
  supportAreas: ['Addition'],
  learningGoals: 'Build confidence with addition.',
  mascot: 'pip',
  totalPoints: 0,
  totalStars: 0,
  currentStreakDays: 1,
  onboardingCompleted: true,
  accessibility: {
    audioEnabled: true,
    audioSpeed: 0.85,
    captionsEnabled: true,
    reducedMotion: false,
    highContrast: false,
    dyslexiaFont: false,
    calmMode: true,
    language: 'en',
  },
  dailyPlanMinutes: { maths: 5, english: 5, gk: 5, evs: 5, games: 5 },
  disabledTopics: [],
  favoriteTopics: [],
  createdAt: new Date().toISOString(),
};

test('adaptiveEngine scales difficulty up on consistent mastery and down on repeated struggles', () => {
  const additionTopic = MATH_TOPICS.find((t) => t.id === 'math-addition')!;
  let progress = createInitialTopicProgress(mockChild, additionTopic);
  assert.equal(progress.currentLevel, 2);

  // Simulate 4 accurate fast attempts -> should advance difficulty
  for (let i = 0; i < 4; i++) {
    const res = adaptivePolicy.updateAfterAttempt(mockChild, progress, {
      childId: mockChild.id,
      topicId: additionTopic.id,
      subjectId: 'maths',
      activityId: 'ma-l2-add',
      activityType: 'visual_addition',
      modality: 'Visual',
      level: progress.currentLevel,
      isCorrect: true,
      attemptsUsed: 1,
      timeTakenMs: 5500,
      hintUsed: false,
      completed: true,
    });
    progress = res.updated;
  }

  assert.ok(progress.currentLevel >= 3, `Expected level >= 3, got ${progress.currentLevel}`);
  assert.ok(progress.masteryScore >= 0.78);

  // Simulate repeated mistakes -> should scaffold down gently
  for (let i = 0; i < 2; i++) {
    const res = adaptivePolicy.updateAfterAttempt(mockChild, progress, {
      childId: mockChild.id,
      topicId: additionTopic.id,
      subjectId: 'maths',
      activityId: 'ma-l3-basket',
      activityType: 'drag_sort',
      modality: 'Interactive',
      level: progress.currentLevel,
      isCorrect: false,
      attemptsUsed: 3,
      timeTakenMs: 18000,
      hintUsed: true,
      completed: false,
    });
    progress = res.updated;
  }

  const decision = adaptivePolicy.selectNextActivity(mockChild, additionTopic, progress);
  assert.equal(decision.recommendedAction, 'scaffold_down_visual');
  assert.ok(decision.targetLevel <= progress.currentLevel);
});

test('adaptiveEngine triggers spaced revision when nextReviewAt is in the past', () => {
  const countingTopic = MATH_TOPICS.find((t) => t.id === 'math-counting')!;
  const progress = {
    ...createInitialTopicProgress(mockChild, countingTopic),
    completedCount: 2,
    nextReviewAt: new Date(Date.now() - 60_000).toISOString(),
  };

  const decision = adaptivePolicy.selectNextActivity(mockChild, countingTopic, progress);
  assert.equal(decision.recommendedAction, 'spaced_revision');
  assert.equal(decision.needsReviewBadge, true);
});
