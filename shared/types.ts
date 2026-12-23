export type UserRole = 'parent';

export type LearningMethod = 'Visual' | 'Audio' | 'Interactive' | 'Mixed';

export type LanguageCode = 'en' | 'hi' | 'kn' | 'es' | 'fr';

export type SubjectId = 'maths' | 'english' | 'gk' | 'evs';

export type LearningLevel = 1 | 2 | 3 | 4 | 5;

export type MascotId = 'pip' | 'coco' | 'bubu' | 'sunny';

export type ActivityType =
  | 'animated_story'
  | 'counting'
  | 'visual_addition'
  | 'visual_subtraction'
  | 'drag_sort'
  | 'match_pairs'
  | 'alphabet_card'
  | 'sentence_builder'
  | 'plant_parts'
  | 'memory_game'
  | 'visual_quiz';

export interface AccessibilitySettings {
  audioEnabled: boolean;
  celebrationSoundEnabled?: boolean;
  audioSpeed: number; // 0.65 (slow), 0.85 (calm), 1.0 (normal)
  captionsEnabled: boolean;
  reducedMotion: boolean;
  highContrast: boolean;
  dyslexiaFont: boolean;
  calmMode: boolean;
  language: LanguageCode;
}

export interface DailyPlanMinutes {
  maths: number;
  english: number;
  gk: number;
  evs: number;
  games: number;
}

export interface ChildQuestionnaire {
  name: string;
  age: number;
  preferredLanguage: LanguageCode;
  initialLevel: LearningLevel;
  recognizesAlphabets: 'yes' | 'emerging' | 'not_yet';
  recognizesNumbers: 'yes' | 'emerging' | 'not_yet';
  understandsSpoken: 'well' | 'slow_simple' | 'visual_cues';
  learnsThroughPictures: 'strong' | 'moderate' | 'developing';
  learnsThroughAudio: 'strong' | 'moderate' | 'developing';
  attentionSpan: 'short' | 'medium' | 'long';
  readingAbility: 'pre_reader' | 'sight_words' | 'simple_sentences' | 'independent';
  communicationAbility: 'aac_nonverbal' | 'single_words' | 'short_phrases' | 'conversational';
  preferredLearningMethod: LearningMethod;
  supportAreas: string[];
  learningGoals: string;
}

export interface ChildProfile extends ChildQuestionnaire {
  id: string;
  parentId: string;
  mascot: MascotId;
  totalPoints: number;
  totalStars: number;
  currentStreakDays: number;
  onboardingCompleted: boolean;
  accessibility: AccessibilitySettings;
  dailyPlanMinutes: DailyPlanMinutes;
  disabledTopics: string[];
  favoriteTopics: string[];
  createdAt: string;
}

export interface ParentUser {
  id: string;
  name: string;
  email: string;
  pinCode: string; // 4-digit parent gate PIN (default '1234')
  createdAt: string;
}

export interface StoryStep {
  id: string;
  visualScene: string;
  title: string;
  narration: string;
  caption: string;
  highlightElement?: string;
}

export interface QuizOption {
  id: string;
  label: string;
  illustration: string;
  soundText?: string;
  soundAudio?: string;
  isCorrect?: boolean;
}

export interface DragItem {
  id: string;
  label: string;
  illustration: string;
  targetZone: string;
  speakText?: string;
}

export interface DropZone {
  id: string;
  label: string;
  illustration: string;
  color: string;
}

export interface MatchPair {
  id: string;
  leftLabel: string;
  leftIllustration: string;
  rightLabel: string;
  rightIllustration: string;
  speakText: string;
  soundAudio?: string;
}

export interface ActivityPayload {
  id: string;
  topicId: string;
  subjectId: SubjectId;
  level: LearningLevel;
  type: ActivityType;
  modality: LearningMethod;
  title: string;
  instructionAudio: string;
  hintText: string;
  encouragementText: string;
  // Type-specific structured payloads:
  storySteps?: StoryStep[];
  countingConfig?: {
    operation: 'count' | 'add' | 'subtract' | 'multiply_groups';
    itemIllustration: string;
    itemName: string;
    startCount: number;
    deltaCount: number; // positive for add, negative/remove count for subtract, group size for multiply
    targetAnswer: number;
    options: number[];
  };
  quizConfig?: {
    question: string;
    questionScene?: string;
    questionAudio?: string;
    questionAudioLabel?: string;
    options: QuizOption[];
    explanation: string;
  };
  dragSortConfig?: {
    prompt: string;
    zones: DropZone[];
    items: DragItem[];
  };
  matchPairsConfig?: {
    prompt: string;
    pairs: MatchPair[];
  };
  alphabetConfig?: {
    letters: Array<{
      upper: string;
      lower: string;
      phonetic: string;
      word: string;
      illustration: string;
      isVowel: boolean;
    }>;
    challengeLetter: string;
    options: QuizOption[];
  };
  sentenceConfig?: {
    prompt: string;
    illustration: string;
    targetWords: string[];
    tilePool: string[];
  };
  plantPartsConfig?: {
    prompt: string;
    targetPart: 'roots' | 'stem' | 'leaves' | 'flower';
    partFacts: Record<'roots' | 'stem' | 'leaves' | 'flower', string>;
  };
}

export interface TopicDefinition {
  id: string;
  subjectId: SubjectId;
  title: string;
  shortDescription: string;
  iconIllustration: string;
  minLevel: LearningLevel;
  maxLevel: LearningLevel;
  tags: string[];
  estimatedMinutes: number;
  storySteps: StoryStep[];
  activities: ActivityPayload[];
}

export interface TopicProgress {
  childId: string;
  topicId: string;
  subjectId: SubjectId;
  currentLevel: LearningLevel;
  masteryScore: number; // 0.0 to 1.0
  correctCount: number;
  incorrectCount: number;
  attemptsCount: number;
  repeatedMistakes: number;
  avgTimeMs: number;
  completedCount: number;
  preferredModality: LearningMethod;
  qValues: Record<string, number>; // RL-inspired action values
  lastPracticedAt: string | null;
  nextReviewAt: string | null;
}

export interface AdaptiveDecision {
  recommendedAction:
    | 'scaffold_down_visual'
    | 'audio_hint_step'
    | 'practice_same_different_activity'
    | 'advance_difficulty'
    | 'spaced_revision';
  targetLevel: LearningLevel;
  recommendedModality: LearningMethod;
  activity: ActivityPayload;
  reasonForParent: string;
  gentleMessageForChild: string;
  needsReviewBadge: boolean;
  rewardSignal: number;
}

export interface RewardBadge {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'effort' | 'subject' | 'milestone' | 'life_skills';
  earnedAt?: string;
}

export interface StickerItem {
  id: string;
  name: string;
  illustration: string;
  unlocked: boolean;
  unlockedAt?: string;
}

export interface AchievementCertificate {
  id: string;
  childName: string;
  title: string;
  subjectLabel: string;
  issuedAt: string;
  starsEarned: number;
}

export interface AttemptSubmission {
  childId: string;
  topicId: string;
  subjectId: SubjectId;
  activityId: string;
  activityType: ActivityType;
  modality: LearningMethod;
  level: LearningLevel;
  isCorrect: boolean;
  attemptsUsed: number;
  timeTakenMs: number;
  hintUsed: boolean;
  completed: boolean;
}

export interface AttemptResult {
  updatedProgress: TopicProgress;
  starsEarned: number;
  pointsEarned: number;
  newBadges: RewardBadge[];
  newSticker: StickerItem | null;
  newCertificate: AchievementCertificate | null;
  levelChanged: 'up' | 'down' | 'same';
  encouragingMessage: string;
  isPracticeRepeat?: boolean;
  nextAdaptiveDecision: AdaptiveDecision;
}

export interface ParentAnalyticsReport {
  child: ChildProfile;
  subjectSummary: Array<{
    subjectId: SubjectId;
    subjectName: string;
    averageLevel: number;
    masteryPercent: number;
    completedActivities: number;
    totalTimeMinutes: number;
    accuracyPercent: number;
    topicsStarted: number;
  }>;
  topicProgress: TopicProgress[];
  weeklyActivity: Array<{
    dayLabel: string;
    minutes: number;
    activitiesCompleted: number;
    starsEarned: number;
  }>;
  supportiveSuggestions: string[];
  recentHistory: Array<{
    id: string;
    topicId: string;
    topicTitle: string;
    subjectId: SubjectId;
    activityType: ActivityType;
    isCorrect: boolean;
    timeTakenMs: number;
    createdAt: string;
  }>;
  rewards: {
    badges: RewardBadge[];
    stickers: StickerItem[];
    certificates: AchievementCertificate[];
  };
}
