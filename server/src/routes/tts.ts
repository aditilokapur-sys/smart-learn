import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Router } from 'express';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function findCacheDir(): string {
  let current = __dirname;
  for (let i = 0; i < 8; i++) {
    if (fs.existsSync(path.join(current, 'shared', 'types.ts'))) {
      const dir = path.join(current, 'data', 'tts_cache');
      fs.mkdirSync(dir, { recursive: true });
      return dir;
    }
    const parent = path.dirname(current);
    if (parent === current) break;
    current = parent;
  }
  const fallback = path.join(process.cwd(), 'data', 'tts_cache');
  fs.mkdirSync(fallback, { recursive: true });
  return fallback;
}

const TTS_CACHE_DIR = findCacheDir();

// Sweet, warm, honey-like adult female neural voices (gentle volume, natural pitch, never childlike or heavy)
const VOICE_MAP: Record<
  string,
  { edgeVoice: string; gttsLang: string; pitch: string; volume: string; rateScale: number; label: string }
> = {
  en: {
    edgeVoice: 'en-US-AvaNeural',
    gttsLang: 'en-IN',
    pitch: '+1%',
    volume: '-10%',
    rateScale: 0.9,
    label: 'Warm Sweet Female (Ava Neural)',
  },
  hi: {
    edgeVoice: 'hi-IN-SwaraNeural',
    gttsLang: 'hi',
    pitch: '+2%',
    volume: '-10%',
    rateScale: 0.91,
    label: 'Indian Hindi Sweet Female (Swara Neural)',
  },
  kn: {
    edgeVoice: 'kn-IN-SapnaNeural',
    gttsLang: 'kn',
    pitch: '+2%',
    volume: '-10%',
    rateScale: 0.91,
    label: 'Indian Kannada Sweet Female (Sapna Neural)',
  },
  es: {
    edgeVoice: 'es-ES-ElviraNeural',
    gttsLang: 'es',
    pitch: '+1%',
    volume: '-10%',
    rateScale: 0.92,
    label: 'Spanish Sweet Female (Elvira Neural)',
  },
  fr: {
    edgeVoice: 'fr-FR-YvetteNeural',
    gttsLang: 'fr',
    pitch: '+1%',
    volume: '-10%',
    rateScale: 0.92,
    label: 'French Sweet Female (Yvette Neural)',
  },
};

async function synthesizeWithEdgeNeural(
  text: string,
  voiceCfg: { edgeVoice: string; pitch: string; volume: string; rateScale: number },
  rate: number
): Promise<Buffer> {
  const tts = new MsEdgeTTS({ connectionTimeoutMs: 4500, synthesisTimeoutMs: 6000 });
  try {
    await tts.setMetadata(voiceCfg.edgeVoice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    const clampedRate = Math.max(0.65, Math.min(1.1, rate * voiceCfg.rateScale));
    // Soft, warm, gentle female tone suitable for children
    const { audioStream } = tts.toStream(text, {
      rate: clampedRate,
      pitch: voiceCfg.pitch,
      volume: voiceCfg.volume,
    });

    const chunks: Buffer[] = [];
    await new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('Edge TTS timeout')), 6500);
      audioStream.on('data', (chunk: Buffer) => chunks.push(chunk));
      audioStream.on('end', () => {
        clearTimeout(timeout);
        resolve();
      });
      audioStream.on('error', (err: Error) => {
        clearTimeout(timeout);
        reject(err);
      });
    });

    const buffer = Buffer.concat(chunks);
    if (buffer.length < 100) {
      throw new Error('Empty Edge TTS audio buffer');
    }
    return buffer;
  } finally {
    try {
      tts.close();
    } catch {
      // Ignore close errors
    }
  }
}

async function synthesizeWithGoogleTts(text: string, lang: string): Promise<Buffer> {
  const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(
    lang
  )}&q=${encodeURIComponent(text.slice(0, 200))}`;
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0',
    },
    signal: AbortSignal.timeout(4500),
  });
  if (!res.ok) {
    throw new Error(`Google TTS status ${res.status}`);
  }
  const arr = await res.arrayBuffer();
  const buf = Buffer.from(arr);
  if (buf.length < 100) {
    throw new Error('Empty Google TTS buffer');
  }
  return buf;
}

export const ttsRouter = Router();

ttsRouter.get('/voices', (_req, res) => {
  res.json({
    voices: Object.entries(VOICE_MAP).map(([lang, cfg]) => ({
      lang,
      edgeVoice: cfg.edgeVoice,
      fallbackLang: cfg.gttsLang,
      label: cfg.label,
    })),
  });
});

ttsRouter.get('/', async (req, res) => {
  const rawText = String(req.query.text || '').trim();
  const lang = String(req.query.lang || 'en').toLowerCase();
  const rawRate = Number(req.query.rate || 0.9);
  const rate = Number.isFinite(rawRate) ? Math.max(0.65, Math.min(1.15, rawRate)) : 0.9;

  if (!rawText) {
    res.status(400).json({ error: 'Text query is required.' });
    return;
  }

  const text = rawText.slice(0, 500);
  const voiceCfg = VOICE_MAP[lang] || VOICE_MAP.en;
  const cacheKey = crypto
    .createHash('sha256')
    .update(`v6-sweet-honey-female|${voiceCfg.edgeVoice}|${voiceCfg.pitch}|${voiceCfg.volume}|${rate.toFixed(2)}|${text}`)
    .digest('hex');
  const cacheFile = path.join(TTS_CACHE_DIR, `${cacheKey}.mp3`);

  try {
    if (fs.existsSync(cacheFile)) {
      const cached = fs.readFileSync(cacheFile);
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(cached);
      return;
    }

    let audioBuffer: Buffer | null = null;
    try {
      audioBuffer = await synthesizeWithEdgeNeural(text, voiceCfg, rate);
    } catch {
      try {
        audioBuffer = await synthesizeWithGoogleTts(text, voiceCfg.gttsLang);
      } catch {
        audioBuffer = null;
      }
    }

    if (!audioBuffer) {
      res.status(503).json({ error: 'Cloud TTS unavailable; use browser fallback.' });
      return;
    }

    try {
      fs.writeFileSync(cacheFile, audioBuffer);
    } catch {
      // Non-fatal cache write error
    }

    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.send(audioBuffer);
  } catch (err) {
    console.error('TTS error:', err);
    res.status(503).json({ error: 'TTS failed' });
  }
});
