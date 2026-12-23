import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { LanguageCode, MascotId } from '../../../../shared/types';
import { useAccessibility } from '../../context/AccessibilityContext';
import { t } from '../../i18n/translations';
import { Mascot } from '../common/Mascot';

interface OnboardingTutorialProps {
  childName: string;
  mascotId: MascotId;
  onDone: () => void;
}

const STEPS_BY_LANG: Record<'en' | 'hi' | 'kn', Array<{ title: string; text: string }>> = {
  en: [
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
  ],
  hi: [
    {
      title: 'स्मार्ट लर्न में आपका स्वागत है!',
      text: 'शांत पाठ शुरू करने के लिए गणित, अंग्रेज़ी, सामान्य ज्ञान या ईवीएस कार्ड पर टैप करें।',
    },
    {
      title: 'कभी भी सुनें और देखें',
      text: 'जब भी आप फिर से सुनना या देखना चाहें, "सुनें" या "एनिमेटेड वीडियो" दबाएं।',
    },
    {
      title: 'अपनी गति से सीखें',
      text: 'यहाँ कोई टाइमर नहीं है और गलत जवाब की कोई सज़ा नहीं है। जब मन चाहे आराम करें!',
    },
  ],
  kn: [
    {
      title: 'ಸ್ಮಾರ್ಟ್ ಲರ್ನ್‌ಗೆ ಸುಸ್ವಾಗತ!',
      text: 'ಶಾಂತ ಪಾಠವನ್ನು ಪ್ರಾರಂಭಿಸಲು ಗಣಿತ, ಇಂಗ್ಲಿಷ್, ಸಾಮಾನ್ಯ ಜ್ಞಾನ ಅಥವಾ ಪರಿಸರ ಅಧ್ಯಯನ ಕಾರ್ಡ್ ಅನ್ನು ಒತ್ತಿ.',
    },
    {
      title: 'ಯಾವಾಗ ಬೇಕಾದರೂ ಕೇಳಿ ಮತ್ತು ನೋಡಿ',
      text: 'ನೀವು ಮತ್ತೆ ಕೇಳಲು ಅಥವಾ ನೋಡಲು ಬಯಸಿದಾಗಲೆಲ್ಲಾ "ಕೇಳಿ" ಅಥವಾ "ಅನಿಮೇಟೆಡ್ ವೀಡಿಯೊ" ಒತ್ತಿ.',
    },
    {
      title: 'ನಿಮ್ಮದೇ ವೇಗದಲ್ಲಿ ಕಲಿಯಿರಿ',
      text: 'ಇಲ್ಲಿ ಯಾವುದೇ ಟೈಮರ್ ಇಲ್ಲ ಮತ್ತು ತಪ್ಪು ಉತ್ತರಕ್ಕೆ ದಂಡವಿಲ್ಲ. ಬೇಕಾದಾಗ ವಿರಾಮ ತೆಗೆದುಕೊಳ್ಳಿ!',
    },
  ],
};

export const OnboardingTutorial: React.FC<OnboardingTutorialProps> = ({
  childName,
  mascotId,
  onDone,
}) => {
  const { settings, speak } = useAccessibility();
  const [step, setStep] = useState(0);
  const lang: LanguageCode = settings.language;
  const steps = STEPS_BY_LANG[lang === 'hi' || lang === 'kn' ? lang : 'en'];
  const current = steps[step];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/25 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="calm-card max-w-lg w-full p-7 bg-white border-2 border-purple-200 space-y-5 text-center">
        <div className="flex justify-center">
          <Mascot mascotId={mascotId} mood="happy" size="lg" />
        </div>
        <span className="inline-block px-3 py-1 rounded-full bg-pastel-lavender text-purple-900 text-xs font-extrabold">
          {t(lang, 'quickGuideFor')} {childName} · {step + 1} / {steps.length}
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
            <span>{t(lang, 'readAloud')}</span>
          </button>
        </div>

        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={onDone}
            className="text-sm font-bold text-slate-500 hover:text-slate-700 px-3 py-2"
          >
            {t(lang, 'skipGuide')}
          </button>

          {step < steps.length - 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="calm-button bg-indigo-500 hover:bg-indigo-600 text-white"
            >
              {t(lang, 'next')} →
            </button>
          ) : (
            <button
              type="button"
              onClick={onDone}
              className="calm-button bg-emerald-500 hover:bg-emerald-600 text-white"
            >
              {t(lang, 'letsStart')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
