import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Gamepad2, Sparkles, Star, Volume2 } from 'lucide-react';
import { LanguageCode } from '../../../../shared/types';
import { useAccessibility } from '../../context/AccessibilityContext';
import { useAuth } from '../../context/AuthContext';
import { t } from '../../i18n/translations';
import { Mascot } from '../common/Mascot';
import { VisualIllustration } from '../common/VisualIllustration';

type GameKind = 'menu' | 'memory' | 'word_pic' | 'pattern' | 'sorter';

interface LearningGamesHubProps {
  onBack: () => void;
}

const GAMES_I18N: Record<'en' | 'hi' | 'kn', {
  allGames: string;
  gameStars: string;
  title: string;
  subtitle: string;
  mascotMsg: string;
  cards: Record<'memory' | 'word_pic' | 'pattern' | 'sorter', { title: string; desc: string }>;
  wins: Record<'memory' | 'word_pic' | 'pattern' | 'sorter', string>;
  memoryTitle: string;
  playAgain: string;
  hearWord: string;
  greatFound: string;
  listenTry: string;
  patternTitle: string;
  patternWin: string;
  patternTry: string;
  ecoTitle: string;
  ecoWin: string;
  ecoTry: string;
  wetBin: string;
  dryBin: string;
  pairs: Record<'apple' | 'cat' | 'duck' | 'sun', string>;
  wordPrompts: Record<'apple' | 'doctor' | 'bus', string>;
  ecoItems: Record<'banana_peel' | 'paper' | 'apple_core' | 'bottle', string>;
}> = {
  en: {
    allGames: 'All Games',
    gameStars: 'Game Stars',
    title: 'Gentle Learning Games',
    subtitle: 'Play at your own pace with zero timers—match, sort, and solve!',
    mascotMsg: 'Pick any game to play and reinforce what you learned!',
    cards: {
      memory: { title: 'Calm Memory Match', desc: 'Flip soft cards to match friendly animals, fruits, and shapes.' },
      word_pic: { title: 'Word & Picture Match', desc: 'Hear a word softly and tap the matching colorful picture.' },
      pattern: { title: 'Pattern & Number Puzzle', desc: 'Complete gentle fruit and shape sequences step by step.' },
      sorter: { title: 'Eco & Life-Skills Sorter', desc: 'Sort wet & dry waste and healthy daily habits.' },
    },
    wins: {
      memory: 'Wonderful! Keep learning!',
      word_pic: 'Amazing work!',
      pattern: 'Fantastic effort!',
      sorter: "You're doing great!",
    },
    memoryTitle: 'Flip Two Cards to Match!',
    playAgain: 'Play Again',
    hearWord: 'Hear Word',
    greatFound: 'Great job! You found it!',
    listenTry: "Let's listen and try again!",
    patternTitle: 'What Comes Next in the Pattern?',
    patternWin: 'Awesome pattern thinking!',
    patternTry: 'Look at the repeating order—try another!',
    ecoTitle: 'Sort Into the Right Eco Bin',
    ecoWin: 'Great sorting!',
    ecoTry: "Let's try the other bin!",
    wetBin: 'Wet Waste (Green)',
    dryBin: 'Dry Waste (Blue)',
    pairs: { apple: 'Apple', cat: 'Cat', duck: 'Duck', sun: 'Sun' },
    wordPrompts: {
      apple: 'Tap the Red Apple',
      doctor: 'Tap the Doctor who helps us',
      bus: 'Tap the School Bus',
    },
    ecoItems: { banana_peel: 'Banana Peel', paper: 'Paper', apple_core: 'Apple Core', bottle: 'Bottle' },
  },
  hi: {
    allGames: 'खेल सूची',
    gameStars: 'खेल सितारे',
    title: 'मज़ेदार और शांत सीखने के खेल',
    subtitle: 'बिना किसी टाइमर के खेलें, मिलान करें और सितारे जीतें!',
    mascotMsg: 'कोई भी खेल चुनें और मज़े से सीखें!',
    cards: {
      memory: { title: 'प्यारा मेमोरी मैच', desc: 'कार्ड पलटकर जानवरों और फलों की जोड़ियाँ मिलाएं।' },
      word_pic: { title: 'शब्द और चित्र मिलान', desc: 'शब्द सुनें और सही चित्र को छूकर पहचानें।' },
      pattern: { title: 'पैटर्न और संख्या पहेली', desc: 'फलों और आकारों के आसान पैटर्न पूरे करें।' },
      sorter: { title: 'धरती और जीवन कौशल छँटाई', desc: 'गीला-सूखा कचरा और स्वस्थ आदतें अलग करें।' },
    },
    wins: {
      memory: 'बहुत बढ़िया! आपने सभी जोड़ियाँ मिला लीं!',
      word_pic: 'शाबाश! आपने सही चित्र पहचाना!',
      pattern: 'वाह! आपने पैटर्न पूरा कर लिया!',
      sorter: 'बहुत अच्छे! धरती को साफ़ रखने में मदद की!',
    },
    memoryTitle: 'कार्ड पलटें और जोड़ी मिलाएं',
    playAgain: 'फिर से खेलें',
    hearWord: 'फिर से सुनें',
    greatFound: 'बहुत बढ़िया! बिल्कुल सही!',
    listenTry: 'फिर से सुनें और कोशिश करें!',
    patternTitle: 'पैटर्न में आगे क्या आएगा?',
    patternWin: 'वाह! पैटर्न पूरा हुआ!',
    patternTry: 'पैटर्न फिर से देखें—आगे क्या आएगा?',
    ecoTitle: 'सही कचरा डिब्बा चुनें',
    ecoWin: 'सही डिब्बा!',
    ecoTry: 'आइए दूसरा डिब्बा आज़माएं!',
    wetBin: 'गीला कचरा (हरा)',
    dryBin: 'सूखा कचरा (नीला)',
    pairs: { apple: 'सेब', cat: 'बिल्ली', duck: 'बत्तख', sun: 'सूरज' },
    wordPrompts: {
      apple: 'लाल सेब पर टैप करें',
      doctor: 'मददगार डॉक्टर पर टैप करें',
      bus: 'स्कूल बस पर टैप करें',
    },
    ecoItems: { banana_peel: 'केले का छिलका', paper: 'कागज़', apple_core: 'सेब का टुकड़ा', bottle: 'बोतल' },
  },
  kn: {
    allGames: 'ಎಲ್ಲಾ ಆಟಗಳು',
    gameStars: 'ಆಟದ ನಕ್ಷತ್ರಗಳು',
    title: 'ಸಂತೋಷದ ಕಲಿಕೆಯ ಆಟಗಳು',
    subtitle: 'ಟೈಮರ್ ಇಲ್ಲದೆ ನಿಧಾನವಾಗಿ ಆಡಿ, ಹೊಂದಿಸಿ ಮತ್ತು ನಕ್ಷತ್ರಗಳನ್ನು ಗೆಲ್ಲಿರಿ!',
    mascotMsg: 'ಯಾವುದಾದರೂ ಆಟವನ್ನು ಆರಿಸಿ ಮತ್ತು ಆನಂದದಿಂದ ಕಲಿಯಿರಿ!',
    cards: {
      memory: { title: 'ನೆನಪಿನ ಆಟ (ಮೆಮೊರಿ ಮ್ಯಾಚ್)', desc: 'ಕಾರ್ಡ್‌ಗಳನ್ನು ತಿರುಗಿಸಿ ಪ್ರಾಣಿಗಳು ಮತ್ತು ಹಣ್ಣುಗಳ ಜೋಡಿ ಹುಡುಕಿ.' },
      word_pic: { title: 'ಪದ ಮತ್ತು ಚಿತ್ರ ಹೊಂದಿಸಿ', desc: 'ಪದವನ್ನು ಕೇಳಿ ಮತ್ತು ಸರಿಯಾದ ಚಿತ್ರವನ್ನು ಮುಟ್ಟಿರಿ.' },
      pattern: { title: 'ವಿನ್ಯಾಸ ಮತ್ತು ಸಂಖ್ಯೆ ಪಜಲ್', desc: 'ಹಣ್ಣುಗಳು ಮತ್ತು ಆಕಾರಗಳ ಸರಳ ಕ್ರಮವನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ.' },
      sorter: { title: 'ಪರಿಸರ ಮತ್ತು ಜೀವನ ಕೌಶಲ್ಯ ವಿಂಗಡಣೆ', desc: 'ಹಸಿ-ಒಣ ಕಸ ಮತ್ತು ಒಳ್ಳೆಯ ಅಭ್ಯಾಸಗಳನ್ನು ಬೇರ್ಪಡಿಸಿ.' },
    },
    wins: {
      memory: 'ಅದ್ಭುತ! ನೀವು ಎಲ್ಲಾ ಜೋಡಿಗಳನ್ನು ಹುಡುಕಿದ್ದೀರಿ!',
      word_pic: 'ಶಭಾಷ್! ಸರಿಯಾದ ಚಿತ್ರವನ್ನು ಕಂಡುಹಿಡಿದಿರಿ!',
      pattern: 'ವಾಹ್! ನೀವು ಕ್ರಮವನ್ನು ಪೂರ್ಣಗೊಳಿಸಿದಿರಿ!',
      sorter: 'ತುಂಬಾ ಒಳ್ಳೆಯದು! ಭೂಮಿಯನ್ನು ಸ್ವಚ್ಛವಾಗಿಡಲು ಸಹಾಯ ಮಾಡಿದಿರಿ!',
    },
    memoryTitle: 'ಕಾರ್ಡ್‌ಗಳನ್ನು ತಿರುಗಿಸಿ ಜೋಡಿ ಹುಡುಕಿ!',
    playAgain: 'ಮತ್ತೆ ಆಡಿ',
    hearWord: 'ಮತ್ತೆ ಕೇಳಿ',
    greatFound: 'ಭಲೇ! ನೀವು ಸರಿಯಾಗಿ ಕಂಡುಹಿಡಿದಿರಿ!',
    listenTry: 'ಮತ್ತೊಮ್ಮೆ ಕೇಳಿ ಪ್ರಯತ್ನಿಸಿ!',
    patternTitle: 'ಈ ಕ್ರಮದಲ್ಲಿ ಮುಂದೆ ಏನು ಬರುತ್ತದೆ?',
    patternWin: 'ಅದ್ಭುತ ಆಲೋಚನೆ! ಕ್ರಮ ಸರಿಯಾಗಿದೆ!',
    patternTry: 'ಕ್ರಮವನ್ನು ಮತ್ತೊಮ್ಮೆ ನೋಡಿ—ಬೇರೆಯದನ್ನು ಪ್ರಯತ್ನಿಸಿ!',
    ecoTitle: 'ಸರಿಯಾದ ಕಸದ ಬುಟ್ಟಿಗೆ ಹಾಕಿ',
    ecoWin: 'ಸರಿಯಾದ ವಿಂಗಡಣೆ!',
    ecoTry: 'ಬನ್ನಿ, ಇನ್ನೊಂದು ಬುಟ್ಟಿಯನ್ನು ಪ್ರಯತ್ನಿಸೋಣ!',
    wetBin: 'ಹಸಿ ಕಸ (ಹಸಿರು)',
    dryBin: 'ಒಣ ಕಸ (ನೀಲಿ)',
    pairs: { apple: 'ಸೇಬು', cat: 'ಬೆಕ್ಕು', duck: 'ಬಾತುಕೋಳಿ', sun: 'ಸೂರ್ಯ' },
    wordPrompts: {
      apple: 'ಕೆಂಪು ಸೇಬನ್ನು ಮುಟ್ಟಿರಿ',
      doctor: 'ನಮಗೆ ಸಹಾಯ ಮಾಡುವ ವೈದ್ಯರನ್ನು ಮುಟ್ಟಿರಿ',
      bus: 'ಶಾಲಾ ಬಸ್ ಅನ್ನು ಮುಟ್ಟಿರಿ',
    },
    ecoItems: { banana_peel: 'ಬಾಳೆಹಣ್ಣಿನ ಸಿಪ್ಪೆ', paper: 'ಕಾಗದ', apple_core: 'ಸೇಬಿನ ತುಂಡು', bottle: 'ಬಾಟಲಿ' },
  },
};

const getGamesCopy = (lang: LanguageCode) => GAMES_I18N[lang === 'hi' || lang === 'kn' ? lang : 'en'];

export const LearningGamesHub: React.FC<LearningGamesHubProps> = ({ onBack }) => {
  const { activeChild } = useAuth();
  const { settings, speak, chime } = useAccessibility();
  const [game, setGame] = useState<GameKind>('menu');
  const [sessionStars, setSessionStars] = useState(0);
  const copy = getGamesCopy(settings.language);

  const awardGameStar = (winMsg: string) => {
    setSessionStars((s) => s + 2);
    chime('success');
    speak(winMsg);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => (game === 'menu' ? onBack() : setGame('menu'))}
          className="calm-button bg-white border border-amber-100 text-slate-700"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>{game === 'menu' ? t(settings.language, 'backToDashboard') : copy.allGames}</span>
        </button>

        <div className="bg-amber-50 border border-amber-200 rounded-full px-4 py-2 flex items-center gap-2 font-extrabold text-amber-900">
          <Star className="w-5 h-5 fill-amber-400 text-amber-500" />
          <span>+{sessionStars} {copy.gameStars}</span>
        </div>
      </div>

      {game === 'menu' ? (
        <div className="calm-card p-6 md:p-8 bg-white space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pastel-pink text-rose-900 text-xs font-extrabold uppercase">
                <Gamepad2 className="w-4 h-4" />
                <span>{t(settings.language, 'games')}</span>
              </span>
              <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 mt-2">
                {copy.title}
              </h1>
              <p className="text-slate-600 font-semibold">
                {copy.subtitle}
              </p>
            </div>
            <Mascot
              mascotId={activeChild?.mascot || 'pip'}
              size="sm"
              message={copy.mascotMsg}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            {[
              { id: 'memory' as const, ill: 'cat', bg: 'bg-pastel-pink/65 border-rose-100' },
              { id: 'word_pic' as const, ill: 'apple', bg: 'bg-pastel-blue/65 border-sky-100' },
              { id: 'pattern' as const, ill: 'pattern_blocks', bg: 'bg-pastel-lavender/65 border-purple-100' },
              { id: 'sorter' as const, ill: 'recycle_bins', bg: 'bg-pastel-mint/65 border-emerald-100' },
            ].map((item) => (
              <motion.button
                key={item.id}
                type="button"
                whileHover={settings.reducedMotion ? undefined : { y: -3 }}
                onClick={() => {
                  chime('tap');
                  speak(copy.cards[item.id].title);
                  setGame(item.id);
                }}
                className={`p-6 rounded-3xl border-2 text-left flex items-start gap-4 shadow-soft transition ${item.bg}`}
              >
                <VisualIllustration name={item.ill} size={68} />
                <div>
                  <h2 className="text-xl font-extrabold text-slate-800">{copy.cards[item.id].title}</h2>
                  <p className="text-sm font-semibold text-slate-700 mt-1">{copy.cards[item.id].desc}</p>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      ) : game === 'memory' ? (
        <MemoryGame lang={settings.language} onWin={() => awardGameStar(copy.wins.memory)} />
      ) : game === 'word_pic' ? (
        <WordPictureGame lang={settings.language} onWin={() => awardGameStar(copy.wins.word_pic)} />
      ) : game === 'pattern' ? (
        <PatternPuzzleGame lang={settings.language} onWin={() => awardGameStar(copy.wins.pattern)} />
      ) : (
        <EcoSorterGame lang={settings.language} onWin={() => awardGameStar(copy.wins.sorter)} />
      )}
    </div>
  );
};

const MemoryGame: React.FC<{ lang: LanguageCode; onWin: () => void }> = ({ lang, onWin }) => {
  const { speak, chime } = useAccessibility();
  const copy = getGamesCopy(lang);
  const basePairs = [
    { id: 'apple', label: copy.pairs.apple, ill: 'apple' },
    { id: 'cat', label: copy.pairs.cat, ill: 'cat' },
    { id: 'duck', label: copy.pairs.duck, ill: 'duck' },
    { id: 'sun', label: copy.pairs.sun, ill: 'sun' },
  ];
  const [cards, setCards] = useState<Array<{ uid: string; id: string; label: string; ill: string }>>([]);
  const [open, setOpen] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);

  const reset = () => {
    const deck = [...basePairs, ...basePairs]
      .map((p, i) => ({ ...p, uid: `${p.id}-${i}` }))
      .sort(() => Math.random() - 0.5);
    setCards(deck);
    setOpen([]);
    setMatched([]);
  };

  useEffect(() => {
    reset();
  }, [lang]);

  const flip = (card: { uid: string; id: string; label: string }) => {
    if (open.length === 2 || open.includes(card.uid) || matched.includes(card.id)) return;
    chime('tap');
    speak(card.label);
    const nextOpen = [...open, card.uid];
    setOpen(nextOpen);
    if (nextOpen.length === 2) {
      const first = cards.find((c) => c.uid === nextOpen[0])!;
      if (first.id === card.id) {
        const nextMatched = [...matched, card.id];
        setMatched(nextMatched);
        setOpen([]);
        if (nextMatched.length === basePairs.length) onWin();
      } else {
        setTimeout(() => setOpen([]), 850);
      }
    }
  };

  return (
    <div className="calm-card p-6 bg-white text-center space-y-5">
      <h2 className="text-2xl font-extrabold text-slate-800">{copy.memoryTitle}</h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-xl mx-auto">
        {cards.map((c) => {
          const visible = open.includes(c.uid) || matched.includes(c.id);
          return (
            <button
              key={c.uid}
              type="button"
              onClick={() => flip(c)}
              className={`h-32 rounded-3xl border-2 flex flex-col items-center justify-center gap-1.5 transition ${
                matched.includes(c.id)
                  ? 'bg-pastel-mint border-emerald-300'
                  : visible
                    ? 'bg-white border-purple-400 shadow-soft'
                    : 'bg-pastel-pink/70 hover:bg-pastel-pink border-rose-200'
              }`}
            >
              {visible ? (
                <>
                  <VisualIllustration name={c.ill} size={56} />
                  <span className="font-extrabold text-sm text-slate-800">{c.label}</span>
                </>
              ) : (
                <Sparkles className="w-7 h-7 text-rose-500" />
              )}
            </button>
          );
        })}
      </div>
      {matched.length === basePairs.length && (
        <button type="button" onClick={reset} className="calm-button mx-auto bg-pastel-blue text-sky-950">
          {copy.playAgain}
        </button>
      )}
    </div>
  );
};

const WORD_ITEMS: Array<{ key: 'apple' | 'doctor' | 'bus'; target: string; opts: string[] }> = [
  { key: 'apple', target: 'apple', opts: ['apple', 'banana', 'carrot'] },
  { key: 'doctor', target: 'doctor', opts: ['farmer', 'doctor', 'teacher'] },
  { key: 'bus', target: 'bus', opts: ['boat', 'bus', 'airplane'] },
];

const WordPictureGame: React.FC<{ lang: LanguageCode; onWin: () => void }> = ({ lang, onWin }) => {
  const { speak, chime } = useAccessibility();
  const copy = getGamesCopy(lang);
  const [round, setRound] = useState(0);
  const [msg, setMsg] = useState('');
  const current = WORD_ITEMS[round % WORD_ITEMS.length];
  const prompt = copy.wordPrompts[current.key];

  useEffect(() => {
    speak(prompt);
  }, [round, lang]);

  const pick = (opt: string) => {
    if (opt === current.target) {
      onWin();
      setMsg(copy.greatFound);
      setTimeout(() => {
        setMsg('');
        setRound((r) => r + 1);
      }, 1200);
    } else {
      chime('tryAgain');
      setMsg(copy.listenTry);
      speak(copy.listenTry);
    }
  };

  return (
    <div className="calm-card p-7 bg-white text-center space-y-5">
      <h2 className="text-2xl font-extrabold text-slate-800">{prompt}</h2>
      <button
        type="button"
        onClick={() => speak(prompt)}
        className="calm-button mx-auto bg-pastel-blue text-sky-950 text-sm px-4 py-2 min-h-[42px]"
      >
        <Volume2 className="w-4 h-4" />
        <span>{copy.hearWord}</span>
      </button>
      {msg && <div className="bg-pastel-butter rounded-2xl p-3 font-bold text-amber-950">{msg}</div>}
      <div className="flex flex-wrap justify-center gap-5">
        {current.opts.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => pick(opt)}
            className="calm-button bg-pastel-cream hover:bg-pastel-mint border-2 border-amber-100 p-5 flex-col min-w-[140px]"
          >
            <VisualIllustration name={opt} size={78} />
          </button>
        ))}
      </div>
    </div>
  );
};

const PATTERNS = [
  { seq: ['apple', 'banana', 'apple', 'banana'], ans: 'apple', opts: ['apple', 'banana', 'star'] },
  { seq: ['shape_circle', 'shape_square', 'shape_circle', 'shape_square'], ans: 'shape_circle', opts: ['shape_triangle', 'shape_circle', 'shape_square'] },
];

const PatternPuzzleGame: React.FC<{ lang: LanguageCode; onWin: () => void }> = ({ lang, onWin }) => {
  const { speak, chime } = useAccessibility();
  const copy = getGamesCopy(lang);
  const [idx, setIdx] = useState(0);
  const [feedback, setFeedback] = useState('');
  const p = PATTERNS[idx % PATTERNS.length];

  const pick = (opt: string) => {
    if (opt === p.ans) {
      onWin();
      setFeedback(copy.patternWin);
      setTimeout(() => {
        setFeedback('');
        setIdx((i) => i + 1);
      }, 1200);
    } else {
      chime('tryAgain');
      setFeedback(copy.patternTry);
      speak(copy.patternTry);
    }
  };

  return (
    <div className="calm-card p-7 bg-white text-center space-y-6">
      <h2 className="text-2xl font-extrabold text-slate-800">{copy.patternTitle}</h2>
      <div className="flex flex-wrap justify-center items-center gap-3 bg-pastel-cream rounded-3xl p-5 border border-amber-100">
        {p.seq.map((item, i) => (
          <VisualIllustration key={i} name={item} size={58} />
        ))}
        <span className="w-14 h-14 rounded-2xl border-2 border-dashed border-purple-400 flex items-center justify-center text-2xl font-extrabold text-purple-600">
          ?
        </span>
      </div>
      {feedback && <div className="bg-pastel-butter rounded-2xl p-3 font-bold text-amber-950">{feedback}</div>}
      <div className="flex flex-wrap justify-center gap-4">
        {p.opts.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => pick(opt)}
            className="calm-button bg-white hover:bg-pastel-lavender border-2 border-purple-100 p-4"
          >
            <VisualIllustration name={opt} size={64} />
          </button>
        ))}
      </div>
    </div>
  );
};

const EcoSorterGame: React.FC<{ lang: LanguageCode; onWin: () => void }> = ({ lang, onWin }) => {
  const { speak, chime } = useAccessibility();
  const copy = getGamesCopy(lang);
  const items = [
    { id: 'banana', label: copy.ecoItems.banana_peel, zone: 'wet' },
    { id: 'paper_sheet', label: copy.ecoItems.paper, zone: 'dry' },
    { id: 'apple', label: copy.ecoItems.apple_core, zone: 'wet' },
    { id: 'bottle', label: copy.ecoItems.bottle, zone: 'dry' },
  ];
  const [idx, setIdx] = useState(0);
  const [msg, setMsg] = useState('');
  const current = items[idx % items.length];

  const chooseBin = (bin: 'wet' | 'dry') => {
    if (bin === current.zone) {
      onWin();
      setMsg(copy.ecoWin);
      setTimeout(() => {
        setMsg('');
        setIdx((i) => i + 1);
      }, 1000);
    } else {
      chime('tryAgain');
      setMsg(copy.ecoTry);
      speak(copy.ecoTry);
    }
  };

  return (
    <div className="calm-card p-7 bg-white text-center space-y-5">
      <h2 className="text-2xl font-extrabold text-slate-800">{copy.ecoTitle}</h2>
      <div className="inline-flex flex-col items-center gap-2 bg-pastel-cream p-5 rounded-3xl border border-amber-100">
        <VisualIllustration name={current.id} size={74} />
        <span className="font-extrabold text-lg text-slate-800">{current.label}</span>
      </div>
      {msg && <div className="bg-pastel-butter rounded-2xl p-3 font-bold text-amber-950">{msg}</div>}
      <div className="flex flex-wrap justify-center gap-6">
        <button
          type="button"
          onClick={() => chooseBin('wet')}
          className="calm-button bg-pastel-mint hover:bg-emerald-200 border-2 border-emerald-200 p-5 flex-col min-w-[170px]"
        >
          <VisualIllustration name="bin_green" size={68} />
          <span className="font-extrabold text-emerald-950">{copy.wetBin}</span>
        </button>
        <button
          type="button"
          onClick={() => chooseBin('dry')}
          className="calm-button bg-pastel-blue hover:bg-sky-200 border-2 border-sky-200 p-5 flex-col min-w-[170px]"
        >
          <VisualIllustration name="bin_blue" size={68} />
          <span className="font-extrabold text-sky-950">{copy.dryBin}</span>
        </button>
      </div>
    </div>
  );
};
