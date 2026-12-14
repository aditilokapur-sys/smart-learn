import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, CloudRain, Heart, Music, Sparkles, Volume2, VolumeX, Waves, Wind } from 'lucide-react';
import { useAccessibility } from '../../context/AccessibilityContext';
import { useAuth } from '../../context/AuthContext';
import { t } from '../../i18n/translations';
import { Mascot } from '../common/Mascot';

type TherapyTab = 'breathing' | 'soundscapes' | 'sensory' | 'emotions';

interface CalmingTherapyHubProps {
  onBack: () => void;
}

export const CalmingTherapyHub: React.FC<CalmingTherapyHubProps> = ({ onBack }) => {
  const { activeChild } = useAuth();
  const { settings, stopAudio } = useAccessibility();
  const [tab, setTab] = useState<TherapyTab>('breathing');
  const isHi = settings.language === 'hi';

  useEffect(() => {
    return () => stopAudio();
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            stopAudio();
            onBack();
          }}
          className="calm-button bg-white border border-amber-100 text-slate-700"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>{t(settings.language, 'backToDashboard')}</span>
        </button>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'breathing' as const, label: isHi ? 'साँस अभ्यास' : 'Guided Breathing', icon: Wind },
            { id: 'soundscapes' as const, label: isHi ? 'शांत ध्वनियाँ' : 'Nature Soundscapes', icon: Music },
            { id: 'sensory' as const, label: isHi ? 'बुलबुले और लहरें' : 'Sensory Bubbles', icon: Sparkles },
            { id: 'emotions' as const, label: isHi ? 'भावना जाँच' : 'Emotion Check-In', icon: Heart },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                stopAudio();
                setTab(item.id);
              }}
              className={`px-4 py-2.5 rounded-2xl font-extrabold text-sm flex items-center gap-1.5 transition ${
                tab === item.id
                  ? 'bg-pastel-mint text-emerald-950 border-2 border-emerald-300 shadow-sm'
                  : 'bg-white text-slate-600 border border-amber-100'
              }`}
            >
              <item.icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {tab === 'breathing' && <GuidedBreathingSession isHi={isHi} />}
      {tab === 'soundscapes' && <SoundscapesSession isHi={isHi} />}
      {tab === 'sensory' && <SensoryBubbleGarden isHi={isHi} />}
      {tab === 'emotions' && (
        <EmotionCheckInSession
          isHi={isHi}
          mascotId={activeChild?.mascot || 'pip'}
          onTryBreathing={() => setTab('breathing')}
        />
      )}
    </div>
  );
};

const GuidedBreathingSession: React.FC<{ isHi: boolean }> = ({ isHi }) => {
  const { settings, speak, stopAudio } = useAccessibility();
  const [active, setActive] = useState(false);
  const [phase, setPhase] = useState<'inhale' | 'exhale'>('inhale');

  useEffect(() => {
    if (!active) return;

    const inhaleText = isHi ? 'साँस अंदर लें...' : 'Inhale...';
    const exhaleText = isHi ? 'साँस बाहर छोड़ें...' : 'Exhale...';

    speak(phase === 'inhale' ? inhaleText : exhaleText);

    const timer = setTimeout(() => {
      setPhase((p) => (p === 'inhale' ? 'exhale' : 'inhale'));
    }, 4200);

    return () => clearTimeout(timer);
  }, [active, phase, isHi]);

  useEffect(() => {
    return () => stopAudio();
  }, []);

  return (
    <div className="calm-card p-8 bg-gradient-to-br from-pastel-mint/70 via-white to-pastel-blue/50 text-center space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800">
          {isHi ? 'शांत साँस अभ्यास (Guided Breathing)' : 'Guided Breathing Buddy'}
        </h1>
        <p className="text-slate-600 font-semibold mt-1">
          {isHi
            ? 'मधुर आवाज़ के साथ धीरे-धीरे साँस अंदर लें और बाहर छोड़ें।'
            : 'Follow the gentle voice and glowing circle: breathe in slowly, and breathe out softly.'}
        </p>
      </div>

      <div className="flex justify-center py-6">
        <motion.div
          animate={
            settings.reducedMotion || !active
              ? { scale: 1 }
              : { scale: phase === 'inhale' ? 1.38 : 0.92 }
          }
          transition={{ duration: 4, ease: 'easeInOut' }}
          className={`w-44 h-44 rounded-full border-4 flex flex-col items-center justify-center shadow-calm ${
            phase === 'inhale'
              ? 'bg-pastel-mint border-emerald-300 text-emerald-950'
              : 'bg-pastel-blue border-sky-300 text-sky-950'
          }`}
        >
          <span className="text-2xl font-extrabold">
            {!active
              ? isHi
                ? 'शुरू करें'
                : 'Ready'
              : phase === 'inhale'
                ? t(settings.language, 'inhale')
                : t(settings.language, 'exhale')}
          </span>
          <span className="text-xs font-bold opacity-75 mt-1">
            {active ? (phase === 'inhale' ? '4s' : '4s') : ''}
          </span>
        </motion.div>
      </div>

      <button
        type="button"
        onClick={() => {
          if (active) {
            stopAudio();
            setActive(false);
          } else {
            setPhase('inhale');
            setActive(true);
          }
        }}
        className={`calm-button mx-auto px-8 text-lg ${
          active ? 'bg-pastel-peach text-orange-950' : 'bg-emerald-500 hover:bg-emerald-600 text-white'
        }`}
      >
        {active ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        <span>
          {active
            ? isHi
              ? 'रोकें'
              : 'Pause Breathing'
            : isHi
              ? 'गाइडेड साँस शुरू करें'
              : 'Start Guided Breathing'}
        </span>
      </button>
    </div>
  );
};

const SoundscapesSession: React.FC<{ isHi: boolean }> = ({ isHi }) => {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);

  const stopSoundscape = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (ctxRef.current) {
      ctxRef.current.close().catch(() => {});
      ctxRef.current = null;
    }
    setPlayingId(null);
  };

  useEffect(() => () => stopSoundscape(), []);

  const toggleSound = (id: 'rain' | 'ocean' | 'chimes') => {
    if (playingId === id) {
      stopSoundscape();
      return;
    }
    stopSoundscape();
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    ctxRef.current = ctx;
    setPlayingId(id);

    if (id === 'rain' || id === 'ocean') {
      // Soft filtered brown/pink noise for gentle rain or waves
      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= id === 'ocean' ? 1.8 : 1.1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = id === 'rain' ? 900 : 420;

      const gain = ctx.createGain();
      gain.gain.value = 0.08;

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start();
    } else {
      // Soft pentatonic wind chimes
      const notes = [523.25, 587.33, 659.25, 783.99, 880.0];
      const playNote = () => {
        if (!ctxRef.current) return;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = notes[Math.floor(Math.random() * notes.length)];
        const now = ctx.currentTime;
        g.gain.setValueAtTime(0.001, now);
        g.gain.exponentialRampToValueAtTime(0.045, now + 0.08);
        g.gain.exponentialRampToValueAtTime(0.001, now + 1.8);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 1.9);
      };
      playNote();
      timerRef.current = window.setInterval(playNote, 1700);
    }
  };

  return (
    <div className="calm-card p-7 bg-white space-y-5">
      <h2 className="text-2xl font-extrabold text-slate-800 text-center">
        {isHi ? 'प्रकृति की सुखद ध्वनियाँ' : 'Soothing Nature Soundscapes'}
      </h2>
      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { id: 'rain' as const, label: isHi ? 'हल्की बारिश' : 'Soft Raindrops', icon: CloudRain, bg: 'bg-pastel-blue/70' },
          { id: 'ocean' as const, label: isHi ? 'समुद्र की लहरें' : 'Calm Ocean Waves', icon: Waves, bg: 'bg-pastel-mint/70' },
          { id: 'chimes' as const, label: isHi ? 'मधुर पवन घंटी' : 'Gentle Wind Chimes', icon: Music, bg: 'bg-pastel-lavender/70' },
        ].map((s) => {
          const active = playingId === s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => toggleSound(s.id)}
              className={`p-6 rounded-3xl border-2 flex flex-col items-center gap-3 transition ${s.bg} ${
                active ? 'border-indigo-400 ring-4 ring-indigo-100' : 'border-white'
              }`}
            >
              <s.icon className="w-10 h-10 text-slate-700" />
              <span className="font-extrabold text-lg text-slate-800">{s.label}</span>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-white/90 text-slate-700">
                {active ? (isHi ? 'चल रहा है (रोकने के लिए दबाएं)' : 'Playing · Tap to Stop') : isHi ? 'चलाएं' : 'Tap to Listen'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

const SensoryBubbleGarden: React.FC<{ isHi: boolean }> = ({ isHi }) => {
  const { chime } = useAccessibility();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bubblesRef = useRef<Array<{ x: number; y: number; r: number; alpha: number; color: string }>>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      bubblesRef.current = bubblesRef.current.filter((b) => b.alpha > 0.02);
      for (const b of bubblesRef.current) {
        b.r += 0.7;
        b.y -= 0.4;
        b.alpha *= 0.985;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = b.color.replace('ALPHA', b.alpha.toFixed(3));
        ctx.fill();
      }
      rafId = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(rafId);
  }, []);

  const spawnBubble = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * e.currentTarget.width;
    const y = ((e.clientY - rect.top) / rect.height) * e.currentTarget.height;
    const colors = [
      'rgba(249, 168, 212, ALPHA)',
      'rgba(167, 243, 208, ALPHA)',
      'rgba(147, 197, 253, ALPHA)',
      'rgba(216, 180, 254, ALPHA)',
    ];
    bubblesRef.current.push({
      x,
      y,
      r: 14,
      alpha: 0.75,
      color: colors[Math.floor(Math.random() * colors.length)],
    });
    chime('tap');
  };

  return (
    <div className="calm-card p-6 bg-white space-y-4 text-center">
      <h2 className="text-2xl font-extrabold text-slate-800">
        {isHi ? 'संवेदी बुलबुला बगीचा' : 'Sensory Bubble & Ripple Garden'}
      </h2>
      <p className="text-sm font-semibold text-slate-600">
        {isHi ? 'नरम पेस्टल बुलबुले बनाने के लिए स्क्रीन पर कहीं भी टैप करें।' : 'Tap anywhere gently to create slow pastel ripples and soft musical chimes.'}
      </p>
      <canvas
        ref={canvasRef}
        width={720}
        height={300}
        onClick={spawnBubble}
        className="w-full h-64 rounded-3xl bg-gradient-to-br from-pastel-cream via-pastel-blue/35 to-pastel-lavender/40 border-2 border-amber-100 cursor-pointer"
      />
    </div>
  );
};

const EmotionCheckInSession: React.FC<{
  isHi: boolean;
  mascotId: 'pip' | 'coco' | 'bubu' | 'sunny';
  onTryBreathing: () => void;
}> = ({ isHi, mascotId, onTryBreathing }) => {
  const { speak } = useAccessibility();
  const [reply, setReply] = useState('');

  const emotions = [
    {
      emoji: '😊',
      label: isHi ? 'खुश' : 'Happy',
      msgEn: 'I am so glad you feel happy today! Let us enjoy learning calmly.',
      msgHi: 'यह सुनकर बहुत अच्छा लगा कि आप खुश हैं! आइए प्यार से सीखते हैं।',
    },
    {
      emoji: '😌',
      label: isHi ? 'शांत' : 'Calm',
      msgEn: 'Feeling calm and peaceful is wonderful. Take your time!',
      msgHi: 'शांत महसूस करना बहुत सुंदर है। आराम से आगे बढ़ें!',
    },
    {
      emoji: '😴',
      label: isHi ? 'थका हुआ' : 'Sleepy / Tired',
      msgEn: 'It is okay to feel tired. Drink some water or listen to soft rain.',
      msgHi: 'थका हुआ महसूस करना बिल्कुल सामान्य है। थोड़ा पानी पिएं या आराम करें।',
    },
    {
      emoji: '😟',
      label: isHi ? 'चिंतित' : 'Worried',
      msgEn: 'You are safe here. Let us take three slow breaths together.',
      msgHi: 'आप यहाँ सुरक्षित हैं। आइए साथ में तीन धीमी साँसें लें।',
    },
  ];

  return (
    <div className="calm-card p-7 bg-white space-y-5 text-center">
      <h2 className="text-2xl font-extrabold text-slate-800">
        {isHi ? 'आज आप कैसा महसूस कर रहे हैं?' : 'How Are You Feeling Today?'}
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {emotions.map((em) => (
          <button
            key={em.label}
            type="button"
            onClick={() => {
              const txt = isHi ? em.msgHi : em.msgEn;
              setReply(txt);
              speak(txt);
            }}
            className="calm-button bg-pastel-cream hover:bg-pastel-peach/60 border-2 border-amber-100 p-5 flex-col"
          >
            <span className="text-4xl">{em.emoji}</span>
            <span className="font-extrabold text-slate-800 mt-1">{em.label}</span>
          </button>
        ))}
      </div>

      {reply && (
        <div className="space-y-3 pt-2 flex flex-col items-center">
          <Mascot mascotId={mascotId} message={reply} size="sm" />
          <button
            type="button"
            onClick={onTryBreathing}
            className="calm-button bg-pastel-mint text-emerald-950 text-sm"
          >
            {isHi ? 'साँस अभ्यास खोलें →' : 'Try Guided Breathing →'}
          </button>
        </div>
      )}
    </div>
  );
};
