import React from 'react';
import { motion } from 'framer-motion';
import { Award, Sparkles, Star } from 'lucide-react';
import { AchievementCertificate, MascotId, RewardBadge, StickerItem } from '../../../../shared/types';
import { useAccessibility } from '../../context/AccessibilityContext';
import { Mascot } from './Mascot';

interface GentleCelebrationProps {
  open: boolean;
  mascotId: MascotId;
  message: string;
  starsEarned: number;
  pointsEarned: number;
  newBadges: RewardBadge[];
  newSticker: StickerItem | null;
  newCertificate: AchievementCertificate | null;
  levelChanged: 'up' | 'down' | 'same';
  onContinue: () => void;
}

export const GentleCelebration: React.FC<GentleCelebrationProps> = ({
  open,
  mascotId,
  message,
  starsEarned,
  pointsEarned,
  newBadges,
  newSticker,
  newCertificate,
  levelChanged,
  onContinue,
}) => {
  const { settings } = useAccessibility();
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Positive feedback"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/25 backdrop-blur-sm p-4"
    >
      <motion.div
        initial={settings.reducedMotion ? false : { opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        className="calm-card max-w-lg w-full p-7 text-center bg-gradient-to-b from-white to-pastel-cream border-2 border-purple-200"
      >
        <div className="flex justify-center mb-3">
          <Mascot mascotId={mascotId} mood="cheering" size="lg" />
        </div>

        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 mb-2">{message}</h2>

        <div className="flex items-center justify-center gap-4 my-4">
          <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-2.5 flex items-center gap-2">
            <Star className="w-6 h-6 text-amber-500 fill-amber-400" />
            <span className="font-extrabold text-amber-900 text-lg">+{starsEarned} Stars</span>
          </div>
          <div className="bg-pastel-mint border border-emerald-200 rounded-2xl px-4 py-2.5 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-emerald-600" />
            <span className="font-extrabold text-emerald-900 text-lg">+{pointsEarned} Points</span>
          </div>
        </div>

        {levelChanged === 'up' && (
          <div className="bg-pastel-lavender rounded-2xl p-3 mb-3 text-purple-900 font-bold">
            New Personalized Level Unlocked! You are growing stronger every day!
          </div>
        )}

        {newBadges.map((b) => (
          <div key={b.id} className="bg-pastel-blue/60 rounded-2xl p-3 mb-2 flex items-center justify-center gap-2 text-sky-900 font-bold">
            <Award className="w-5 h-5 text-sky-700" />
            <span>Badge Earned: {b.title}</span>
          </div>
        ))}

        {newSticker && (
          <div className="bg-pastel-pink/60 rounded-2xl p-3 mb-2 text-rose-900 font-bold">
            New Sticker Unlocked: {newSticker.name}!
          </div>
        )}

        {newCertificate && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 mb-2 text-amber-900 font-bold">
            Certificate Unlocked: {newCertificate.title}!
          </div>
        )}

        <button
          type="button"
          onClick={onContinue}
          className="calm-button w-full mt-4 bg-gradient-to-r from-emerald-400 to-teal-400 hover:from-emerald-500 hover:to-teal-500 text-white text-xl shadow-soft"
        >
          Keep Learning Gently →
        </button>
      </motion.div>
    </div>
  );
};
