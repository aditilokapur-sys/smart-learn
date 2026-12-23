import React, { useEffect, useState } from 'react';
import { Captions, ChevronLeft, ChevronRight, Loader2, Pause, Play, RotateCcw, Volume2 } from 'lucide-react';
import { StoryStep } from '../../../../shared/types';
import { useAccessibility } from '../../context/AccessibilityContext';
import { t } from '../../i18n/translations';
import { StorySceneCanvas } from './StorySceneCanvas';

interface AnimatedStoryPlayerProps {
  steps: StoryStep[];
  topicTitle: string;
  onFinishStory?: () => void;
}

export const AnimatedStoryPlayer: React.FC<AnimatedStoryPlayerProps> = ({
  steps,
  topicTitle,
  onFinishStory,
}) => {
  const { settings, audioStatus, updateSettings, speak, preload, stopAudio } = useAccessibility();
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  const step = steps[idx] || steps[0];

  useEffect(() => {
    preload(steps.map((s) => s.narration));
  }, [topicTitle, settings.language]);

  useEffect(() => {
    setIdx(0);
    setPlaying(false);
    return () => stopAudio();
  }, [topicTitle]);

  useEffect(() => {
    if (!playing || !step) return;
    let cancelled = false;
    let advanceTimer: ReturnType<typeof setTimeout> | null = null;

    speak(step.narration, () => {
      if (cancelled) return;
      advanceTimer = setTimeout(() => {
        if (cancelled) return;
        if (idx < steps.length - 1) {
          setIdx((prev) => prev + 1);
        } else {
          setPlaying(false);
        }
      }, 1100);
    });

    return () => {
      cancelled = true;
      if (advanceTimer) clearTimeout(advanceTimer);
    };
  }, [playing, idx, step?.id, settings.language]);

  if (!step) return null;

  return (
    <div className="calm-card p-6 bg-gradient-to-br from-pastel-cream via-white to-pastel-peach/30 border-2 border-amber-100">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-purple-800 bg-pastel-lavender px-3 py-1 rounded-full">
            {t(settings.language, 'animatedVideo')} · {idx + 1} / {steps.length}
          </span>
          <h3 className="text-xl font-extrabold text-slate-800 mt-1.5">{step.title}</h3>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => updateSettings({ captionsEnabled: !settings.captionsEnabled })}
            className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
              settings.captionsEnabled ? 'bg-pastel-lavender text-purple-900' : 'bg-slate-100 text-slate-600'
            }`}
          >
            <Captions className="w-4 h-4" />
            <span>{t(settings.language, 'captions')}</span>
          </button>
          <button
            type="button"
            onClick={() => speak(step.narration)}
            className="px-3 py-2 rounded-xl bg-pastel-blue hover:bg-sky-200 text-sky-900 text-xs font-bold flex items-center gap-1.5"
          >
            {audioStatus.loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Volume2 className="w-4 h-4" />}
            <span>{audioStatus.loading ? t(settings.language, 'loadingAudio') : t(settings.language, 'listen')}</span>
          </button>
        </div>
      </div>

      {/* Animated Storyboard Canvas */}
      <div className="rounded-[2rem] bg-gradient-to-b from-pastel-blue/45 via-pastel-cream to-pastel-mint/40 border-2 border-white min-h-[220px] flex items-center justify-center p-6 mb-4 shadow-inner">
        <StorySceneCanvas scene={step.visualScene} reducedMotion={settings.reducedMotion} />
      </div>

      {settings.captionsEnabled && (
        <div className="bg-white/95 rounded-2xl border border-amber-100 p-4 text-center mb-4">
          <p className="text-lg font-extrabold text-slate-800">{step.caption}</p>
          <p className="text-sm text-slate-600 mt-1 font-semibold">{step.narration}</p>
        </div>
      )}

      {/* Playback Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setPlaying((p) => {
                if (p) stopAudio();
                return !p;
              });
            }}
            className="calm-button bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white px-5 py-2.5 min-h-[46px]"
          >
            {playing ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
            <span>{playing ? t(settings.language, 'pauseStory') : t(settings.language, 'playVideo')}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              stopAudio();
              setIdx(0);
              setPlaying(true);
            }}
            className="calm-button bg-pastel-peach/70 hover:bg-pastel-peach text-orange-950 px-4 py-2.5 min-h-[46px]"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{t(settings.language, 'replay')}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={idx === 0}
            onClick={() => {
              stopAudio();
              setPlaying(false);
              setIdx((i) => Math.max(0, i - 1));
            }}
            className="calm-button bg-white border border-slate-200 disabled:opacity-40 px-4 py-2 min-h-[44px]"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {idx < steps.length - 1 ? (
            <button
              type="button"
              onClick={() => {
                stopAudio();
                setPlaying(false);
                setIdx((i) => Math.min(steps.length - 1, i + 1));
              }}
              className="calm-button bg-pastel-mint hover:bg-emerald-200 text-emerald-950 px-5 py-2 min-h-[44px]"
            >
              <span>{t(settings.language, 'next')}</span>
              <ChevronRight className="w-5 h-5" />
            </button>
          ) : (
            onFinishStory && (
              <button
                type="button"
                onClick={() => {
                  stopAudio();
                  setPlaying(false);
                  onFinishStory();
                }}
                className="calm-button bg-gradient-to-r from-emerald-400 to-teal-400 hover:from-emerald-500 hover:to-teal-500 text-white px-5 py-2 min-h-[44px]"
              >
                <span>{t(settings.language, 'playActivity')} →</span>
              </button>
            )
          )}
        </div>
      </div>
    </div>
  );
};
