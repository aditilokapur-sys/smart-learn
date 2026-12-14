-- SMART LEARN PostgreSQL Schema (Production Migration Reference)

CREATE TABLE IF NOT EXISTS parents (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  pin_code VARCHAR(8) NOT NULL DEFAULT '1234',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS children (
  id UUID PRIMARY KEY,
  parent_id UUID NOT NULL REFERENCES parents(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  age SMALLINT NOT NULL,
  preferred_language VARCHAR(8) NOT NULL DEFAULT 'en',
  initial_level SMALLINT NOT NULL DEFAULT 1,
  recognizes_alphabets VARCHAR(16) NOT NULL DEFAULT 'emerging',
  recognizes_numbers VARCHAR(16) NOT NULL DEFAULT 'emerging',
  understands_spoken VARCHAR(24) NOT NULL DEFAULT 'slow_simple',
  learns_through_pictures VARCHAR(16) NOT NULL DEFAULT 'strong',
  learns_through_audio VARCHAR(16) NOT NULL DEFAULT 'moderate',
  attention_span VARCHAR(16) NOT NULL DEFAULT 'short',
  reading_ability VARCHAR(24) NOT NULL DEFAULT 'pre_reader',
  communication_ability VARCHAR(24) NOT NULL DEFAULT 'single_words',
  preferred_learning_method VARCHAR(16) NOT NULL DEFAULT 'Mixed',
  support_areas_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  learning_goals TEXT NOT NULL DEFAULT '',
  mascot VARCHAR(16) NOT NULL DEFAULT 'pip',
  total_points INTEGER NOT NULL DEFAULT 0,
  total_stars INTEGER NOT NULL DEFAULT 0,
  current_streak_days INTEGER NOT NULL DEFAULT 1,
  onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
  accessibility_json JSONB NOT NULL,
  daily_plan_minutes_json JSONB NOT NULL,
  disabled_topics_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  favorite_topics_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS topic_progress (
  child_id UUID NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  topic_id TEXT NOT NULL,
  subject_id VARCHAR(16) NOT NULL,
  current_level SMALLINT NOT NULL DEFAULT 1,
  mastery_score DOUBLE PRECISION NOT NULL DEFAULT 0.25,
  correct_count INTEGER NOT NULL DEFAULT 0,
  incorrect_count INTEGER NOT NULL DEFAULT 0,
  attempts_count INTEGER NOT NULL DEFAULT 0,
  repeated_mistakes INTEGER NOT NULL DEFAULT 0,
  avg_time_ms DOUBLE PRECISION NOT NULL DEFAULT 0,
  completed_count INTEGER NOT NULL DEFAULT 0,
  preferred_modality VARCHAR(16) NOT NULL DEFAULT 'Mixed',
  q_values_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  last_practiced_at TIMESTAMPTZ,
  next_review_at TIMESTAMPTZ,
  PRIMARY KEY (child_id, topic_id)
);

CREATE TABLE IF NOT EXISTS activity_attempts (
  id UUID PRIMARY KEY,
  child_id UUID NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  topic_id TEXT NOT NULL,
  subject_id VARCHAR(16) NOT NULL,
  activity_id TEXT NOT NULL,
  activity_type VARCHAR(32) NOT NULL,
  modality VARCHAR(16) NOT NULL,
  level SMALLINT NOT NULL,
  is_correct BOOLEAN NOT NULL,
  attempts_used INTEGER NOT NULL DEFAULT 1,
  time_taken_ms INTEGER NOT NULL DEFAULT 0,
  hint_used BOOLEAN NOT NULL DEFAULT FALSE,
  completed BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS child_badges (
  child_id UUID NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  badge_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  category VARCHAR(32) NOT NULL,
  earned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (child_id, badge_id)
);

CREATE TABLE IF NOT EXISTS child_stickers (
  child_id UUID NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  sticker_id TEXT NOT NULL,
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (child_id, sticker_id)
);

CREATE TABLE IF NOT EXISTS child_certificates (
  id UUID PRIMARY KEY,
  child_id UUID NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  child_name TEXT NOT NULL,
  title TEXT NOT NULL,
  subject_label TEXT NOT NULL,
  stars_earned INTEGER NOT NULL,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
