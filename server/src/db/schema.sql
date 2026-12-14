-- SMART LEARN SQLite Schema (PostgreSQL-equivalent provided in schema.postgres.sql)

CREATE TABLE IF NOT EXISTS parents (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  pin_code TEXT NOT NULL DEFAULT '1234',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS children (
  id TEXT PRIMARY KEY,
  parent_id TEXT NOT NULL,
  name TEXT NOT NULL,
  age INTEGER NOT NULL,
  preferred_language TEXT NOT NULL DEFAULT 'en',
  initial_level INTEGER NOT NULL DEFAULT 1,
  recognizes_alphabets TEXT NOT NULL DEFAULT 'emerging',
  recognizes_numbers TEXT NOT NULL DEFAULT 'emerging',
  understands_spoken TEXT NOT NULL DEFAULT 'slow_simple',
  learns_through_pictures TEXT NOT NULL DEFAULT 'strong',
  learns_through_audio TEXT NOT NULL DEFAULT 'moderate',
  attention_span TEXT NOT NULL DEFAULT 'short',
  reading_ability TEXT NOT NULL DEFAULT 'pre_reader',
  communication_ability TEXT NOT NULL DEFAULT 'single_words',
  preferred_learning_method TEXT NOT NULL DEFAULT 'Mixed',
  support_areas_json TEXT NOT NULL DEFAULT '[]',
  learning_goals TEXT NOT NULL DEFAULT '',
  mascot TEXT NOT NULL DEFAULT 'pip',
  total_points INTEGER NOT NULL DEFAULT 0,
  total_stars INTEGER NOT NULL DEFAULT 0,
  current_streak_days INTEGER NOT NULL DEFAULT 1,
  onboarding_completed INTEGER NOT NULL DEFAULT 0,
  accessibility_json TEXT NOT NULL,
  daily_plan_minutes_json TEXT NOT NULL,
  disabled_topics_json TEXT NOT NULL DEFAULT '[]',
  favorite_topics_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL,
  FOREIGN KEY (parent_id) REFERENCES parents(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS topic_progress (
  child_id TEXT NOT NULL,
  topic_id TEXT NOT NULL,
  subject_id TEXT NOT NULL,
  current_level INTEGER NOT NULL DEFAULT 1,
  mastery_score REAL NOT NULL DEFAULT 0.25,
  correct_count INTEGER NOT NULL DEFAULT 0,
  incorrect_count INTEGER NOT NULL DEFAULT 0,
  attempts_count INTEGER NOT NULL DEFAULT 0,
  repeated_mistakes INTEGER NOT NULL DEFAULT 0,
  avg_time_ms REAL NOT NULL DEFAULT 0,
  completed_count INTEGER NOT NULL DEFAULT 0,
  preferred_modality TEXT NOT NULL DEFAULT 'Mixed',
  q_values_json TEXT NOT NULL DEFAULT '{}',
  last_practiced_at TEXT,
  next_review_at TEXT,
  PRIMARY KEY (child_id, topic_id),
  FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS activity_attempts (
  id TEXT PRIMARY KEY,
  child_id TEXT NOT NULL,
  topic_id TEXT NOT NULL,
  subject_id TEXT NOT NULL,
  activity_id TEXT NOT NULL,
  activity_type TEXT NOT NULL,
  modality TEXT NOT NULL,
  level INTEGER NOT NULL,
  is_correct INTEGER NOT NULL,
  attempts_used INTEGER NOT NULL DEFAULT 1,
  time_taken_ms INTEGER NOT NULL DEFAULT 0,
  hint_used INTEGER NOT NULL DEFAULT 0,
  completed INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS child_badges (
  child_id TEXT NOT NULL,
  badge_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  category TEXT NOT NULL,
  earned_at TEXT NOT NULL,
  PRIMARY KEY (child_id, badge_id),
  FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS child_stickers (
  child_id TEXT NOT NULL,
  sticker_id TEXT NOT NULL,
  unlocked_at TEXT NOT NULL,
  PRIMARY KEY (child_id, sticker_id),
  FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS child_certificates (
  id TEXT PRIMARY KEY,
  child_id TEXT NOT NULL,
  child_name TEXT NOT NULL,
  title TEXT NOT NULL,
  subject_label TEXT NOT NULL,
  stars_earned INTEGER NOT NULL,
  issued_at TEXT NOT NULL,
  FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE
);
