import React from 'react';
import { motion } from 'framer-motion';
import { Award, Sparkles, Star } from 'lucide-react';
import { AchievementCertificate, MascotId, RewardBadge, StickerItem } from '../../../../shared/types';
import { useAccessibility } from '../../context/AccessibilityContext';
import { localizeText } from '../../i18n/contentHi';
import { t } from '../../i18n/translations';
import { Mascot } from './Mascot';

interface GentleCelebrationProps {
  open: boolean;
  mascotId: MascotId;
  message: string;
  starsEarned: number;
  pointsEarned: number;
  isPracticeRepeat?: boolean;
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
  isPracticeRepeat = false,
  newBadges,
  newSticker,
  newCertificate,
  levelChanged,
  onContinue,
}) => {
  const { settings } = useAccessibility();
  if (!open) return null;

  const lang = settings.language;
  const localizedMsg = localizeText(message, lang);
  const hasMilestone = Boolean(
    levelChanged === 'up' || newBadges.length > 0 || newSticker || newCertificate
  );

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
        className="calm-card relative overflow-hidden max-w-lg w-full p-7 text-center bg-gradient-to-b from-white to-pastel-cream border-2 border-purple-200"
      >
        {/* Gentle celebratory floating stars for milestones */}
        {!settings.reducedMotion && (
          <div className="pointer-events-none absolute inset-x-0 top-3 flex justify-around opacity-85">
            {[0, 1, 2, 3].map((idx) => (
              <motion.span
                key={idx}
                initial={{ y: 12, opacity: 0, scale: 0.7 }}
                animate={{
                  y: [6, -6, 6],
                  opacity: [0.55, 1, 0.55],
                  scale: hasMilestone ? [0.95, 1.25, 0.95] : [0.85, 1.05, 0.85],
                }}
                transition={{ duration: 2.2, repeat: Infinity, delay: idx * 0.25 }}
                className="text-xl"
              >
                {idx % 2 === 0 ? '⭐' : '✨'}
              </motion.span>
            ))}
          </div>
        )}

        <div className="flex justify-center mb-3 mt-2">
          <Mascot mascotId={mascotId} mood="cheering" size="lg" />
        </div>

        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 mb-2">{localizedMsg}</h2>

        <div className="flex flex-wrap items-center justify-center gap-3 my-4">
          {starsEarned > 0 && (
            <motion.div
              initial={settings.reducedMotion ? false : { scale: 0.85 }}
              animate={{ scale: 1 }}
              className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-2.5 flex items-center gap-2"
            >
              <Star className="w-6 h-6 text-amber-500 fill-amber-400" />
              <span className="font-extrabold text-amber-900 text-lg">
                +{starsEarned} {t(lang, 'starsLabel')}
              </span>
            </motion.div>
          )}
          <motion.div
            initial={settings.reducedMotion ? false : { scale: 0.85 }}
            animate={{ scale: 1 }}
            className="bg-pastel-mint border border-emerald-200 rounded-2xl px-4 py-2.5 flex items-center gap-2"
          >
            <Sparkles className="w-6 h-6 text-emerald-600" />
            <span className="font-extrabold text-emerald-900 text-lg">
              +{pointsEarned} {t(lang, 'pointsLabel')}
            </span>
          </motion.div>
        </div>

        {isPracticeRepeat && starsEarned === 0 && (
          <div className="bg-sky-50 border border-sky-200 rounded-2xl p-2.5 mb-3 text-sky-900 text-xs font-extrabold">
            ✨ {t(lang, 'practiceBonusLabel')}
          </div>
        )}

        {levelChanged === 'up' && (
          <div className="bg-pastel-lavender rounded-2xl p-3 mb-3 text-purple-900 font-bold">
            🎉 {t(lang, 'newLevelUnlocked')}
          </div>
        )}

        {newBadges.map((b) => (
          <div
            key={b.id}
            className="bg-pastel-blue/60 rounded-2xl p-3 mb-2 flex items-center justify-center gap-2 text-sky-900 font-bold"
          >
            <Award className="w-5 h-5 text-sky-700" />
            <span>
              {t(lang, 'badgeEarned')}: {b.title}
            </span>
          </div>
        ))}

        {newSticker && (
          <div className="bg-pastel-pink/60 rounded-2xl p-3 mb-2 text-rose-900 font-bold">
            🌟 {t(lang, 'stickerUnlocked')}: {newSticker.name}!
          </div>
        )}

        {newCertificate && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 mb-2 text-amber-900 font-bold">
            🏆 {t(lang, 'certificateUnlocked')}: {newCertificate.title}!
          </div>
        )}

        <button
          type="button"
          onClick={onContinue}
          className="calm-button w-full mt-4 bg-gradient-to-r from-emerald-400 to-teal-400 hover:from-emerald-500 hover:to-teal-500 text-white text-xl shadow-soft"
        >
          {t(lang, 'keepLearningGently')}
        </button>
      </motion.div>
    </div>
  );
};
