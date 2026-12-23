import { LanguageCode } from '../../../shared/types';
import { LANGUAGE_LABELS } from '../i18n/translations';

export interface AudioStatus {
  loading: boolean;
  playing: boolean;
  error: string | null;
}

let activeAudio: HTMLAudioElement | null = null;
let activeEffectAudio: HTMLAudioElement | null = null;
let activeFetchController: AbortController | null = null;
let speakGeneration = 0;

// In-memory LRU cache of synthesized MP3 object URLs so Replay & repeated phrases start in <5ms
const MAX_AUDIO_CACHE = 80;
const audioBlobUrlCache = new Map<string, string>();
const inflightFetches = new Map<string, Promise<string | null>>();

let currentStatus: AudioStatus = { loading: false, playing: false, error: null };
const statusListeners = new Set<(status: AudioStatus) => void>();

function notifyStatus(patch: Partial<AudioStatus>): void {
  currentStatus = { ...currentStatus, ...patch };
  statusListeners.forEach((cb) => cb(currentStatus));
}

export function subscribeAudioStatus(cb: (status: AudioStatus) => void): () => void {
  statusListeners.add(cb);
  cb(currentStatus);
  return () => {
    statusListeners.delete(cb);
  };
}

// Warm browser speechSynthesis voice list once at startup
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.getVoices();
}

export function stopSpeaking(): void {
  speakGeneration += 1;
  if (activeFetchController) {
    try {
      activeFetchController.abort();
    } catch {
      // Ignore
    }
    activeFetchController = null;
  }
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // Ignore
    }
    activeAudio = null;
  }
  if (activeEffectAudio) {
    try {
      activeEffectAudio.pause();
      activeEffectAudio.currentTime = 0;
    } catch {
      // Ignore
    }
    activeEffectAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  notifyStatus({ loading: false, playing: false, error: null });
}

export function getBrowserVoiceInfo(lang: LanguageCode): {
  hasExactLanguageVoice: boolean;
  voiceName: string | null;
} {
  const voice = selectSoftFemaleVoice(lang);
  if (!voice) return { hasExactLanguageVoice: false, voiceName: null };
  const prefix =
    lang === 'hi' ? 'hi' : lang === 'kn' ? 'kn' : lang === 'es' ? 'es' : lang === 'fr' ? 'fr' : 'en';
  return {
    hasExactLanguageVoice: voice.lang.toLowerCase().startsWith(prefix),
    voiceName: voice.name,
  };
}

function selectSoftFemaleVoice(lang: LanguageCode): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const localePrefix =
    lang === 'hi' ? 'hi' : lang === 'kn' ? 'kn' : lang === 'es' ? 'es' : lang === 'fr' ? 'fr' : 'en';
  const langVoices = voices.filter((v) => v.lang.toLowerCase().startsWith(localePrefix));

  // For Kannada/Hindi offline fallback: do NOT fall back to an English voice that mispronounces Kannada/Hindi
  if (langVoices.length === 0 && (lang === 'kn' || lang === 'hi')) {
    return null;
  }

  const pool = langVoices.length > 0 ? langVoices : voices;

  // Prefer warm, honey-sweet adult female voices first (never heavy or childlike)
  const preferredFemaleHints = [
    'ava',
    'jenny',
    'sapna',
    'swara',
    'neerja',
    'heera',
    'kalpana',
    'raveena',
    'aditi',
    'en-in',
    'hi-in',
    'kn-in',
    'google ಕನ್ನಡ',
    'google हिन्दी',
    'emma',
    'aria',
    'elvira',
    'yvette',
    'denise',
    'samantha',
    'google us english',
    'google uk english female',
    'natural',
    'online',
    'female',
    'zira',
  ];

  let bestVoice: SpeechSynthesisVoice | null = null;
  let bestScore = -1;

  for (const v of pool) {
    const name = v.name.toLowerCase();
    const vLang = v.lang.toLowerCase();
    let score = vLang.startsWith(localePrefix) ? 20 : 0;
    if (lang === 'en' && vLang.includes('en-in')) score += 35;
    if (name.includes('male') && !name.includes('female')) score -= 30;
    for (let i = 0; i < preferredFemaleHints.length; i++) {
      if (name.includes(preferredFemaleHints[i]) || vLang.includes(preferredFemaleHints[i])) {
        score += 36 - i;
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
    notifyStatus({ loading: false, playing: false });
    onEnd?.();
    return;
  }

  const voice = selectSoftFemaleVoice(lang);
  // If no Kannada or Hindi local OS voice exists when offline, fail gracefully instead of speaking with a wrong-language accent
  if (!voice && (lang === 'kn' || lang === 'hi')) {
    notifyStatus({ loading: false, playing: false, error: 'offline_voice_unavailable' });
    onEnd?.();
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = LANGUAGE_LABELS[lang]?.speechLocale || 'en-IN';
    if (voice) utterance.voice = voice;
    // Warm, honey-sweet adult female voice (gentle & clearly audible, never childlike or heavy)
    const gentleRate = lang === 'en' ? rate * 0.92 : rate * 0.94;
    utterance.rate = Math.max(0.68, Math.min(1.0, gentleRate));
    utterance.pitch = 1.03;
    utterance.volume = 0.74;
    utterance.onstart = () => {
      if (speakGeneration === gen) notifyStatus({ loading: false, playing: true, error: null });
    };
    utterance.onend = () => {
      if (speakGeneration === gen) {
        notifyStatus({ loading: false, playing: false });
        onEnd?.();
      }
    };
    utterance.onerror = () => {
      if (speakGeneration === gen) {
        notifyStatus({ loading: false, playing: false });
        onEnd?.();
      }
    };
    notifyStatus({ loading: false, playing: true, error: null });
    window.speechSynthesis.speak(utterance);
  } catch {
    notifyStatus({ loading: false, playing: false });
    onEnd?.();
  }
}

function buildTtsCacheKey(text: string, lang: LanguageCode, rate: number): string {
  return `v6|${lang}|${rate.toFixed(2)}|${text.slice(0, 480)}`;
}

async function fetchOrCacheTtsUrl(
  text: string,
  lang: LanguageCode,
  rate: number,
  signal?: AbortSignal
): Promise<string | null> {
  const clean = text.trim().slice(0, 480);
  if (!clean) return null;
  const key = buildTtsCacheKey(clean, lang, rate);
  const existing = audioBlobUrlCache.get(key);
  if (existing) {
    // Refresh LRU order
    audioBlobUrlCache.delete(key);
    audioBlobUrlCache.set(key, existing);
    return existing;
  }

  const inflight = inflightFetches.get(key);
  if (inflight) return inflight;

  const url = `/api/tts?text=${encodeURIComponent(clean)}&lang=${encodeURIComponent(
    lang
  )}&rate=${rate.toFixed(2)}`;

  const promise = fetch(url, { signal })
    .then(async (res) => {
      if (!res.ok) return null;
      const blob = await res.blob();
      if (blob.size < 100) return null;
      const objUrl = URL.createObjectURL(blob);
      if (audioBlobUrlCache.size >= MAX_AUDIO_CACHE) {
        const oldestKey = audioBlobUrlCache.keys().next().value;
        if (oldestKey) {
          const oldUrl = audioBlobUrlCache.get(oldestKey);
          audioBlobUrlCache.delete(oldestKey);
          if (oldUrl) URL.revokeObjectURL(oldUrl);
        }
      }
      audioBlobUrlCache.set(key, objUrl);
      return objUrl;
    })
    .catch(() => null)
    .finally(() => {
      inflightFetches.delete(key);
    });

  inflightFetches.set(key, promise);
  return promise;
}

/**
 * Preload upcoming lesson / quiz phrases silently into memory so playback begins immediately.
 */
export function preloadSpeech(
  texts: string[],
  options?: { enabled?: boolean; rate?: number; language?: LanguageCode }
): void {
  if (options?.enabled === false || typeof window === 'undefined') return;
  const lang = options?.language || 'en';
  const rate = Math.max(0.65, Math.min(1.05, options?.rate ?? 0.85));

  const unique = Array.from(new Set(texts.map((t) => t.trim()).filter(Boolean))).slice(0, 6);
  unique.forEach((txt, idx) => {
    window.setTimeout(() => {
      fetchOrCacheTtsUrl(txt, lang, rate).catch(() => {});
    }, idx * 140);
  });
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
  const rate = Math.max(0.65, Math.min(1.05, options?.rate ?? 0.85));
  const key = buildTtsCacheKey(cleanText, lang, rate);
  const cachedObjUrl = audioBlobUrlCache.get(key);

  const playFromUrl = (blobUrl: string) => {
    if (speakGeneration !== gen) return;
    const audio = new Audio(blobUrl);
    // Warm, honey-sweet, gentle audible volume
    audio.volume = 0.74;
    activeAudio = audio;

    audio.onplaying = () => {
      if (speakGeneration === gen) notifyStatus({ loading: false, playing: true, error: null });
    };
    audio.onended = () => {
      if (activeAudio === audio) activeAudio = null;
      if (speakGeneration === gen) {
        notifyStatus({ loading: false, playing: false });
        options?.onEnd?.();
      }
    };
    audio.onerror = () => {
      if (activeAudio === audio) activeAudio = null;
      if (speakGeneration === gen) {
        fallbackBrowserSpeak(cleanText, lang, rate, gen, options?.onEnd);
      }
    };
    audio.play().catch(() => {
      if (activeAudio === audio) activeAudio = null;
      if (speakGeneration === gen) {
        fallbackBrowserSpeak(cleanText, lang, rate, gen, options?.onEnd);
      }
    });
  };

  // Instant playback when already cached in memory
  if (cachedObjUrl) {
    playFromUrl(cachedObjUrl);
    return;
  }

  // Otherwise show gentle loading state if network takes >120ms, fetch with timeout & abort safety
  const controller = new AbortController();
  activeFetchController = controller;
  const loadingIndicatorTimer = window.setTimeout(() => {
    if (speakGeneration === gen) {
      notifyStatus({ loading: true, playing: false, error: null });
    }
  }, 120);

  const timeoutId = window.setTimeout(() => {
    controller.abort();
  }, 2800);

  fetchOrCacheTtsUrl(cleanText, lang, rate, controller.signal)
    .then((objUrl) => {
      window.clearTimeout(loadingIndicatorTimer);
      window.clearTimeout(timeoutId);
      if (activeFetchController === controller) activeFetchController = null;
      if (speakGeneration !== gen) return;

      if (objUrl) {
        playFromUrl(objUrl);
      } else {
        fallbackBrowserSpeak(cleanText, lang, rate, gen, options?.onEnd);
      }
    })
    .catch(() => {
      window.clearTimeout(loadingIndicatorTimer);
      window.clearTimeout(timeoutId);
      if (activeFetchController === controller) activeFetchController = null;
      if (speakGeneration === gen) {
        fallbackBrowserSpeak(cleanText, lang, rate, gen, options?.onEnd);
      }
    });
}

/**
 * Plays a real sound effect / animal audio file immediately (never replaced by TTS).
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
      audio.volume = Math.max(0.1, Math.min(1.0, options?.volume ?? 0.85));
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
        ? [523.25, 659.25, 783.99] // Sweet C5-E5-G5 bell chord
        : kind === 'tryAgain'
          ? [392.0, 440.0] // Gentle G4-A4 nudge
          : [523.25];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.11);
      gain.gain.setValueAtTime(0.001, now + idx * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.04, now + idx * 0.11 + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.11 + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.11);
      osc.stop(now + idx * 0.11 + 0.37);
    });

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 900);
  } catch {
    // Ignore
  }
}

/**
 * Cheerful, gentle, non-startling celebration music for rewards & milestones.
 * Does NOT interrupt ongoing TTS speech.
 */
export function playCelebrationMusic(enabled = true): void {
  if (!enabled || typeof window === 'undefined') return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    // Cute, sweet, soft music-box melody: C5 - E5 - G5 - A5 - C6 (gentle sine waves)
    const melody = [
      { freq: 523.25, start: 0.0, dur: 0.24 },
      { freq: 659.25, start: 0.16, dur: 0.24 },
      { freq: 783.99, start: 0.32, dur: 0.26 },
      { freq: 880.0, start: 0.48, dur: 0.26 },
      { freq: 1046.5, start: 0.66, dur: 0.5 },
    ];

    melody.forEach((n) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(n.freq, now + n.start);
      gain.gain.setValueAtTime(0.001, now + n.start);
      gain.gain.exponentialRampToValueAtTime(0.042, now + n.start + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.start + n.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + n.start);
      osc.stop(now + n.start + n.dur + 0.04);
    });

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1600);
  } catch {
    // Ignore
  }
}

/**
 * Soft, friendly clap sound burst when the child taps to applaud themselves.
 */
export function playGentleClap(enabled = true): void {
  if (!enabled || typeof window === 'undefined') return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [0, 0.16, 0.32].forEach((offset) => {
      const bufferSize = Math.floor(ctx.sampleRate * 0.08);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.32));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 650;
      filter.Q.value = 0.9;

      const gain = ctx.createGain();
      gain.gain.value = 0.06;

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now + offset);
    });

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 800);
  } catch {
    // Ignore
  }
}
