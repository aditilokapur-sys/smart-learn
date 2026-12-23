import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  CloudRain,
  Droplets,
  Heart,
  Music,
  Sparkles,
  Trees,
  Volume2,
  VolumeX,
  Waves,
  Wind,
} from 'lucide-react';
import { LanguageCode } from '../../../../shared/types';
import { useAccessibility } from '../../context/AccessibilityContext';
import { useAuth } from '../../context/AuthContext';
import { t } from '../../i18n/translations';
import { Mascot } from '../common/Mascot';

type TherapyTab = 'breathing' | 'soundscapes' | 'sensory' | 'emotions';
type SoundscapeId = 'rain' | 'river' | 'forest' | 'wind' | 'ocean' | 'chimes';

const THERAPY_TEXT: Record<
  LanguageCode,
  {
    tabBreathing: string;
    tabSounds: string;
    tabSensory: string;
    tabEmotions: string;
    breathingTitle: string;
    breathingSub: string;
    ready: string;
    pauseBreathing: string;
    startBreathing: string;
    soundTitle: string;
    soundSub: string;
    volumeLabel: string;
    mutedWarning: string;
    soundError: string;
    playingTapStop: string;
    tapListen: string;
    rain: string;
    river: string;
    forest: string;
    wind: string;
    ocean: string;
    chimes: string;
    bubbleTitle: string;
    bubbleSub: string;
    feelingTitle: string;
    tryBreathingBtn: string;
    emotions: Array<{ emoji: string; label: string; msg: string }>;
  }
> = {
  en: {
    tabBreathing: 'Guided Breathing',
    tabSounds: 'Nature Soundscapes',
    tabSensory: 'Sensory Bubbles',
    tabEmotions: 'Emotion Check-In',
    breathingTitle: 'Guided Breathing Buddy',
    breathingSub: 'Follow the gentle voice and glowing circle: breathe in slowly, and breathe out softly.',
    ready: 'Ready',
    pauseBreathing: 'Pause Breathing',
    startBreathing: 'Start Guided Breathing',
    soundTitle: 'Soothing Nature Soundscapes',
    soundSub: 'Clear, gentle nature sounds with smooth fade-in and comfortable volume control.',
    volumeLabel: 'Sound Volume',
    mutedWarning: 'Audio is currently muted in the top bar. Turn Audio On to hear nature sounds.',
    soundError: 'Unable to play audio in this browser tab. Please tap the sound card again.',
    playingTapStop: 'Playing · Tap to Stop',
    tapListen: 'Tap to Listen',
    rain: 'Soft Raindrops',
    river: 'Flowing River Water',
    forest: 'Forest Birds Ambience',
    wind: 'Gentle Forest Wind',
    ocean: 'Calm Ocean Waves',
    chimes: 'Gentle Wind Chimes',
    bubbleTitle: 'Sensory Bubble & Ripple Garden',
    bubbleSub: 'Tap anywhere gently to create slow pastel ripples and soft musical chimes.',
    feelingTitle: 'How Are You Feeling Today?',
    tryBreathingBtn: 'Try Guided Breathing →',
    emotions: [
      { emoji: '😊', label: 'Happy', msg: 'I am so glad you feel happy today! Let us enjoy learning calmly.' },
      { emoji: '😌', label: 'Calm', msg: 'Feeling calm and peaceful is wonderful. Take your time!' },
      { emoji: '😴', label: 'Sleepy / Tired', msg: 'It is okay to feel tired. Drink some water or listen to soft rain.' },
      { emoji: '😟', label: 'Worried', msg: 'You are safe here. Let us take three slow breaths together.' },
    ],
  },
  hi: {
    tabBreathing: 'साँस अभ्यास',
    tabSounds: 'शांत ध्वनियाँ',
    tabSensory: 'बुलबुले और लहरें',
    tabEmotions: 'भावना जाँच',
    breathingTitle: 'शांत साँस अभ्यास (Guided Breathing)',
    breathingSub: 'मधुर आवाज़ के साथ धीरे-धीरे साँस अंदर लें और बाहर छोड़ें।',
    ready: 'शुरू करें',
    pauseBreathing: 'रोकें',
    startBreathing: 'गाइडेड साँस शुरू करें',
    soundTitle: 'प्रकृति की सुखद ध्वनियाँ',
    soundSub: 'बारिश, बहता पानी, जंगल के पक्षी और हवा की साफ़ व शांत ध्वनियाँ।',
    volumeLabel: 'ध्वनि वॉल्यूम',
    mutedWarning: 'ऊपर वाले बार में आवाज़ बंद (Muted) है। ध्वनि सुनने के लिए आवाज़ चालू करें।',
    soundError: 'ब्राउज़र ने ध्वनि रोक दी। कृपया कार्ड को फिर से टैप करें।',
    playingTapStop: 'चल रहा है · रोकने के लिए दबाएं',
    tapListen: 'सुनने के लिए दबाएं',
    rain: 'हल्की बारिश',
    river: 'बहती नदी का पानी',
    forest: 'जंगल के पक्षी',
    wind: 'धीमी हवा',
    ocean: 'समुद्र की लहरें',
    chimes: 'मधुर पवन घंटी',
    bubbleTitle: 'संवेदी बुलबुला बगीचा',
    bubbleSub: 'नरम पेस्टल बुलबुले बनाने के लिए स्क्रीन पर कहीं भी टैप करें।',
    feelingTitle: 'आज आप कैसा महसूस कर रहे हैं?',
    tryBreathingBtn: 'साँस अभ्यास खोलें →',
    emotions: [
      { emoji: '😊', label: 'खुश', msg: 'यह सुनकर बहुत अच्छा लगा कि आप खुश हैं! आइए प्यार से सीखते हैं।' },
      { emoji: '😌', label: 'शांत', msg: 'शांत महसूस करना बहुत सुंदर है। आराम से आगे बढ़ें!' },
      { emoji: '😴', label: 'थका हुआ', msg: 'थका हुआ महसूस करना बिल्कुल सामान्य है। थोड़ा पानी पिएं या आराम करें।' },
      { emoji: '😟', label: 'चिंतित', msg: 'आप यहाँ सुरक्षित हैं। आइए साथ में तीन धीमी साँसें लें।' },
    ],
  },
  kn: {
    tabBreathing: 'ಉಸಿರಾಟದ ಅಭ್ಯಾಸ',
    tabSounds: 'ಪ್ರಕೃತಿ ಧ್ವನಿಗಳು',
    tabSensory: 'ಬಣ್ಣದ ಗುಳ್ಳೆಗಳು',
    tabEmotions: 'ಭಾವನೆ ಪರಿಶೀಲನೆ',
    breathingTitle: 'ಶಾಂತ ಉಸಿರಾಟದ ಗೆಳೆಯ',
    breathingSub: 'ಮೃದುವಾದ ಧ್ವನಿ ಮತ್ತು ವೃತ್ತವನ್ನು ಅನುಸರಿಸಿ: ನಿಧಾನವಾಗಿ ಉಸಿರು ಒಳಗೆ ತೆಗೆದುಕೊಂಡು ನಿಧಾನವಾಗಿ ಹೊರಗೆ ಬಿಡಿ.',
    ready: 'ಸಿದ್ಧ',
    pauseBreathing: 'ನಿಲ್ಲಿಸಿ',
    startBreathing: 'ಉಸಿರಾಟ ಪ್ರಾರಂಭಿಸಿ',
    soundTitle: 'ಪ್ರಶಾಂತ ಪ್ರಕೃತಿ ಧ್ವನಿಗಳು',
    soundSub: 'ಮಳೆ, ಹರಿಯುವ ನೀರು, ಕಾಡಿನ ಪಕ್ಷಿಗಳು, ಗಾಳಿ ಮತ್ತು ಸಮುದ್ರದ ಅಲೆಗಳ ಸ್ಪಷ್ಟ ಶಾಂತ ಧ್ವನಿಗಳು.',
    volumeLabel: 'ಧ್ವನಿ ಪ್ರಮಾಣ',
    mutedWarning: 'ಮೇಲಿನ ಬಾರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಬಂದ್ ಆಗಿದೆ. ಪ್ರಕೃತಿ ಧ್ವನಿ ಕೇಳಲು ಧ್ವನಿ ಚಾಲನೆ ಮಾಡಿ.',
    soundError: 'ಧ್ವನಿ ಪ್ಲೇ ಆಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಕಾರ್ಡ್ ಅನ್ನು ಮತ್ತೆ ಒತ್ತಿ.',
    playingTapStop: 'ಚಾಲನೆಯಲ್ಲಿದೆ · ನಿಲ್ಲಿಸಲು ಒತ್ತಿ',
    tapListen: 'ಕೇಳಲು ಒತ್ತಿ',
    rain: 'ಮೃದು ಮಳೆ ಹನಿಗಳು',
    river: 'ಹರಿಯುವ ನದಿ ನೀರು',
    forest: 'ಕಾಡಿನ ಪಕ್ಷಿಗಳ ಧ್ವನಿ',
    wind: 'ತಂಪಾದ ಗಾಳಿ',
    ocean: 'ಶಾಂತ ಸಮುದ್ರ ಅಲೆಗಳು',
    chimes: 'ಮೃದು ವಿಂಡ್ ಚೈಮ್ಸ್',
    bubbleTitle: 'ಸಂವೇದಿ ಗುಳ್ಳೆಗಳ ತೋಟ',
    bubbleSub: 'ಮೃದು ಬಣ್ಣದ ಗುಳ್ಳೆಗಳು ಮತ್ತು ಸಂಗೀತ ಕೇಳಲು ಪರದೆಯ ಮೇಲೆ ಎಲ್ಲಿಯಾದರೂ ಒತ್ತಿ.',
    feelingTitle: 'ಇಂದು ನಿಮಗೆ ಹೇಗೆ ಅನಿಸುತ್ತಿದೆ?',
    tryBreathingBtn: 'ಉಸಿರಾಟದ ಅಭ್ಯಾಸ ಮಾಡಿ →',
    emotions: [
      { emoji: '😊', label: 'ಸಂತೋಷ', msg: 'ನೀವು ಇಂದು ಸಂತೋಷವಾಗಿದ್ದೀರಿ ಎಂದು ಕೇಳಿ ತುಂಬಾ ಖುಷಿಯಾಯಿತು! ಬನ್ನಿ ಕಲಿಯೋಣ.' },
      { emoji: '😌', label: 'ಶಾಂತ', msg: 'ಶಾಂತವಾಗಿರುವುದು ತುಂಬಾ ಒಳ್ಳೆಯದು. ನಿಧಾನವಾಗಿ ಮುಂದುವರಿಯಿರಿ!' },
      { emoji: '😴', label: 'ನಿದ್ರೆ / ದಣಿವು', msg: 'ದಣಿದಿರುವುದು ಸಹಜ. ಸ್ವಲ್ಪ ನೀರು ಕುಡಿಯಿರಿ ಅಥವಾ ಮಳೆಯ ಧ್ವನಿ ಕೇಳಿ.' },
      { emoji: '😟', label: 'ಚಿಂತೆ', msg: 'ನೀವು ಇಲ್ಲಿ ಸುರಕ್ಷಿತವಾಗಿದ್ದೀರಿ. ಬನ್ನಿ ಒಟ್ಟಿಗೆ ಮೂರು ನಿಧಾನ ಉಸಿರು ತೆಗೆದುಕೊಳ್ಳೋಣ.' },
    ],
  },
  es: {
    tabBreathing: 'Respiración Guiada',
    tabSounds: 'Sonidos de la Naturaleza',
    tabSensory: 'Burbujas Sensoriales',
    tabEmotions: '¿Cómo me siento?',
    breathingTitle: 'Amigo de Respiración Guiada',
    breathingSub: 'Sigue la voz suave y el círculo: inhala despacio y exhala suavemente.',
    ready: 'Listo',
    pauseBreathing: 'Pausar',
    startBreathing: 'Iniciar Respiración',
    soundTitle: 'Sonidos Suaves de la Naturaleza',
    soundSub: 'Lluvia, agua corriendo, pájaros del bosque, viento y olas del mar con control de volumen.',
    volumeLabel: 'Volumen del sonido',
    mutedWarning: 'El audio está silenciado arriba. Activa el audio para escuchar los sonidos.',
    soundError: 'No se pudo reproducir el sonido. Toca la tarjeta otra vez.',
    playingTapStop: 'Sonando · Toca para parar',
    tapListen: 'Toca para escuchar',
    rain: 'Lluvia Suave',
    river: 'Agua de Río',
    forest: 'Pájaros del Bosque',
    wind: 'Viento Suave',
    ocean: 'Olas del Mar',
    chimes: 'Campanas de Viento',
    bubbleTitle: 'Jardín de Burbujas',
    bubbleSub: 'Toca suavemente en cualquier lugar para crear burbujas y tonos musicales.',
    feelingTitle: '¿Cómo te sientes hoy?',
    tryBreathingBtn: 'Probar Respiración →',
    emotions: [
      { emoji: '😊', label: 'Feliz', msg: '¡Qué alegría que te sientas feliz hoy! Aprendamos con calma.' },
      { emoji: '😌', label: 'En calma', msg: 'Sentirse tranquilo es maravilloso. ¡Tómate tu tiempo!' },
      { emoji: '😴', label: 'Cansado', msg: 'Está bien sentirse cansado. Bebe agua o escucha lluvia suave.' },
      { emoji: '😟', label: 'Preocupado', msg: 'Estás seguro aquí. Respiremos despacio tres veces juntos.' },
    ],
  },
  fr: {
    tabBreathing: 'Respiration Guidée',
    tabSounds: 'Sons de la Nature',
    tabSensory: 'Bulles Sensorielles',
    tabEmotions: 'Mes Émotions',
    breathingTitle: 'Ami de Respiration Douce',
    breathingSub: 'Suis la voix douce et le cercle : inspire lentement et expire doucement.',
    ready: 'Prêt',
    pauseBreathing: 'Pause',
    startBreathing: 'Démarrer la Respiration',
    soundTitle: 'Sons Apaisants de la Nature',
    soundSub: 'Pluie, eau vive, oiseaux de la forêt, vent doux et vagues avec réglage du volume.',
    volumeLabel: 'Volume sonore',
    mutedWarning: "L'audio est coupé dans la barre en haut. Active l'audio pour écouter.",
    soundError: "Impossible de lire le son. Appuie à nouveau sur la carte.",
    playingTapStop: 'En cours · Toucher pour arrêter',
    tapListen: 'Toucher pour écouter',
    rain: 'Pluie Douce',
    river: 'Rivière Calme',
    forest: 'Oiseaux de Forêt',
    wind: 'Brise Légère',
    ocean: 'Vagues Paisibles',
    chimes: 'Carillons Doux',
    bubbleTitle: 'Jardin de Bulles Sensorielles',
    bubbleSub: 'Touche doucement n’importe où pour créer des bulles et de doux sons.',
    feelingTitle: 'Comment te sens-tu aujourd’hui ?',
    tryBreathingBtn: 'Essayer la Respiration →',
    emotions: [
      { emoji: '😊', label: 'Joyeux', msg: 'Je suis ravi que tu sois joyeux ! Apprenons calmement ensemble.' },
      { emoji: '😌', label: 'Calme', msg: 'Se sentir calme et paisible est merveilleux. Prends ton temps !' },
      { emoji: '😴', label: 'Fatigué', msg: "C'est normal d'être fatigué. Bois un peu d'eau ou écoute la pluie douce." },
      { emoji: '😟', label: 'Inquiet', msg: 'Tu es en sécurité ici. Prenons trois respirations lentes ensemble.' },
    ],
  },
};

interface CalmingTherapyHubProps {
  onBack: () => void;
}

export const CalmingTherapyHub: React.FC<CalmingTherapyHubProps> = ({ onBack }) => {
  const { activeChild } = useAuth();
  const { settings, stopAudio } = useAccessibility();
  const [tab, setTab] = useState<TherapyTab>('breathing');
  const copy = THERAPY_TEXT[settings.language] || THERAPY_TEXT.en;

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
            { id: 'breathing' as const, label: copy.tabBreathing, icon: Wind },
            { id: 'soundscapes' as const, label: copy.tabSounds, icon: Music },
            { id: 'sensory' as const, label: copy.tabSensory, icon: Sparkles },
            { id: 'emotions' as const, label: copy.tabEmotions, icon: Heart },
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

      {tab === 'breathing' && <GuidedBreathingSession copy={copy} />}
      {tab === 'soundscapes' && <SoundscapesSession copy={copy} />}
      {tab === 'sensory' && <SensoryBubbleGarden copy={copy} />}
      {tab === 'emotions' && (
        <EmotionCheckInSession
          copy={copy}
          mascotId={activeChild?.mascot || 'pip'}
          onTryBreathing={() => setTab('breathing')}
        />
      )}
    </div>
  );
};

const GuidedBreathingSession: React.FC<{ copy: (typeof THERAPY_TEXT)['en'] }> = ({ copy }) => {
  const { settings, speak, stopAudio } = useAccessibility();
  const [active, setActive] = useState(false);
  const [phase, setPhase] = useState<'inhale' | 'exhale'>('inhale');

  useEffect(() => {
    if (!active) return;

    const inhaleText = t(settings.language, 'inhale');
    const exhaleText = t(settings.language, 'exhale');

    speak(phase === 'inhale' ? inhaleText : exhaleText);

    const timer = setTimeout(() => {
      setPhase((p) => (p === 'inhale' ? 'exhale' : 'inhale'));
    }, 4200);

    return () => clearTimeout(timer);
  }, [active, phase, settings.language]);

  useEffect(() => {
    return () => stopAudio();
  }, []);

  return (
    <div className="calm-card p-8 bg-gradient-to-br from-pastel-mint/70 via-white to-pastel-blue/50 text-center space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800">{copy.breathingTitle}</h1>
        <p className="text-slate-600 font-semibold mt-1">{copy.breathingSub}</p>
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
              ? copy.ready
              : phase === 'inhale'
                ? t(settings.language, 'inhale')
                : t(settings.language, 'exhale')}
          </span>
          <span className="text-xs font-bold opacity-75 mt-1">{active ? '4s' : ''}</span>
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
        <span>{active ? copy.pauseBreathing : copy.startBreathing}</span>
      </button>
    </div>
  );
};

const REAL_NATURE_TRACKS: Partial<Record<SoundscapeId, string>> = {
  river: '/audio/nature/river.mp3',
  forest: '/audio/nature/forest.mp3',
  ocean: '/audio/nature/ocean.mp3',
};

const SoundscapesSession: React.FC<{ copy: (typeof THERAPY_TEXT)['en'] }> = ({ copy }) => {
  const { settings } = useAccessibility();
  const [playingId, setPlayingId] = useState<SoundscapeId | null>(null);
  const [volume, setVolume] = useState<number>(0.75); // Audible, balanced default for laptop & mobile
  const [errorMsg, setErrorMsg] = useState<string>('');

  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const timerRef = useRef<number | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const fadeIntervalRef = useRef<number | null>(null);

  const stopSoundscape = () => {
    if (fadeIntervalRef.current) {
      window.clearInterval(fadeIntervalRef.current);
      fadeIntervalRef.current = null;
    }
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (audioElRef.current) {
      try {
        audioElRef.current.pause();
        audioElRef.current.src = '';
      } catch {
        // Ignore
      }
      audioElRef.current = null;
    }
    if (masterGainRef.current && ctxRef.current) {
      try {
        const now = ctxRef.current.currentTime;
        masterGainRef.current.gain.setTargetAtTime(0.0001, now, 0.08);
      } catch {
        // Ignore
      }
    }
    const oldCtx = ctxRef.current;
    ctxRef.current = null;
    masterGainRef.current = null;
    if (oldCtx) {
      setTimeout(() => {
        oldCtx.close().catch(() => {});
      }, 220);
    }
    setPlayingId(null);
  };

  useEffect(() => () => stopSoundscape(), []);

  // Stop soundscape cleanly if user mutes global audio
  useEffect(() => {
    if (!settings.audioEnabled && playingId) {
      stopSoundscape();
    }
  }, [settings.audioEnabled]);

  // Smoothly update volume on live playback without sudden jumps
  const handleVolumeChange = (nextVol: number) => {
    const clamped = Math.max(0.1, Math.min(1.0, nextVol));
    setVolume(clamped);
    if (audioElRef.current) {
      audioElRef.current.volume = clamped * 0.85;
    }
    if (masterGainRef.current && ctxRef.current) {
      masterGainRef.current.gain.setTargetAtTime(clamped, ctxRef.current.currentTime, 0.08);
    }
  };

  const startSynthSoundscape = async (id: SoundscapeId) => {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      setErrorMsg(copy.soundError);
      return;
    }

    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    ctxRef.current = ctx;

    const masterGain = ctx.createGain();
    // Smooth 1.2s fade-in from near zero to selected volume (avoids harsh pops/jumps)
    masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(volume, ctx.currentTime + 1.2);
    masterGain.connect(ctx.destination);
    masterGainRef.current = masterGain;

    if (id === 'rain' || id === 'wind' || id === 'river' || id === 'ocean' || id === 'forest') {
      // Rich pink-ish noise buffer tuned for audible midrange on mobile & laptop speakers
      const bufferSize = ctx.sampleRate * 3;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        const pink = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
        b6 = white * 0.115926;
        data[i] = Math.max(-0.95, Math.min(0.95, pink * 0.16));
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      const baseGain = ctx.createGain();

      if (id === 'rain') {
        filter.type = 'bandpass';
        filter.frequency.value = 1350;
        filter.Q.value = 0.55;
        baseGain.gain.value = 0.62;
      } else if (id === 'wind') {
        filter.type = 'bandpass';
        filter.frequency.value = 520;
        filter.Q.value = 1.2;
        baseGain.gain.value = 0.58;
        // Gentle slow LFO swell for natural breeze
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.value = 0.14;
        lfoGain.gain.value = 180;
        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);
        lfo.start();
      } else if (id === 'river') {
        filter.type = 'bandpass';
        filter.frequency.value = 980;
        filter.Q.value = 0.7;
        baseGain.gain.value = 0.55;
      } else {
        filter.type = 'lowpass';
        filter.frequency.value = 680;
        baseGain.gain.value = 0.52;
      }

      noise.connect(filter);
      filter.connect(baseGain);
      baseGain.connect(masterGain);
      noise.start();

      // Add gentle harmonic bird chirps if synth fallback runs for forest
      if (id === 'forest') {
        const chirp = () => {
          if (!ctxRef.current || !masterGainRef.current) return;
          const now = ctx.currentTime;
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          const baseFreq = 1850 + Math.random() * 750;
          osc.frequency.setValueAtTime(baseFreq, now);
          osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.32, now + 0.08);
          osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.9, now + 0.18);
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(0.18, now + 0.03);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
          osc.connect(g);
          g.connect(masterGainRef.current);
          osc.start(now);
          osc.stop(now + 0.25);
        };
        chirp();
        timerRef.current = window.setInterval(chirp, 2100);
      }
    } else {
      // Audible warm pentatonic wind chimes
      const notes = [523.25, 587.33, 659.25, 783.99, 880.0];
      const playNote = () => {
        if (!ctxRef.current || !masterGainRef.current) return;
        const osc = ctx.createOscillator();
        const overtone = ctx.createOscillator();
        const g = ctx.createGain();
        const freq = notes[Math.floor(Math.random() * notes.length)];
        osc.type = 'sine';
        osc.frequency.value = freq;
        overtone.type = 'sine';
        overtone.frequency.value = freq * 2;
        const now = ctx.currentTime;
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.26, now + 0.06);
        g.gain.exponentialRampToValueAtTime(0.001, now + 2.1);
        osc.connect(g);
        overtone.connect(g);
        g.connect(masterGainRef.current);
        osc.start(now);
        overtone.start(now);
        osc.stop(now + 2.2);
        overtone.stop(now + 2.2);
      };
      playNote();
      timerRef.current = window.setInterval(playNote, 1650);
    }
  };

  const toggleSound = async (id: SoundscapeId) => {
    setErrorMsg('');
    if (playingId === id) {
      stopSoundscape();
      return;
    }
    stopSoundscape();
    if (!settings.audioEnabled) {
      setErrorMsg(copy.mutedWarning);
      return;
    }

    setPlayingId(id);

    const trackUrl = REAL_NATURE_TRACKS[id];
    if (trackUrl) {
      try {
        const audio = new Audio(trackUrl);
        audio.loop = true;
        audio.preload = 'auto';
        audio.volume = 0.05;
        audioElRef.current = audio;

        let fellBack = false;
        const fallbackToSynth = () => {
          if (fellBack || audioElRef.current !== audio) return;
          fellBack = true;
          audioElRef.current = null;
          startSynthSoundscape(id).catch(() => {
            setErrorMsg(copy.soundError);
            setPlayingId(null);
          });
        };

        audio.onerror = fallbackToSynth;
        await audio.play();

        // Smooth fade-in to target volume (avoids sudden loud jump)
        const targetVol = volume * 0.85;
        let step = 0;
        const steps = 12;
        fadeIntervalRef.current = window.setInterval(() => {
          step += 1;
          if (!audioElRef.current) {
            if (fadeIntervalRef.current) window.clearInterval(fadeIntervalRef.current);
            return;
          }
          const frac = Math.min(1, step / steps);
          audioElRef.current.volume = Math.max(0.05, targetVol * frac);
          if (step >= steps && fadeIntervalRef.current) {
            window.clearInterval(fadeIntervalRef.current);
            fadeIntervalRef.current = null;
          }
        }, 90);
        return;
      } catch {
        audioElRef.current = null;
        await startSynthSoundscape(id);
        return;
      }
    }

    await startSynthSoundscape(id);
  };

  const soundCards: Array<{
    id: SoundscapeId;
    label: string;
    icon: React.FC<{ className?: string }>;
    bg: string;
  }> = [
    { id: 'rain', label: copy.rain, icon: CloudRain, bg: 'bg-pastel-blue/70' },
    { id: 'river', label: copy.river, icon: Droplets, bg: 'bg-pastel-mint/70' },
    { id: 'forest', label: copy.forest, icon: Trees, bg: 'bg-emerald-100/75' },
    { id: 'wind', label: copy.wind, icon: Wind, bg: 'bg-sky-100/75' },
    { id: 'ocean', label: copy.ocean, icon: Waves, bg: 'bg-cyan-100/75' },
    { id: 'chimes', label: copy.chimes, icon: Music, bg: 'bg-pastel-lavender/70' },
  ];

  return (
    <div className="calm-card p-7 bg-white space-y-6">
      <div className="text-center space-y-1">
        <h2 className="text-2xl font-extrabold text-slate-800">{copy.soundTitle}</h2>
        <p className="text-sm font-semibold text-slate-600">{copy.soundSub}</p>
      </div>

      {/* Volume Control Bar */}
      <div className="bg-pastel-cream rounded-2xl p-4 border border-amber-100 flex flex-wrap items-center justify-between gap-4 max-w-xl mx-auto">
        <div className="flex items-center gap-2 font-extrabold text-slate-700 text-sm">
          <Volume2 className="w-5 h-5 text-indigo-600" />
          <span>{copy.volumeLabel}</span>
        </div>

        <div className="flex items-center gap-3 flex-1 min-w-[200px]">
          <button
            type="button"
            onClick={() => handleVolumeChange(volume - 0.15)}
            aria-label="Decrease sound volume"
            className="w-9 h-9 rounded-xl bg-white border border-slate-200 font-extrabold text-slate-700 hover:bg-slate-50"
          >
            −
          </button>
          <input
            type="range"
            aria-label={copy.volumeLabel}
            min={0.15}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => handleVolumeChange(Number(e.target.value))}
            className="flex-1 accent-indigo-600 cursor-pointer h-2.5"
          />
          <button
            type="button"
            onClick={() => handleVolumeChange(volume + 0.15)}
            aria-label="Increase sound volume"
            className="w-9 h-9 rounded-xl bg-white border border-slate-200 font-extrabold text-slate-700 hover:bg-slate-50"
          >
            +
          </button>
          <span className="font-extrabold text-sm text-indigo-900 w-12 text-right">
            {Math.round(volume * 100)}%
          </span>
        </div>
      </div>

      {!settings.audioEnabled && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 text-center text-sm font-bold text-amber-900 max-w-xl mx-auto">
          {copy.mutedWarning}
        </div>
      )}

      {errorMsg && settings.audioEnabled && (
        <div
          role="alert"
          className="bg-rose-50 border border-rose-200 rounded-2xl p-3 text-center text-sm font-bold text-rose-900 max-w-xl mx-auto"
        >
          {errorMsg}
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {soundCards.map((s) => {
          const active = playingId === s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => toggleSound(s.id)}
              className={`p-6 rounded-3xl border-2 flex flex-col items-center gap-3 transition ${s.bg} ${
                active ? 'border-indigo-400 ring-4 ring-indigo-100 scale-[1.01]' : 'border-white hover:border-indigo-200'
              }`}
            >
              <s.icon className={`w-10 h-10 ${active ? 'text-indigo-700 animate-pulse' : 'text-slate-700'}`} />
              <span className="font-extrabold text-lg text-slate-800">{s.label}</span>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-white/90 text-slate-700">
                {active ? copy.playingTapStop : copy.tapListen}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

const SensoryBubbleGarden: React.FC<{ copy: (typeof THERAPY_TEXT)['en'] }> = ({ copy }) => {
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
      <h2 className="text-2xl font-extrabold text-slate-800">{copy.bubbleTitle}</h2>
      <p className="text-sm font-semibold text-slate-600">{copy.bubbleSub}</p>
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
  copy: (typeof THERAPY_TEXT)['en'];
  mascotId: 'pip' | 'coco' | 'bubu' | 'sunny';
  onTryBreathing: () => void;
}> = ({ copy, mascotId, onTryBreathing }) => {
  const { speak } = useAccessibility();
  const [reply, setReply] = useState('');

  return (
    <div className="calm-card p-7 bg-white space-y-5 text-center">
      <h2 className="text-2xl font-extrabold text-slate-800">{copy.feelingTitle}</h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {copy.emotions.map((em) => (
          <button
            key={em.label}
            type="button"
            onClick={() => {
              setReply(em.msg);
              speak(em.msg);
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
            {copy.tryBreathingBtn}
          </button>
        </div>
      )}
    </div>
  );
};
