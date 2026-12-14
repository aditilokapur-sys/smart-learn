import { LanguageCode } from '../../../shared/types';
import { LANGUAGE_LABELS } from '../i18n/translations';

let activeAudio: HTMLAudioElement | null = null;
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
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

function selectSoftFemaleVoice(lang: LanguageCode): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const localePrefix = lang === 'hi' ? 'hi' : lang === 'es' ? 'es' : lang === 'fr' ? 'fr' : 'en';
  const langVoices = voices.filter((v) => v.lang.toLowerCase().startsWith(localePrefix));
  const pool = langVoices.length > 0 ? langVoices : voices;

  const preferredFemaleHints = [
    'swara',
    'neerja',
    'heera',
    'kalpana',
    'jenny',
    'ava',
    'aria',
    'zira',
    'samantha',
    'victoria',
    'karen',
    'elvira',
    'denise',
    'google हिन्दी',
    'google us english',
    'natural',
    'female',
  ];

  let bestVoice: SpeechSynthesisVoice | null = null;
  let bestScore = -1;

  for (const v of pool) {
    const name = v.name.toLowerCase();
    let score = v.lang.toLowerCase().startsWith(localePrefix) ? 10 : 0;
    if (name.includes('male') && !name.includes('female')) score -= 20;
    for (let i = 0; i < preferredFemaleHints.length; i++) {
      if (name.includes(preferredFemaleHints[i])) {
        score += 30 - i;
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
    // Soft, gentle, calm female pacing & pitch
    utterance.rate = Math.max(0.65, Math.min(1.05, rate));
    utterance.pitch = 1.1;
    utterance.volume = 0.92;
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
  const rate = Math.max(0.65, Math.min(1.1, options?.rate ?? 0.9));

  // Primary: natural female neural cloud TTS via backend (/api/tts)
  try {
    const url = `/api/tts?text=${encodeURIComponent(cleanText.slice(0, 480))}&lang=${encodeURIComponent(
      lang
    )}&rate=${rate.toFixed(2)}`;
    const audio = new Audio(url);
    audio.volume = 0.95;
    activeAudio = audio;

    let handledFallback = false;
    const triggerFallback = () => {
      if (handledFallback || speakGeneration !== gen) return;
      handledFallback = true;
      activeAudio = null;
      fallbackBrowserSpeak(cleanText, lang, rate, gen, options?.onEnd);
    };

    audio.onended = () => {
      if (activeAudio === audio) activeAudio = null;
      if (speakGeneration === gen) options?.onEnd?.();
    };
    audio.onerror = triggerFallback;
    audio.play().catch(triggerFallback);
  } catch {
    fallbackBrowserSpeak(cleanText, lang, rate, gen, options?.onEnd);
  }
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
      gain.gain.exponentialRampToValueAtTime(0.065, now + idx * 0.11 + 0.04);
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
