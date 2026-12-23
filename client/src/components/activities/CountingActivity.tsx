import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ActivityPayload } from '../../../../shared/types';
import { useAccessibility } from '../../context/AccessibilityContext';
import { localizeText } from '../../i18n/contentHi';
import { VisualIllustration } from '../common/VisualIllustration';

interface CountingActivityProps {
  activity: ActivityPayload;
  onComplete: (result: { isCorrect: boolean; attemptsUsed: number; hintUsed: boolean }) => void;
  onShowHint: () => void;
  hintVisible: boolean;
}

export const CountingActivity: React.FC<CountingActivityProps> = ({
  activity,
  onComplete,
  onShowHint,
  hintVisible,
}) => {
  const cfg = activity.countingConfig!;
  const { speak, chime, settings } = useAccessibility();
  const [tappedIds, setTappedIds] = useState<number[]>([]);
  const [removedIds, setRemovedIds] = useState<number[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [feedback, setFeedback] = useState<string>('');
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    setTappedIds([]);
    setRemovedIds([]);
    setAttempts(0);
    setFeedback('');
    setCompleted(false);
  }, [activity.id]);

  const handleTapObject = (index: number) => {
    chime('tap');
    if (cfg.operation === 'subtract') {
      if (removedIds.includes(index)) {
        setRemovedIds((prev) => prev.filter((i) => i !== index));
      } else if (removedIds.length < cfg.deltaCount) {
        const next = [...removedIds, index];
        setRemovedIds(next);
        speak(`${next.length}`);
      }
      return;
    }

    if (!tappedIds.includes(index)) {
      const next = [...tappedIds, index];
      setTappedIds(next);
      speak(String(next.length));
    }
  };

  const handleAnswer = (val: number) => {
    if (completed) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (val === cfg.targetAnswer) {
      setCompleted(true);
      chime('success');
      speak(activity.encouragementText);
      onComplete({ isCorrect: true, attemptsUsed: nextAttempts, hintUsed: hintVisible });
    } else {
      chime('tryAgain');
      const gentle =
        nextAttempts % 2 === 1
          ? localizeText("It's okay to try again. You've got this!", settings.language)
          : localizeText('Every mistake helps you learn something new!', settings.language);
      setFeedback(gentle);
      speak(gentle);
      if (nextAttempts >= 2) {
        onShowHint();
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-pastel-cream border-2 border-amber-100 p-6">
        {cfg.operation === 'count' && (
          <div className="flex flex-wrap justify-center gap-4">
            {Array.from({ length: cfg.startCount }).map((_, idx) => {
              const counted = tappedIds.includes(idx);
              return (
                <motion.button
                  key={idx}
                  type="button"
                  whileTap={settings.reducedMotion ? undefined : { scale: 0.92 }}
                  onClick={() => handleTapObject(idx)}
                  className={`relative p-3 rounded-3xl border-2 transition ${
                    counted
                      ? 'bg-pastel-mint border-emerald-400 shadow-soft'
                      : 'bg-white border-slate-200 hover:border-sky-300'
                  }`}
                >
                  <VisualIllustration name={cfg.itemIllustration} size={66} />
                  {counted && (
                    <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-emerald-500 text-white text-sm font-extrabold flex items-center justify-center">
                      {tappedIds.indexOf(idx) + 1}
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>
        )}

        {cfg.operation === 'add' && (
          <div className="flex flex-wrap items-center justify-center gap-4">
            <div className="flex flex-wrap gap-2 bg-white rounded-3xl p-4 border-2 border-sky-200">
              {Array.from({ length: cfg.startCount }).map((_, idx) => (
                <button key={`a-${idx}`} type="button" onClick={() => handleTapObject(idx)} className="p-1">
                  <VisualIllustration name={cfg.itemIllustration} size={56} />
                </button>
              ))}
            </div>
            <span className="text-4xl font-extrabold text-sky-700">+</span>
            <motion.div
              initial={settings.reducedMotion ? false : { x: 24, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className="flex flex-wrap gap-2 bg-white rounded-3xl p-4 border-2 border-emerald-200"
            >
              {Array.from({ length: cfg.deltaCount }).map((_, idx) => (
                <button
                  key={`b-${idx}`}
                  type="button"
                  onClick={() => handleTapObject(cfg.startCount + idx)}
                  className="p-1"
                >
                  <VisualIllustration name={cfg.itemIllustration} size={56} />
                </button>
              ))}
            </motion.div>
          </div>
        )}

        {cfg.operation === 'subtract' && (
          <div className="space-y-3 text-center">
            <p className="text-sm font-bold text-slate-600">
              {settings.language === 'kn'
                ? `${cfg.deltaCount} ${localizeText(cfg.itemName, 'kn')} ನಿಧಾನವಾಗಿ ತೆಗೆದುಹಾಕಲು ಟ್ಯಾಪ್ ಮಾಡಿ (${removedIds.length}/${cfg.deltaCount}):`
                : settings.language === 'hi'
                  ? `${cfg.deltaCount} ${localizeText(cfg.itemName, 'hi')} हटाने के लिए धीरे से टैप करें (${removedIds.length}/${cfg.deltaCount}):`
                  : `Tap ${cfg.deltaCount} ${cfg.itemName} to gently move them away (${removedIds.length}/${cfg.deltaCount} moved):`}
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              {Array.from({ length: cfg.startCount }).map((_, idx) => {
                const isRemoved = removedIds.includes(idx);
                return (
                  <motion.button
                    key={idx}
                    type="button"
                    animate={{ opacity: isRemoved ? 0.25 : 1, scale: isRemoved ? 0.85 : 1 }}
                    onClick={() => handleTapObject(idx)}
                    className={`p-3 rounded-3xl border-2 transition ${
                      isRemoved ? 'border-dashed border-slate-300 bg-slate-100' : 'bg-white border-rose-200'
                    }`}
                  >
                    <VisualIllustration name={cfg.itemIllustration} size={60} />
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}

        {cfg.operation === 'multiply_groups' && (
          <div className="flex flex-wrap justify-center gap-5">
            {Array.from({ length: cfg.startCount }).map((_, groupIdx) => (
              <div
                key={groupIdx}
                className="bg-white rounded-3xl p-4 border-2 border-purple-200 flex gap-2 items-center shadow-sm"
              >
                {Array.from({ length: cfg.deltaCount }).map((__, itemIdx) => (
                  <VisualIllustration key={itemIdx} name={cfg.itemIllustration} size={48} />
                ))}
              </div>
            ))}
          </div>
        )}
      </div>

      {feedback && (
        <div className="bg-pastel-peach/70 border border-orange-200 rounded-2xl p-4 text-center font-bold text-orange-950">
          {feedback}
        </div>
      )}

      <div>
        <p className="text-center text-lg font-extrabold text-slate-700 mb-3">
          {localizeText(
            cfg.operation === 'subtract'
              ? `How many ${cfg.itemName} are left?`
              : `How many ${cfg.itemName} are there?`,
            settings.language
          )}
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          {cfg.options.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => handleAnswer(opt)}
              className="calm-button min-w-[100px] min-h-[72px] text-3xl font-extrabold bg-white hover:bg-pastel-blue border-2 border-sky-200 text-sky-900 shadow-soft"
            >
              {opt}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
