import React, { useEffect, useState } from 'react';
import { ActivityPayload } from '../../../../shared/types';
import { useAccessibility } from '../../context/AccessibilityContext';
import { VisualIllustration } from '../common/VisualIllustration';

interface Props {
  activity: ActivityPayload;
  onComplete: (result: { isCorrect: boolean; attemptsUsed: number; hintUsed: boolean }) => void;
  onShowHint: () => void;
  hintVisible: boolean;
}

export const VisualQuizActivity: React.FC<Props> = ({
  activity,
  onComplete,
  onShowHint,
  hintVisible,
}) => {
  const cfg = activity.quizConfig!;
  const { speak, chime } = useAccessibility();
  const [attempts, setAttempts] = useState(0);
  const [selectedWrong, setSelectedWrong] = useState<string[]>([]);
  const [nudge, setNudge] = useState('');

  useEffect(() => {
    setAttempts(0);
    setSelectedWrong([]);
    setNudge('');
  }, [activity.id]);

  const handleSelect = (optId: string, isCorrect?: boolean) => {
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (isCorrect) {
      chime('success');
      speak(`${activity.encouragementText} ${cfg.explanation}`);
      onComplete({ isCorrect: true, attemptsUsed: nextAttempts, hintUsed: hintVisible });
    } else {
      chime('tryAgain');
      setSelectedWrong((prev) => [...prev, optId]);
      const msg = "Good try! Let's look at the hint and try another picture.";
      setNudge(msg);
      speak(msg);
      if (nextAttempts >= 1) onShowHint();
    }
  };

  return (
    <div className="space-y-6 text-center">
      {cfg.questionScene && (
        <div className="flex justify-center">
          <div className="bg-pastel-cream rounded-3xl px-8 py-5 border-2 border-slate-200/70 inline-flex items-center gap-4">
            {cfg.questionScene === 'helpers_trio' ? (
              <>
                <VisualIllustration name="doctor" size={68} />
                <VisualIllustration name="teacher" size={68} />
                <VisualIllustration name="farmer" size={68} />
              </>
            ) : cfg.questionScene === 'traffic_red' ? (
              <div className="bg-slate-800 p-2.5 rounded-2xl flex flex-col gap-2">
                <div className="w-8 h-8 rounded-full bg-rose-500 ring-4 ring-rose-300/60" />
                <div className="w-8 h-8 rounded-full bg-slate-600" />
                <div className="w-8 h-8 rounded-full bg-slate-600" />
              </div>
            ) : cfg.questionScene === 'measure_pencils' ? (
              <div className="flex flex-col items-start gap-3">
                <div className="h-5 w-52 bg-sky-400 rounded-full border-2 border-sky-600" />
                <div className="h-5 w-28 bg-amber-300 rounded-full border-2 border-amber-500" />
              </div>
            ) : cfg.questionScene === 'pattern_apple_banana' ? (
              <div className="flex items-center gap-2">
                <VisualIllustration name="apple" size={48} />
                <VisualIllustration name="banana" size={48} />
                <VisualIllustration name="apple" size={48} />
                <VisualIllustration name="banana" size={48} />
                <span className="text-3xl font-extrabold text-purple-600 ml-2">?</span>
              </div>
            ) : (
              <VisualIllustration name={cfg.questionScene} size={76} />
            )}
          </div>
        </div>
      )}

      <h3 className="text-2xl font-extrabold text-slate-800">{cfg.question}</h3>

      {nudge && (
        <div className="bg-pastel-peach/70 border border-orange-200 rounded-2xl p-3 font-bold text-orange-950 max-w-xl mx-auto">
          {nudge}
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-5">
        {cfg.options.map((opt) => {
          const isTried = selectedWrong.includes(opt.id);
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleSelect(opt.id, opt.isCorrect)}
              className={`calm-button flex-col p-5 min-w-[160px] border-2 shadow-soft ${
                isTried
                  ? 'bg-slate-100 border-slate-200 opacity-60'
                  : 'bg-white hover:bg-pastel-blue/60 border-slate-200 hover:border-sky-300'
              }`}
            >
              <VisualIllustration name={opt.illustration} size={76} />
              <span className="text-xl font-extrabold text-slate-800 mt-1">{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
