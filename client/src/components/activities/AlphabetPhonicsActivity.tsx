import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Volume2 } from 'lucide-react';
import { ActivityPayload } from '../../../../shared/types';
import { useAccessibility } from '../../context/AccessibilityContext';
import { t } from '../../i18n/translations';
import { VisualIllustration } from '../common/VisualIllustration';

interface Props {
  activity: ActivityPayload;
  onComplete: (result: { isCorrect: boolean; attemptsUsed: number; hintUsed: boolean }) => void;
  onShowHint: () => void;
  hintVisible: boolean;
}

export const AlphabetPhonicsActivity: React.FC<Props> = ({
  activity,
  onComplete,
  onShowHint,
  hintVisible,
}) => {
  const cfg = activity.alphabetConfig!;
  const { speak, chime, settings } = useAccessibility();
  const [activeLetter, setActiveLetter] = useState(cfg.letters[0]);
  const [attempts, setAttempts] = useState(0);
  const [nudge, setNudge] = useState('');
  const [completed, setCompleted] = useState(false);

  const handleCardTap = (item: (typeof cfg.letters)[number]) => {
    setActiveLetter(item);
    chime('tap');
    const lang = settings.language;
    if (lang === 'kn') {
      speak(`${item.upper} ಅಕ್ಷರದ ಶಬ್ದ "${item.phonetic}". ${item.upper} for ${item.word}!`);
    } else if (lang === 'hi') {
      speak(`${item.upper} की ध्वनि "${item.phonetic}" है। ${item.upper} for ${item.word}!`);
    } else if (lang === 'es') {
      speak(`${item.upper} suena "${item.phonetic}". ${item.upper} for ${item.word}!`);
    } else if (lang === 'fr') {
      speak(`${item.upper} fait "${item.phonetic}". ${item.upper} for ${item.word}!`);
    } else {
      speak(`${item.upper} says ${item.phonetic}. ${item.upper} for ${item.word}!`);
    }
  };

  const handleChallengePick = (optId: string, isCorrect?: boolean) => {
    if (completed) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    if (isCorrect) {
      setCompleted(true);
      chime('success');
      speak(activity.encouragementText);
      onComplete({ isCorrect: true, attemptsUsed: nextAttempts, hintUsed: hintVisible });
    } else {
      chime('tryAgain');
      const retryText = t(settings.language, 'tryAnotherMatch');
      setNudge(retryText);
      speak(retryText);
      if (nextAttempts >= 2) onShowHint();
    }
  };

  return (
    <div className="space-y-6">
      {/* Interactive Flashcards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
        {cfg.letters.map((item) => {
          const isSelected = activeLetter.upper === item.upper;
          return (
            <motion.button
              key={item.upper}
              type="button"
              whileTap={settings.reducedMotion ? undefined : { scale: 0.95 }}
              onClick={() => handleCardTap(item)}
              className={`p-4 rounded-3xl border-2 flex flex-col items-center gap-2 transition ${
                isSelected
                  ? 'bg-pastel-pink border-rose-400 shadow-soft'
                  : 'bg-white border-slate-200 hover:border-rose-200'
              }`}
            >
              <span className="text-3xl font-extrabold text-rose-900">
                {item.upper}
                <span className="text-2xl text-purple-700 ml-1">{item.lower}</span>
              </span>
              <VisualIllustration name={item.illustration} size={48} />
              <span className="text-xs font-extrabold text-slate-700">{item.word}</span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-white/80 px-2 py-0.5 rounded-full">
                <Volume2 className="w-3 h-3" /> {item.phonetic}
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Challenge Question */}
      <div className="bg-pastel-cream rounded-3xl p-6 border-2 border-purple-100 text-center space-y-4">
        <h3 className="text-xl font-extrabold text-slate-800">
          {t(settings.language, 'englishChallengePrompt')}{' '}
          <span className="inline-block px-3 py-1 rounded-xl bg-pastel-pink text-rose-900 text-2xl mx-1">
            {cfg.challengeLetter}
          </span>
          ?
        </h3>

        {nudge && <div className="bg-pastel-peach/70 rounded-2xl p-3 font-bold text-orange-950">{nudge}</div>}

        <div className="flex flex-wrap justify-center gap-4">
          {cfg.options.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleChallengePick(opt.id, opt.isCorrect)}
              className="calm-button bg-white hover:bg-pastel-blue border-2 border-slate-200 hover:border-sky-300 flex-col p-5 min-w-[140px] shadow-soft"
            >
              <VisualIllustration name={opt.illustration} size={70} />
              <span className="text-lg font-extrabold text-slate-800">{opt.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
