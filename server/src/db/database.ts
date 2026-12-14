import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import {
  AccessibilitySettings,
  ChildProfile,
  DailyPlanMinutes,
  LearningLevel,
  LearningMethod,
} from '../../../shared/types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function findProjectRoot(startDir: string): string {
  let current = startDir;
  for (let i = 0; i < 8; i++) {
    if (fs.existsSync(path.join(current, 'shared', 'types.ts'))) {
      return current;
    }
    const parent = path.dirname(current);
    if (parent === current) break;
    current = parent;
  }
  return process.cwd();
}

const PROJECT_ROOT = findProjectRoot(__dirname);

const DATA_DIR = path.join(PROJECT_ROOT, 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = process.env.SQLITE_PATH || path.join(DATA_DIR, 'smart_learn.db');
export const db = new DatabaseSync(DB_PATH);

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, originalHash] = stored.split(':');
  if (!salt || !originalHash) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHash, 'hex');
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

export function initDatabase(): void {
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  const schemaCandidates = [
    path.join(__dirname, 'schema.sql'),
    path.resolve(__dirname, '../../../../src/db/schema.sql'),
  ];
  const schemaPath = schemaCandidates.find((p) => fs.existsSync(p));
  if (!schemaPath) {
    throw new Error(`Could not locate schema.sql in: ${schemaCandidates.join(', ')}`);
  }
  const schemaSql = fs.readFileSync(schemaPath, 'utf-8');
  db.exec(schemaSql);

  seedDemoAccountIfEmpty();
}

function seedDemoAccountIfEmpty(): void {
  const existing = db.prepare('SELECT id FROM parents WHERE email = ?').get('demo@smartlearn.edu') as
    | { id: string }
    | undefined;
  if (existing) return;

  const parentId = 'parent-demo-001';
  const childId = 'child-demo-001';
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO parents (id, name, email, password_hash, pin_code, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(parentId, 'Priya Sharma (Demo Parent)', 'demo@smartlearn.edu', hashPassword('SmartLearn123!'), '1234', now);

  const accessibility: AccessibilitySettings = {
    audioEnabled: true,
    audioSpeed: 0.85,
    captionsEnabled: true,
    reducedMotion: false,
    highContrast: false,
    dyslexiaFont: false,
    calmMode: true,
    language: 'en',
  };

  const dailyPlan: DailyPlanMinutes = {
    maths: 5,
    english: 5,
    gk: 5,
    evs: 5,
    games: 5,
  };

  db.prepare(
    `INSERT INTO children (
      id, parent_id, name, age, preferred_language, initial_level,
      recognizes_alphabets, recognizes_numbers, understands_spoken,
      learns_through_pictures, learns_through_audio, attention_span,
      reading_ability, communication_ability, preferred_learning_method,
      support_areas_json, learning_goals, mascot, total_points, total_stars,
      current_streak_days, onboarding_completed, accessibility_json,
      daily_plan_minutes_json, disabled_topics_json, favorite_topics_json, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    childId,
    parentId,
    'Aarav',
    7,
    'en',
    2,
    'emerging',
    'yes',
    'slow_simple',
    'strong',
    'moderate',
    'short',
    'sight_words',
    'short_phrases',
    'Visual',
    JSON.stringify(['Addition with objects', 'Letter sounds', 'Daily life skills']),
    'Build confidence with counting, basic reading, and daily life routines at a calm pace.',
    'pip',
    85,
    18,
    4,
    1,
    JSON.stringify(accessibility),
    JSON.stringify(dailyPlan),
    JSON.stringify([]),
    JSON.stringify(['math-addition', 'evs-plants-water']),
    now
  );

  // Seed realistic initial progress across subjects so Parent Dashboard charts & adaptive review work right away
  const seedProgress = [
    {
      topicId: 'math-counting',
      subjectId: 'maths',
      level: 3,
      mastery: 0.78,
      correct: 7,
      incorrect: 1,
      attempts: 8,
      completed: 3,
      modality: 'Visual',
      daysAgo: 1,
    },
    {
      topicId: 'math-addition',
      subjectId: 'maths',
      level: 2,
      mastery: 0.62,
      correct: 5,
      incorrect: 2,
      attempts: 7,
      completed: 2,
      modality: 'Visual',
      daysAgo: 0,
    },
    {
      topicId: 'math-subtraction',
      subjectId: 'maths',
      level: 1,
      mastery: 0.34,
      correct: 2,
      incorrect: 3,
      attempts: 5,
      completed: 1,
      modality: 'Visual',
      daysAgo: 2,
    },
    {
      topicId: 'eng-alphabet',
      subjectId: 'english',
      level: 2,
      mastery: 0.68,
      correct: 6,
      incorrect: 2,
      attempts: 8,
      completed: 2,
      modality: 'Audio',
      daysAgo: 1,
    },
    {
      topicId: 'gk-helpers-safety',
      subjectId: 'gk',
      level: 2,
      mastery: 0.72,
      correct: 5,
      incorrect: 1,
      attempts: 6,
      completed: 2,
      modality: 'Mixed',
      daysAgo: 3,
    },
    {
      topicId: 'evs-plants-water',
      subjectId: 'evs',
      level: 2,
      mastery: 0.65,
      correct: 4,
      incorrect: 1,
      attempts: 5,
      completed: 2,
      modality: 'Visual',
      daysAgo: 0,
    },
  ];

  const insertProg = db.prepare(
    `INSERT INTO topic_progress (
      child_id, topic_id, subject_id, current_level, mastery_score,
      correct_count, incorrect_count, attempts_count, repeated_mistakes,
      avg_time_ms, completed_count, preferred_modality, q_values_json,
      last_practiced_at, next_review_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  for (const p of seedProgress) {
    const practicedAt = new Date(Date.now() - p.daysAgo * 86400_000).toISOString();
    // Make gk-helpers-safety due for spaced review!
    const nextReview =
      p.daysAgo >= 3
        ? new Date(Date.now() - 3600_000).toISOString()
        : new Date(Date.now() + 2 * 86400_000).toISOString();

    insertProg.run(
      childId,
      p.topicId,
      p.subjectId,
      p.level,
      p.mastery,
      p.correct,
      p.incorrect,
      p.attempts,
      p.topicId === 'math-subtraction' ? 2 : 0,
      7200,
      p.completed,
      p.modality,
      JSON.stringify({
        scaffold_down_visual: p.mastery < 0.4 ? 0.85 : 0.3,
        audio_hint_step: 0.5,
        practice_same_different_activity: 0.6,
        advance_difficulty: p.mastery > 0.7 ? 0.82 : 0.25,
        spaced_revision: p.daysAgo >= 3 ? 0.9 : 0.2,
      }),
      practicedAt,
      nextReview
    );
  }

  const insertAttempt = db.prepare(
    `INSERT INTO activity_attempts (
      id, child_id, topic_id, subject_id, activity_id, activity_type,
      modality, level, is_correct, attempts_used, time_taken_ms, hint_used, completed, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  const sampleAttempts = [
    ['att-1', 'math-counting', 'maths', 'mc-l2-count', 'counting', 'Visual', 2, 1, 1, 6800, 0, 1, 3],
    ['att-2', 'gk-helpers-safety', 'gk', 'gk3-l1-doctor', 'visual_quiz', 'Audio', 1, 1, 1, 5900, 0, 1, 3],
    ['att-3', 'math-subtraction', 'maths', 'ms-l1-sub', 'visual_subtraction', 'Visual', 1, 0, 2, 11200, 1, 1, 2],
    ['att-4', 'eng-alphabet', 'english', 'ea-l1-cards', 'alphabet_card', 'Audio', 1, 1, 1, 6100, 0, 1, 1],
    ['att-5', 'math-addition', 'maths', 'ma-l2-add', 'visual_addition', 'Mixed', 2, 1, 1, 7400, 0, 1, 0],
    ['att-6', 'evs-plants-water', 'evs', 'evp-l1-leaves', 'plant_parts', 'Visual', 1, 1, 1, 5200, 0, 1, 0],
  ] as const;

  for (const a of sampleAttempts) {
    insertAttempt.run(
      a[0],
      childId,
      a[1],
      a[2],
      a[3],
      a[4],
      a[5],
      a[6],
      a[7],
      a[8],
      a[9],
      a[10],
      a[11],
      new Date(Date.now() - a[12] * 86400_000).toISOString()
    );
  }

  db.prepare(
    `INSERT INTO child_badges (child_id, badge_id, title, description, icon, category, earned_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(childId, 'first-steps', 'Gentle First Steps', 'Completed your very first calm lesson!', 'sprout', 'effort', now);

  db.prepare(`INSERT INTO child_stickers (child_id, sticker_id, unlocked_at) VALUES (?, ?, ?)`).run(
    childId,
    'sticker-owl',
    now
  );
  db.prepare(`INSERT INTO child_stickers (child_id, sticker_id, unlocked_at) VALUES (?, ?, ?)`).run(
    childId,
    'sticker-apple',
    now
  );
}

export function mapChildRow(row: Record<string, unknown>): ChildProfile {
  return {
    id: String(row.id),
    parentId: String(row.parent_id),
    name: String(row.name),
    age: Number(row.age),
    preferredLanguage: String(row.preferred_language) as ChildProfile['preferredLanguage'],
    initialLevel: Number(row.initial_level) as LearningLevel,
    recognizesAlphabets: String(row.recognizes_alphabets) as ChildProfile['recognizesAlphabets'],
    recognizesNumbers: String(row.recognizes_numbers) as ChildProfile['recognizesNumbers'],
    understandsSpoken: String(row.understands_spoken) as ChildProfile['understandsSpoken'],
    learnsThroughPictures: String(row.learns_through_pictures) as ChildProfile['learnsThroughPictures'],
    learnsThroughAudio: String(row.learns_through_audio) as ChildProfile['learnsThroughAudio'],
    attentionSpan: String(row.attention_span) as ChildProfile['attentionSpan'],
    readingAbility: String(row.reading_ability) as ChildProfile['readingAbility'],
    communicationAbility: String(row.communication_ability) as ChildProfile['communicationAbility'],
    preferredLearningMethod: String(row.preferred_learning_method) as LearningMethod,
    supportAreas: JSON.parse(String(row.support_areas_json || '[]')),
    learningGoals: String(row.learning_goals || ''),
    mascot: String(row.mascot || 'pip') as ChildProfile['mascot'],
    totalPoints: Number(row.total_points || 0),
    totalStars: Number(row.total_stars || 0),
    currentStreakDays: Number(row.current_streak_days || 1),
    onboardingCompleted: Boolean(row.onboarding_completed),
    accessibility: JSON.parse(String(row.accessibility_json)),
    dailyPlanMinutes: JSON.parse(String(row.daily_plan_minutes_json)),
    disabledTopics: JSON.parse(String(row.disabled_topics_json || '[]')),
    favoriteTopics: JSON.parse(String(row.favorite_topics_json || '[]')),
    createdAt: String(row.created_at),
  };
}
