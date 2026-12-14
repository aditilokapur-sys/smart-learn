import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { MascotId } from '../../../../shared/types';
import { useAccessibility } from '../../context/AccessibilityContext';
import { Mascot } from '../common/Mascot';

interface OnboardingTutorialProps {
  childName: string;
  mascotId: MascotId;
  onDone: () => void;
}

const STEPS = [
  {
    title: 'Welcome to SMART LEARN!',
    text: 'Tap any big subject card—Maths, English, General Knowledge, or EVS—to start a calm lesson.',
  },
  {
    title: 'Listen & Watch Anytime',
    text: 'You can press "Listen" or "Animated Video" whenever you want to hear or see an explanation again.',
  },
  {
    title: 'Go at Your Own Pace',
    text: 'There are no timers and no wrong-answer penalties. Take a break whenever you wish!',
  },
];

export const OnboardingTutorial: React.FC<OnboardingTutorialProps> = ({
  childName,
  mascotId,
  onDone,
}) => {
  const { speak } = useAccessibility();
  const [step, setStep] = useState(0);
  const current = STEPS[step];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/25 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="calm-card max-w-lg w-full p-7 bg-white border-2 border-purple-200 space-y-5 text-center">
        <div className="flex justify-center">
          <Mascot mascotId={mascotId} mood="happy" size="lg" />
        </div>
        <span className="inline-block px-3 py-1 rounded-full bg-pastel-lavender text-purple-900 text-xs font-extrabold">
          Quick Guide for {childName} · {step + 1} / {STEPS.length}
        </span>
        <h2 className="text-2xl font-extrabold text-slate-800">{current.title}</h2>
        <p className="text-lg text-slate-600 font-semibold">{current.text}</p>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => speak(`${current.title}. ${current.text}`)}
            className="px-4 py-2 rounded-xl bg-pastel-blue text-sky-900 font-bold text-sm flex items-center gap-1.5"
          >
            <Volume2 className="w-4 h-4" />
            <span>Read Aloud</span>
          </button>
        </div>

        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={onDone}
            className="text-sm font-bold text-slate-500 hover:text-slate-700 px-3 py-2"
          >
            Skip Guide
          </button>

          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="calm-button bg-indigo-500 hover:bg-indigo-600 text-white"
            >
              Next →
            </button>
          ) : (
            <button
              type="button"
              onClick={onDone}
              className="calm-button bg-emerald-500 hover:bg-emerald-600 text-white"
            >
              Let's Start!
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
