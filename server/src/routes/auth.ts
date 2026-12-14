import crypto from 'node:crypto';
import { Router } from 'express';
import {
  AccessibilitySettings,
  ChildQuestionnaire,
  DailyPlanMinutes,
} from '../../../shared/types.js';
import { db, hashPassword, mapChildRow, verifyPassword } from '../db/database.js';
import { AuthenticatedRequest, requireAuth, signToken } from '../middleware/auth.js';

export const authRouter = Router();

authRouter.post('/register', (req, res) => {
  const { name, email, password, pinCode } = req.body as {
    name?: string;
    email?: string;
    password?: string;
    pinCode?: string;
  };

  if (!name?.trim() || !email?.trim() || !password || password.length < 6) {
    res.status(400).json({ error: 'Please provide name, valid email, and password (6+ characters).' });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = db.prepare('SELECT id FROM parents WHERE email = ?').get(normalizedEmail);
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const safePin = /^\d{4}$/.test(pinCode || '') ? pinCode! : '1234';

  db.prepare(
    `INSERT INTO parents (id, name, email, password_hash, pin_code, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(id, name.trim(), normalizedEmail, hashPassword(password), safePin, now);

  const token = signToken({ parentId: id, email: normalizedEmail });
  res.status(201).json({
    token,
    parent: { id, name: name.trim(), email: normalizedEmail, pinCode: safePin, createdAt: now },
    children: [],
  });
});

authRouter.post('/login', (req, res) => {
  const { email, password } = req.body as { email?: string; password?: string };
  if (!email?.trim() || !password) {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const parentRow = db
    .prepare('SELECT id, name, email, password_hash, pin_code, created_at FROM parents WHERE email = ?')
    .get(normalizedEmail) as Record<string, unknown> | undefined;

  if (!parentRow || !verifyPassword(password, String(parentRow.password_hash))) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const childRows = db
    .prepare('SELECT * FROM children WHERE parent_id = ? ORDER BY created_at ASC')
    .all(String(parentRow.id)) as Array<Record<string, unknown>>;

  const token = signToken({ parentId: String(parentRow.id), email: normalizedEmail });
  res.json({
    token,
    parent: {
      id: String(parentRow.id),
      name: String(parentRow.name),
      email: String(parentRow.email),
      pinCode: String(parentRow.pin_code),
      createdAt: String(parentRow.created_at),
    },
    children: childRows.map(mapChildRow),
  });
});

authRouter.get('/me', requireAuth, (req: AuthenticatedRequest, res) => {
  const parentId = req.auth!.parentId;
  const parentRow = db
    .prepare('SELECT id, name, email, pin_code, created_at FROM parents WHERE id = ?')
    .get(parentId) as Record<string, unknown> | undefined;

  if (!parentRow) {
    res.status(404).json({ error: 'Parent account not found.' });
    return;
  }

  const childRows = db
    .prepare('SELECT * FROM children WHERE parent_id = ? ORDER BY created_at ASC')
    .all(parentId) as Array<Record<string, unknown>>;

  res.json({
    parent: {
      id: String(parentRow.id),
      name: String(parentRow.name),
      email: String(parentRow.email),
      pinCode: String(parentRow.pin_code),
      createdAt: String(parentRow.created_at),
    },
    children: childRows.map(mapChildRow),
  });
});

authRouter.post('/children', requireAuth, (req: AuthenticatedRequest, res) => {
  const parentId = req.auth!.parentId;
  const q = req.body as Partial<ChildQuestionnaire>;

  if (!q.name?.trim() || !q.age || q.age < 2 || q.age > 18) {
    res.status(400).json({ error: "Please provide the child's name/nickname and age (2–18)." });
    return;
  }

  const childId = crypto.randomUUID();
  const now = new Date().toISOString();
  const lang = q.preferredLanguage || 'en';
  const attentionSpan = q.attentionSpan || 'short';
  const defaultMinutes = attentionSpan === 'long' ? 10 : attentionSpan === 'medium' ? 7 : 5;

  const accessibility: AccessibilitySettings = {
    audioEnabled: true,
    audioSpeed: q.understandsSpoken === 'slow_simple' ? 0.75 : 0.88,
    captionsEnabled: true,
    reducedMotion: false,
    highContrast: false,
    dyslexiaFont: q.readingAbility === 'pre_reader' || q.readingAbility === 'sight_words',
    calmMode: true,
    language: lang,
  };

  const dailyPlan: DailyPlanMinutes = {
    maths: defaultMinutes,
    english: defaultMinutes,
    gk: defaultMinutes,
    evs: defaultMinutes,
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
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 1, 0, ?, ?, '[]', '[]', ?)`
  ).run(
    childId,
    parentId,
    q.name.trim(),
    Number(q.age),
    lang,
    Number(q.initialLevel || 1),
    q.recognizesAlphabets || 'emerging',
    q.recognizesNumbers || 'emerging',
    q.understandsSpoken || 'slow_simple',
    q.learnsThroughPictures || 'strong',
    q.learnsThroughAudio || 'moderate',
    attentionSpan,
    q.readingAbility || 'pre_reader',
    q.communicationAbility || 'single_words',
    q.preferredLearningMethod || 'Mixed',
    JSON.stringify(q.supportAreas || []),
    (q.learningGoals || '').trim(),
    'pip',
    JSON.stringify(accessibility),
    JSON.stringify(dailyPlan),
    now
  );

  // Grant friendly starter sticker so sticker book feels welcoming
  db.prepare(`INSERT INTO child_stickers (child_id, sticker_id, unlocked_at) VALUES (?, 'sticker-owl', ?)`).run(
    childId,
    now
  );

  const row = db.prepare('SELECT * FROM children WHERE id = ?').get(childId) as Record<string, unknown>;
  res.status(201).json({ child: mapChildRow(row) });
});
