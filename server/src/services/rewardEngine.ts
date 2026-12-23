import crypto from 'node:crypto';
import {
  AchievementCertificate,
  AttemptSubmission,
  ChildProfile,
  RewardBadge,
  StickerItem,
  TopicProgress,
} from '../../../shared/types.js';
import { db } from '../db/database.js';
import { SUBJECT_META } from '../data/curriculum.js';

export const STICKER_CATALOG: Array<{ id: string; name: string; illustration: string }> = [
  { id: 'sticker-owl', name: 'Pip the Wise Owl', illustration: 'mascot_pip' },
  { id: 'sticker-apple', name: 'Shiny Apple', illustration: 'apple' },
  { id: 'sticker-star', name: 'Golden Star', illustration: 'star' },
  { id: 'sticker-bunny', name: 'Coco the Bunny', illustration: 'mascot_coco' },
  { id: 'sticker-flower', name: 'Blooming Flower', illustration: 'plant_full' },
  { id: 'sticker-bear', name: 'Bubu the Bear', illustration: 'mascot_bubu' },
  { id: 'sticker-sun', name: 'Warm Sunshine', illustration: 'sun' },
  { id: 'sticker-earth', name: 'Happy Planet', illustration: 'recycle_bins' },
];

export const ENCOURAGING_MESSAGES = [
  'Amazing work!',
  "You're doing great!",
  'Wonderful! Keep learning!',
  'Fantastic effort!',
];

export const RETRY_MESSAGES = [
  "It's okay to try again. You've got this!",
  'Every mistake helps you learn something new!',
];

export function evaluateAndGrantRewards(
  child: ChildProfile,
  updatedProgress: TopicProgress,
  submission: AttemptSubmission,
  levelChanged: 'up' | 'down' | 'same',
  alreadyCompletedBefore = false
): {
  starsEarned: number;
  pointsEarned: number;
  newBadges: RewardBadge[];
  newSticker: StickerItem | null;
  newCertificate: AchievementCertificate | null;
  encouragingMessage: string;
  isPracticeRepeat: boolean;
} {
  // Always reward effort — never take away points or stars,
  // while avoiding duplicate full-completion stars/points on identical repeats.
  const isPracticeRepeat = alreadyCompletedBefore && submission.completed && levelChanged !== 'up';

  const starsEarned = isPracticeRepeat
    ? 0
    : submission.isCorrect
      ? submission.attemptsUsed === 1
        ? 3
        : 2
      : 1;

  const pointsEarned = isPracticeRepeat
    ? submission.isCorrect
      ? 5
      : 2
    : (submission.completed ? 15 : 5) +
      (submission.isCorrect ? 10 : 5) +
      (levelChanged === 'up' ? 15 : 0);

  const now = new Date().toISOString();

  db.prepare(
    'UPDATE children SET total_points = total_points + ?, total_stars = total_stars + ? WHERE id = ?'
  ).run(pointsEarned, starsEarned, child.id);

  const newTotalStars = child.totalStars + starsEarned;
  const newBadges: RewardBadge[] = [];

  const awardBadge = (
    badgeId: string,
    title: string,
    description: string,
    icon: string,
    category: RewardBadge['category']
  ) => {
    const exists = db
      .prepare('SELECT badge_id FROM child_badges WHERE child_id = ? AND badge_id = ?')
      .get(child.id, badgeId);
    if (!exists) {
      db.prepare(
        `INSERT INTO child_badges (child_id, badge_id, title, description, icon, category, earned_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      ).run(child.id, badgeId, title, description, icon, category, now);
      newBadges.push({ id: badgeId, title, description, icon, category, earnedAt: now });
    }
  };

  if (updatedProgress.completedCount >= 1) {
    awardBadge('first-steps', 'Gentle First Steps', 'Completed your very first calm lesson!', 'sprout', 'effort');
  }
  if (newTotalStars >= 10) {
    awardBadge('star-collector-10', '10 Shining Stars', 'Collected 10 bright stars with steady learning!', 'star', 'milestone');
  }
  if (newTotalStars >= 25) {
    awardBadge('star-collector-25', '25 Shining Stars', 'Collected 25 stars through wonderful effort!', 'star', 'milestone');
  }
  if (newTotalStars >= 50) {
    awardBadge('star-collector-50', '50 Super Stars', 'Reached 50 stars through curiosity and persistence!', 'star', 'milestone');
  }
  if (submission.subjectId === 'evs' && updatedProgress.completedCount >= 2) {
    awardBadge('earth-helper', 'Caring Earth Helper', 'Practiced nature, plants, and healthy habits in EVS!', 'leaf', 'life_skills');
  }
  if (submission.subjectId === 'maths' && updatedProgress.completedCount >= 2) {
    awardBadge('number-friend', 'Number Friend', 'Explored counting and visual maths!', 'sparkles', 'subject');
  }
  if (submission.subjectId === 'english' && updatedProgress.completedCount >= 2) {
    awardBadge('word-explorer', 'Word Explorer', 'Practiced letters, sounds, and words!', 'book', 'subject');
  }
  if (submission.subjectId === 'gk' && updatedProgress.completedCount >= 2) {
    awardBadge('curious-mind', 'Curious Mind', 'Learned about animals, weather, and helpers!', 'compass', 'subject');
  }
  if (
    ['gk1-l1-sounds', 'gk1-l1b-animal-sound-quiz', 'gk1-l2b-dog-sound-quiz'].includes(submission.activityId) &&
    submission.isCorrect
  ) {
    awardBadge('gk-sound-star', 'Animal Sound Explorer', 'Matched and recognized real animal sounds!', 'volume', 'subject');
  }
  if (levelChanged === 'up') {
    awardBadge(
      `level-up-${submission.subjectId}-${updatedProgress.currentLevel}`,
      `${SUBJECT_META[submission.subjectId].name} Level ${updatedProgress.currentLevel}`,
      `Grew into Level ${updatedProgress.currentLevel} at your own pace!`,
      'award',
      'milestone'
    );
  }

  // Unlock a collectible sticker on new completion milestones (never duplicates)
  let newSticker: StickerItem | null = null;
  const ownedStickerRows = db
    .prepare('SELECT sticker_id FROM child_stickers WHERE child_id = ?')
    .all(child.id) as Array<{ sticker_id: string }>;
  const ownedIds = new Set(ownedStickerRows.map((r) => r.sticker_id));
  if (submission.completed && !isPracticeRepeat) {
    const nextLocked = STICKER_CATALOG.find((s) => !ownedIds.has(s.id));
    if (nextLocked && (ownedIds.size < 2 || updatedProgress.completedCount % 2 === 0 || levelChanged === 'up')) {
      db.prepare('INSERT INTO child_stickers (child_id, sticker_id, unlocked_at) VALUES (?, ?, ?)').run(
        child.id,
        nextLocked.id,
        now
      );
      newSticker = { ...nextLocked, unlocked: true, unlockedAt: now };
    }
  }

  // Grant a certificate when reaching Level 3+ (idempotent by title)
  let newCertificate: AchievementCertificate | null = null;
  if (levelChanged === 'up' && updatedProgress.currentLevel >= 3) {
    const subjectLabel = SUBJECT_META[submission.subjectId].name;
    const certTitle = `${subjectLabel} Level ${updatedProgress.currentLevel} Achiever`;
    const existsCert = db
      .prepare('SELECT id FROM child_certificates WHERE child_id = ? AND title = ?')
      .get(child.id, certTitle);
    if (!existsCert) {
      const certId = crypto.randomUUID();
      db.prepare(
        `INSERT INTO child_certificates (id, child_id, child_name, title, subject_label, stars_earned, issued_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      ).run(certId, child.id, child.name, certTitle, subjectLabel, newTotalStars, now);
      newCertificate = {
        id: certId,
        childName: child.name,
        title: certTitle,
        subjectLabel,
        starsEarned: newTotalStars,
        issuedAt: now,
      };
    }
  }

  const encouragingMessage = submission.isCorrect
    ? levelChanged === 'up'
      ? `You did it! Welcome to Level ${updatedProgress.currentLevel}!`
      : ENCOURAGING_MESSAGES[updatedProgress.attemptsCount % ENCOURAGING_MESSAGES.length]
    : RETRY_MESSAGES[updatedProgress.attemptsCount % RETRY_MESSAGES.length];

  return {
    starsEarned,
    pointsEarned,
    newBadges,
    newSticker,
    newCertificate,
    encouragingMessage,
    isPracticeRepeat,
  };
}
