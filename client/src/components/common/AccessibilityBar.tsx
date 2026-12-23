import React from 'react';
import {
  Eye,
  Globe,
  Home,
  Loader2,
  Music,
  PauseCircle,
  ShieldCheck,
  Sparkles,
  Type,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { LanguageCode } from '../../../../shared/types';
import { useAccessibility } from '../../context/AccessibilityContext';
import { useAuth } from '../../context/AuthContext';
import { LANGUAGE_LABELS, t } from '../../i18n/translations';
import { apiRequest } from '../../utils/api';

interface AccessibilityBarProps {
  onHome?: () => void;
  onPause?: () => void;
  onOpenParent?: () => void;
  showHome?: boolean;
  mode: 'child' | 'parent';
}

export const AccessibilityBar: React.FC<AccessibilityBarProps> = ({
  onHome,
  onPause,
  onOpenParent,
  showHome = false,
  mode,
}) => {
  const { settings, audioStatus, updateSettings, stopAudio } = useAccessibility();
  const { activeChild, updateActiveChildLocal } = useAuth();

  const handleLanguageChange = (newLang: LanguageCode) => {
    stopAudio();
    updateSettings({ language: newLang });
    if (activeChild) {
      const nextAccessibility = { ...activeChild.accessibility, language: newLang };
      updateActiveChildLocal({ preferredLanguage: newLang, accessibility: nextAccessibility });
      apiRequest(`/api/parent/child/${activeChild.id}/settings`, {
        method: 'PUT',
        body: JSON.stringify({ preferredLanguage: newLang, accessibility: { language: newLang } }),
      }).catch(() => {});
    }
  };

  const celebrationOn = settings.audioEnabled && settings.celebrationSoundEnabled !== false;

  return (
    <header className="sticky top-0 z-30 backdrop-blur-md bg-pastel-cream/90 border-b border-amber-100/80 shadow-soft">
      <div className="max-w-6xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {showHome && onHome ? (
            <button
              type="button"
              onClick={() => {
                stopAudio();
                onHome();
              }}
              className="calm-button bg-pastel-blue hover:bg-sky-200 text-sky-900 text-base px-4 py-2 min-h-[44px]"
            >
              <Home className="w-5 h-5" />
              <span>{t(settings.language, 'home')}</span>
            </button>
          ) : (
            <div className="flex items-center gap-2.5 px-2">
              <span className="w-9 h-9 rounded-2xl bg-gradient-to-br from-pastel-peach via-pastel-pink to-pastel-lavender flex items-center justify-center font-extrabold text-purple-900 shadow-sm border border-white">
                SL
              </span>
              <span className="font-extrabold text-lg tracking-tight text-pastel-ink">SMART LEARN</span>
            </div>
          )}

          {onPause && mode === 'child' && (
            <button
              type="button"
              onClick={() => {
                stopAudio();
                onPause();
              }}
              className="calm-button bg-pastel-mint hover:bg-emerald-200 text-emerald-900 text-sm px-3.5 py-2 min-h-[44px]"
              title="Open Calming & Therapy Space"
            >
              <PauseCircle className="w-5 h-5" />
              <span className="hidden sm:inline">{t(settings.language, 'pause')}</span>
            </button>
          )}

          {audioStatus.loading && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pastel-blue text-sky-900 text-xs font-extrabold">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>{t(settings.language, 'loadingAudio')}</span>
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Audio Toggle */}
          <button
            type="button"
            onClick={() => {
              if (settings.audioEnabled) stopAudio();
              updateSettings({ audioEnabled: !settings.audioEnabled });
            }}
            aria-pressed={settings.audioEnabled}
            className={`px-3 py-2 rounded-xl text-sm font-bold flex items-center gap-1.5 transition min-h-[42px] ${
              settings.audioEnabled
                ? 'bg-pastel-blue text-sky-900'
                : 'bg-slate-100 text-slate-600'
            }`}
            title="Toggle Audio Instructions"
          >
            {settings.audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span className="hidden md:inline">
              {settings.audioEnabled ? t(settings.language, 'audioOn') : t(settings.language, 'muted')}
            </span>
          </button>

          {/* Celebration Music Toggle */}
          {settings.audioEnabled && (
            <button
              type="button"
              onClick={() => updateSettings({ celebrationSoundEnabled: !celebrationOn })}
              aria-pressed={celebrationOn}
              className={`px-2.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1 transition min-h-[42px] ${
                celebrationOn
                  ? 'bg-pastel-butter text-amber-950 border border-amber-200'
                  : 'bg-slate-100 text-slate-500'
              }`}
              title={celebrationOn ? t(settings.language, 'celebrationOn') : t(settings.language, 'celebrationOff')}
            >
              <Music className="w-4 h-4" />
              <span className="hidden xl:inline">
                {celebrationOn ? t(settings.language, 'celebrationOn') : t(settings.language, 'celebrationOff')}
              </span>
            </button>
          )}

          {/* Audio Speed */}
          {settings.audioEnabled && (
            <select
              aria-label="Audio speed"
              value={settings.audioSpeed}
              onChange={(e) => updateSettings({ audioSpeed: Number(e.target.value) })}
              className="bg-white/90 text-slate-700 text-xs font-bold rounded-xl px-2.5 py-2 min-h-[42px] border border-amber-100"
              title="Audio speaking speed"
            >
              <option value={0.75}>{t(settings.language, 'slowVoice')}</option>
              <option value={0.85}>{t(settings.language, 'calmVoice')}</option>
              <option value={1.0}>{t(settings.language, 'normalVoice')}</option>
            </select>
          )}

          {/* Dyslexia Font */}
          <button
            type="button"
            onClick={() => updateSettings({ dyslexiaFont: !settings.dyslexiaFont })}
            aria-pressed={settings.dyslexiaFont}
            className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1 transition min-h-[42px] ${
              settings.dyslexiaFont ? 'bg-pastel-peach text-orange-950 ring-2 ring-orange-300' : 'bg-white/80 text-slate-700 border border-amber-100'
            }`}
            title="Dyslexia-friendly font & spacing"
          >
            <Type className="w-4 h-4" />
            <span className="hidden lg:inline">{t(settings.language, 'dyslexiaFont')}</span>
          </button>

          {/* High Contrast */}
          <button
            type="button"
            onClick={() => updateSettings({ highContrast: !settings.highContrast })}
            aria-pressed={settings.highContrast}
            className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1 transition min-h-[42px] ${
              settings.highContrast ? 'bg-slate-900 text-white' : 'bg-white/80 text-slate-700 border border-amber-100'
            }`}
            title="High contrast mode"
          >
            <Eye className="w-4 h-4" />
            <span className="hidden lg:inline">{t(settings.language, 'contrast')}</span>
          </button>

          {/* Reduced Motion */}
          <button
            type="button"
            onClick={() => updateSettings({ reducedMotion: !settings.reducedMotion })}
            aria-pressed={settings.reducedMotion}
            className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1 transition min-h-[42px] ${
              settings.reducedMotion ? 'bg-pastel-lavender text-purple-900 ring-2 ring-purple-300' : 'bg-white/80 text-slate-700 border border-amber-100'
            }`}
            title="Reduced motion mode"
          >
            <Sparkles className="w-4 h-4" />
            <span className="hidden xl:inline">{t(settings.language, 'stillMode')}</span>
          </button>

          {/* Language Switcher */}
          <div className="flex items-center bg-white/90 rounded-xl px-2 min-h-[42px] border border-amber-100">
            <Globe className="w-4 h-4 text-purple-600 mr-1" />
            <select
              aria-label="Language"
              value={settings.language}
              onChange={(e) => handleLanguageChange(e.target.value as LanguageCode)}
              className="bg-transparent text-xs font-bold text-slate-700 focus:outline-none"
            >
              {Object.entries(LANGUAGE_LABELS).map(([code, meta]) => (
                <option key={code} value={code}>
                  {meta.label}
                </option>
              ))}
            </select>
          </div>

          {onOpenParent && (
            <button
              type="button"
              onClick={() => {
                stopAudio();
                onOpenParent();
              }}
              className="px-3 py-2 rounded-xl bg-pastel-lavender hover:bg-purple-200 text-purple-900 text-xs font-extrabold flex items-center gap-1.5 min-h-[42px]"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{mode === 'child' ? t(settings.language, 'parentArea') : t(settings.language, 'childMode')}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
