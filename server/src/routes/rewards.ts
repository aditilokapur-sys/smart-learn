import { Router } from 'express';
import { MascotId } from '../../../shared/types.js';
import { db, mapChildRow } from '../db/database.js';
import { AuthenticatedRequest, requireAuth } from '../middleware/auth.js';
import { STICKER_CATALOG } from '../services/rewardEngine.js';

export const rewardsRouter = Router();
rewardsRouter.use(requireAuth);

rewardsRouter.get('/:childId', (req: AuthenticatedRequest, res) => {
  const childId = String(req.params.childId);
  const row = db
    .prepare('SELECT * FROM children WHERE id = ? AND parent_id = ?')
    .get(childId, req.auth!.parentId) as Record<string, unknown> | undefined;

  if (!row) {
    res.status(404).json({ error: 'Child profile not found.' });
    return;
  }

  const child = mapChildRow(row);
  const badgeRows = db
    .prepare('SELECT * FROM child_badges WHERE child_id = ? ORDER BY earned_at DESC')
    .all(child.id) as Array<Record<string, unknown>>;

  const stickerRows = db
    .prepare('SELECT sticker_id, unlocked_at FROM child_stickers WHERE child_id = ?')
    .all(child.id) as Array<{ sticker_id: string; unlocked_at: string }>;
  const stickerMap = new Map(stickerRows.map((s) => [s.sticker_id, s.unlocked_at]));

  const certRows = db
    .prepare('SELECT * FROM child_certificates WHERE child_id = ? ORDER BY issued_at DESC')
    .all(child.id) as Array<Record<string, unknown>>;

  res.json({
    totalStars: child.totalStars,
    totalPoints: child.totalPoints,
    currentStreakDays: child.currentStreakDays,
    badges: badgeRows.map((b) => ({
      id: String(b.badge_id),
      title: String(b.title),
      description: String(b.description),
      icon: String(b.icon),
      category: String(b.category),
      earnedAt: String(b.earned_at),
    })),
    stickers: STICKER_CATALOG.map((s) => ({
      ...s,
      unlocked: stickerMap.has(s.id),
      unlockedAt: stickerMap.get(s.id),
    })),
    certificates: certRows.map((c) => ({
      id: String(c.id),
      childName: String(c.child_name),
      title: String(c.title),
      subjectLabel: String(c.subject_label),
      starsEarned: Number(c.stars_earned),
      issuedAt: String(c.issued_at),
    })),
  });
});

rewardsRouter.put('/:childId/mascot', (req: AuthenticatedRequest, res) => {
  const { mascot } = req.body as { mascot?: MascotId };
  const validMascots: MascotId[] = ['pip', 'coco', 'bubu', 'sunny'];
  if (!mascot || !validMascots.includes(mascot)) {
    res.status(400).json({ error: 'Invalid mascot choice.' });
    return;
  }

  const childId = String(req.params.childId);
  const existing = db
    .prepare('SELECT id FROM children WHERE id = ? AND parent_id = ?')
    .get(childId, req.auth!.parentId);
  if (!existing) {
    res.status(404).json({ error: 'Child profile not found.' });
    return;
  }

  db.prepare('UPDATE children SET mascot = ? WHERE id = ?').run(mascot, childId);
  res.json({ mascot });
});
