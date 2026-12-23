import { LanguageCode } from '../../../shared/types';
import { LANGUAGE_LABELS } from '../i18n/translations';

let activeAudio: HTMLAudioElement | null = null;
let activeEffectAudio: HTMLAudioElement | null = null;
let speakGeneration = 0;

export function stopSpeaking(): void {
  speakGeneration += 1;
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.src = '';
    } catch {
      // Ignore
    }
    activeAudio = null;
  }
  if (activeEffectAudio) {
    try {
      activeEffectAudio.pause();
      activeEffectAudio.src = '';
    } catch {
      // Ignore
    }
    activeEffectAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

function selectSoftFemaleVoice(lang: LanguageCode): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const localePrefix =
    lang === 'hi' ? 'hi' : lang === 'kn' ? 'kn' : lang === 'es' ? 'es' : lang === 'fr' ? 'fr' : 'en';
  const langVoices = voices.filter((v) => v.lang.toLowerCase().startsWith(localePrefix));
  const pool = langVoices.length > 0 ? langVoices : voices;

  // Prefer warm, natural voices before older desktop voices
  const preferredFemaleHints = [
    'ava',
    'emma',
    'aria',
    'ana',
    'jenny',
    'swara',
    'sapna',
    'neerja',
    'elvira',
    'yvette',
    'denise',
    'samantha',
    'victoria',
    'google us english',
    'google uk english female',
    'google हिन्दी',
    'google ಕನ್ನಡ',
    'natural',
    'online',
    'karen',
    'heera',
    'kalpana',
    'female',
    'zira',
  ];

  let bestVoice: SpeechSynthesisVoice | null = null;
  let bestScore = -1;

  for (const v of pool) {
    const name = v.name.toLowerCase();
    let score = v.lang.toLowerCase().startsWith(localePrefix) ? 15 : 0;
    if (name.includes('male') && !name.includes('female')) score -= 25;
    for (let i = 0; i < preferredFemaleHints.length; i++) {
      if (name.includes(preferredFemaleHints[i])) {
        score += 35 - i;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestVoice = v;
    }
  }
  return bestVoice;
}

function fallbackBrowserSpeak(
  text: string,
  lang: LanguageCode,
  rate: number,
  gen: number,
  onEnd?: () => void
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = LANGUAGE_LABELS[lang]?.speechLocale || 'en-US';
    const voice = selectSoftFemaleVoice(lang);
    if (voice) utterance.voice = voice;
    // Soft, gentle, warm pacing & relaxed pitch (avoid harsh/loud/robotic tones)
    const gentleRate = lang === 'en' ? rate * 0.94 : rate;
    utterance.rate = Math.max(0.65, Math.min(1.0, gentleRate));
    utterance.pitch = lang === 'en' ? 0.96 : 1.02;
    utterance.volume = lang === 'en' ? 0.76 : 0.88;
    utterance.onend = () => {
      if (speakGeneration === gen) onEnd?.();
    };
    utterance.onerror = () => {
      if (speakGeneration === gen) onEnd?.();
    };
    window.speechSynthesis.speak(utterance);
  } catch {
    onEnd?.();
  }
}

export function speakText(
  text: string,
  options?: { enabled?: boolean; rate?: number; language?: LanguageCode; onEnd?: () => void }
): void {
  if (options?.enabled === false) {
    options?.onEnd?.();
    return;
  }
  const cleanText = text.trim();
  if (typeof window === 'undefined' || !cleanText) {
    options?.onEnd?.();
    return;
  }

  stopSpeaking();
  const gen = speakGeneration;
  const lang = options?.language || 'en';
  const rate = Math.max(0.65, Math.min(1.05, options?.rate ?? 0.88));

  // Primary: soft natural neural cloud TTS via backend (/api/tts)
  try {
    const url = `/api/tts?text=${encodeURIComponent(cleanText.slice(0, 480))}&lang=${encodeURIComponent(
      lang
    )}&rate=${rate.toFixed(2)}`;
    const audio = new Audio(url);
    // Keep English voice calm, softer, and comfortable for longer listening
    audio.volume = lang === 'en' ? 0.76 : 0.88;
    activeAudio = audio;

    let handledFallback = false;
    let startedPlaying = false;
    const triggerFallback = () => {
      if (handledFallback || startedPlaying || speakGeneration !== gen) return;
      handledFallback = true;
      window.clearTimeout(slowFallbackTimer);
      if (activeAudio === audio) {
        try {
          audio.pause();
          audio.src = '';
        } catch {
          // Ignore
        }
        activeAudio = null;
      }
      fallbackBrowserSpeak(cleanText, lang, rate, gen, options?.onEnd);
    };

    const slowFallbackTimer = window.setTimeout(triggerFallback, 5000);

    audio.onplaying = () => {
      startedPlaying = true;
      window.clearTimeout(slowFallbackTimer);
    };
    audio.onended = () => {
      window.clearTimeout(slowFallbackTimer);
      if (activeAudio === audio) activeAudio = null;
      if (speakGeneration === gen) options?.onEnd?.();
    };
    audio.onerror = triggerFallback;
    audio.play().catch(triggerFallback);
  } catch {
    fallbackBrowserSpeak(cleanText, lang, rate, gen, options?.onEnd);
  }
}

/**
 * Plays a real sound effect / animal audio file immediately (never replaced by TTS).
 * Returns status so the UI can report missing or failed audio clearly.
 */
export function playAudioClip(
  src: string,
  options?: { enabled?: boolean; volume?: number; onEnded?: () => void }
): Promise<{ ok: boolean; error?: string }> {
  if (options?.enabled === false) {
    return Promise.resolve({ ok: false, error: 'muted' });
  }
  if (typeof window === 'undefined' || !src) {
    return Promise.resolve({ ok: false, error: 'missing' });
  }

  stopSpeaking();

  return new Promise((resolve) => {
    try {
      const audio = new Audio(src);
      audio.preload = 'auto';
      audio.volume = Math.max(0.1, Math.min(1.0, options?.volume ?? 0.88));
      activeEffectAudio = audio;

      let settled = false;
      const finish = (ok: boolean, error?: string) => {
        if (settled) return;
        settled = true;
        resolve({ ok, error });
      };

      audio.onplaying = () => finish(true);
      audio.onended = () => {
        if (activeEffectAudio === audio) activeEffectAudio = null;
        options?.onEnded?.();
        finish(true);
      };
      audio.onerror = () => {
        if (activeEffectAudio === audio) activeEffectAudio = null;
        finish(false, 'load_failed');
      };

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => finish(true))
          .catch((err) => {
            if (activeEffectAudio === audio) activeEffectAudio = null;
            finish(false, err instanceof Error ? err.message : 'play_failed');
          });
      }
    } catch (err) {
      resolve({ ok: false, error: err instanceof Error ? err.message : 'play_error' });
    }
  });
}

export function playGentleChime(kind: 'success' | 'tap' | 'tryAgain', enabled = true): void {
  if (!enabled || typeof window === 'undefined') return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes =
      kind === 'success'
        ? [523.25, 659.25, 783.99] // Warm C-E-G chord
        : kind === 'tryAgain'
          ? [392.0, 440.0] // Gentle G-A nudge
          : [523.25];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.11);
      gain.gain.setValueAtTime(0.001, now + idx * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.055, now + idx * 0.11 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.11 + 0.36);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.11);
      osc.stop(now + idx * 0.11 + 0.39);
    });

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 900);
  } catch {
    // Ignore
  }
}
