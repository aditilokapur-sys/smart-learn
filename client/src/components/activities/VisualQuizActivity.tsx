import React, { useEffect, useState } from 'react';
import { RotateCcw, Volume2 } from 'lucide-react';
import { ActivityPayload } from '../../../../shared/types';
import { useAccessibility } from '../../context/AccessibilityContext';
import { localizeText } from '../../i18n/contentHi';
import { t } from '../../i18n/translations';
import { VisualIllustration } from '../common/VisualIllustration';

interface Props {
  activity: ActivityPayload;
  onComplete: (result: { isCorrect: boolean; attemptsUsed: number; hintUsed: boolean }) => void;
  onShowHint: () => void;
  hintVisible: boolean;
}

const TRY_AGAIN_KEYS = ['goodTryHint', 'tryAnotherMatch', 'tryTogether'] as const;

export const VisualQuizActivity: React.FC<Props> = ({
  activity,
  onComplete,
  onShowHint,
  hintVisible,
}) => {
  const cfg = activity.quizConfig!;
  const { settings, speak, playClip, chime } = useAccessibility();
  const lang = settings.language;
  const [attempts, setAttempts] = useState(0);
  const [selectedWrong, setSelectedWrong] = useState<string[]>([]);
  const [nudge, setNudge] = useState('');
  const [audioError, setAudioError] = useState('');
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);

  const playRealSound = async (src: string, id: string) => {
    setAudioError('');
    setPlayingAudioId(id);
    const res = await playClip(src, 0.9);
    setPlayingAudioId(null);
    if (!res.ok) {
      setAudioError(t(lang, 'audioErrorNotice'));
    }
  };

  useEffect(() => {
    setAttempts(0);
    setSelectedWrong([]);
    setNudge('');
    setAudioError('');
    setCompleted(false);
    setPlayingAudioId(null);
    if (cfg.questionAudio && settings.audioEnabled) {
      const timer = setTimeout(() => {
        playRealSound(cfg.questionAudio!, 'question');
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [activity.id]);

  const handleSelect = (optId: string, isCorrect?: boolean) => {
    if (completed) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (isCorrect) {
      setCompleted(true);
      chime('success');
      speak(`${activity.encouragementText} ${cfg.explanation}`);
      onComplete({ isCorrect: true, attemptsUsed: nextAttempts, hintUsed: hintVisible });
    } else {
      chime('tryAgain');
      setSelectedWrong((prev) => (prev.includes(optId) ? prev : [...prev, optId]));
      const msgKey = TRY_AGAIN_KEYS[(nextAttempts - 1) % TRY_AGAIN_KEYS.length];
      const msg =
        nextAttempts % 2 === 0
          ? localizeText('Every mistake helps you learn something new!', lang)
          : t(lang, msgKey);
      setNudge(msg);
      speak(msg);
      if (nextAttempts >= 1) onShowHint();
    }
  };

  return (
    <div className="space-y-6 text-center">
      {cfg.questionScene && (
        <div className="flex justify-center">
          <div className="bg-pastel-cream rounded-3xl px-8 py-5 border-2 border-slate-200/70 inline-flex flex-wrap items-center justify-center gap-4">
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

            {cfg.questionAudio && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => playRealSound(cfg.questionAudio!, 'question')}
                  className={`calm-button bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white px-5 py-3 shadow-soft ${
                    playingAudioId === 'question' ? 'ring-4 ring-purple-200' : ''
                  }`}
                >
                  <Volume2 className="w-5 h-5" />
                  <span>{t(lang, 'playAnimalSound')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => playRealSound(cfg.questionAudio!, 'question')}
                  className="calm-button bg-white hover:bg-pastel-blue border border-sky-200 text-sky-900 px-4 py-3 text-sm"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{t(lang, 'replaySound')}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <h3 className="text-2xl font-extrabold text-slate-800">{cfg.question}</h3>

      {audioError && (
        <div
          role="alert"
          className="bg-rose-50 border-2 border-rose-200 rounded-2xl p-3 font-bold text-rose-900 max-w-xl mx-auto text-sm"
        >
          {audioError}
        </div>
      )}

      {nudge && (
        <div className="bg-pastel-peach/70 border border-orange-200 rounded-2xl p-3 font-bold text-orange-950 max-w-xl mx-auto">
          {nudge}
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-5">
        {cfg.options.map((opt) => {
          const isTried = selectedWrong.includes(opt.id);
          return (
            <div key={opt.id} className="flex flex-col items-center gap-2">
              <button
                type="button"
                disabled={completed}
                onClick={() => handleSelect(opt.id, opt.isCorrect)}
                className={`calm-button flex-col p-5 min-w-[165px] border-2 shadow-soft ${
                  isTried
                    ? 'bg-slate-100 border-slate-200 opacity-65'
                    : 'bg-white hover:bg-pastel-blue/60 border-slate-200 hover:border-sky-300'
                }`}
              >
                <VisualIllustration name={opt.illustration} size={76} />
                <span className="text-xl font-extrabold text-slate-800 mt-1">{opt.label}</span>
              </button>

              {opt.soundAudio && (
                <button
                  type="button"
                  onClick={() => playRealSound(opt.soundAudio!, opt.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold flex items-center gap-1.5 border transition ${
                    playingAudioId === opt.id
                      ? 'bg-purple-600 text-white border-purple-700'
                      : 'bg-pastel-lavender hover:bg-purple-200 text-purple-950 border-purple-200'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>
                    {opt.soundText ? `${t(lang, 'hearSound')}: ${opt.soundText}` : t(lang, 'hearSound')}
                  </span>
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
