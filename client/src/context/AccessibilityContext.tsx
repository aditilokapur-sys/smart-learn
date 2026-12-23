import React, { createContext, useContext, useEffect, useState } from 'react';
import { AccessibilitySettings } from '../../../shared/types';
import {
  AudioStatus,
  playAudioClip,
  playCelebrationMusic,
  playGentleChime,
  playGentleClap,
  preloadSpeech,
  speakText,
  stopSpeaking,
  subscribeAudioStatus,
} from '../utils/speech';

const DEFAULT_SETTINGS: AccessibilitySettings = {
  audioEnabled: true,
  celebrationSoundEnabled: true,
  audioSpeed: 0.85,
  captionsEnabled: true,
  reducedMotion: false,
  highContrast: false,
  dyslexiaFont: false,
  calmMode: true,
  language: 'en',
};

interface AccessibilityContextValue {
  settings: AccessibilitySettings;
  audioStatus: AudioStatus;
  updateSettings: (patch: Partial<AccessibilitySettings>) => void;
  setAllSettings: (next: AccessibilitySettings) => void;
  speak: (text: string, onEnd?: () => void) => void;
  preload: (texts: string[]) => void;
  playClip: (src: string, volume?: number) => Promise<{ ok: boolean; error?: string }>;
  chime: (kind: 'success' | 'tap' | 'tryAgain') => void;
  celebrateSound: () => void;
  clapSound: () => void;
  stopAudio: () => void;
}

const AccessibilityContext = createContext<AccessibilityContextValue | null>(null);

export const AccessibilityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AccessibilitySettings>(() => {
    try {
      const saved = localStorage.getItem('smart_learn_a11y');
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });
  const [audioStatus, setAudioStatus] = useState<AudioStatus>({
    loading: false,
    playing: false,
    error: null,
  });

  useEffect(() => {
    return subscribeAudioStatus(setAudioStatus);
  }, []);

  useEffect(() => {
    localStorage.setItem('smart_learn_a11y', JSON.stringify(settings));
    const root = document.documentElement;
    root.classList.toggle('dyslexia-mode', settings.dyslexiaFont);
    root.classList.toggle('high-contrast-mode', settings.highContrast);
    root.classList.toggle('reduced-motion', settings.reducedMotion);
  }, [settings]);

  const updateSettings = (patch: Partial<AccessibilitySettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const setAllSettings = (next: AccessibilitySettings) => {
    setSettings({ ...DEFAULT_SETTINGS, ...next });
  };

  const speak = (text: string, onEnd?: () => void) => {
    speakText(text, {
      enabled: settings.audioEnabled,
      rate: settings.audioSpeed,
      language: settings.language,
      onEnd,
    });
  };

  const preload = (texts: string[]) => {
    preloadSpeech(texts, {
      enabled: settings.audioEnabled,
      rate: settings.audioSpeed,
      language: settings.language,
    });
  };

  const playClip = (src: string, volume?: number) => {
    return playAudioClip(src, {
      enabled: settings.audioEnabled,
      volume,
    });
  };

  const chime = (kind: 'success' | 'tap' | 'tryAgain') => {
    playGentleChime(kind, settings.audioEnabled);
  };

  const celebrateSound = () => {
    const allowed = settings.audioEnabled && settings.celebrationSoundEnabled !== false;
    playCelebrationMusic(allowed);
  };

  const clapSound = () => {
    const allowed = settings.audioEnabled && settings.celebrationSoundEnabled !== false;
    playGentleClap(allowed);
  };

  return (
    <AccessibilityContext.Provider
      value={{
        settings,
        audioStatus,
        updateSettings,
        setAllSettings,
        speak,
        preload,
        playClip,
        chime,
        celebrateSound,
        clapSound,
        stopAudio: stopSpeaking,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
};

export function useAccessibility(): AccessibilityContextValue {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) throw new Error('useAccessibility must be used inside AccessibilityProvider');
  return ctx;
}
