import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Gamepad2, Sparkles, Star, Volume2 } from 'lucide-react';
import { useAccessibility } from '../../context/AccessibilityContext';
import { useAuth } from '../../context/AuthContext';
import { t } from '../../i18n/translations';
import { Mascot } from '../common/Mascot';
import { VisualIllustration } from '../common/VisualIllustration';

type GameKind = 'menu' | 'memory' | 'word_pic' | 'pattern' | 'sorter';

interface LearningGamesHubProps {
  onBack: () => void;
}

export const LearningGamesHub: React.FC<LearningGamesHubProps> = ({ onBack }) => {
  const { activeChild } = useAuth();
  const { settings, speak, chime } = useAccessibility();
  const [game, setGame] = useState<GameKind>('menu');
  const [sessionStars, setSessionStars] = useState(0);
  const isHi = settings.language === 'hi';

  const awardGameStar = (msgEn: string, msgHi: string) => {
    setSessionStars((s) => s + 2);
    chime('success');
    speak(isHi ? msgHi : t(settings.language, 'greatJob') + ' ' + (settings.language === 'en' ? msgEn : ''));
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
          <span>{game === 'menu' ? t(settings.language, 'backToDashboard') : isHi ? 'खेल सूची' : 'All Games'}</span>
        </button>

        <div className="bg-amber-50 border border-amber-200 rounded-full px-4 py-2 flex items-center gap-2 font-extrabold text-amber-900">
          <Star className="w-5 h-5 fill-amber-400 text-amber-500" />
          <span>+{sessionStars} {isHi ? 'खेल सितारे' : 'Game Stars'}</span>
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
                {isHi ? 'मज़ेदार और शांत सीखने के खेल' : 'Gentle Learning Games'}
              </h1>
              <p className="text-slate-600 font-semibold">
                {isHi
                  ? 'बिना किसी टाइमर के खेलें, मिलान करें और सितारे जीतें!'
                  : 'Play at your own pace with zero timers—match, sort, and solve!'}
              </p>
            </div>
            <Mascot
              mascotId={activeChild?.mascot || 'pip'}
              size="sm"
              message={isHi ? 'कोई भी खेल चुनें और मज़े से सीखें!' : 'Pick any game to play and reinforce what you learned!'}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            {[
              {
                id: 'memory' as const,
                title: isHi ? 'प्यारा मेमोरी मैच' : 'Calm Memory Match',
                desc: isHi ? 'कार्ड पलटकर जानवरों और फलों की जोड़ियाँ मिलाएं।' : 'Flip soft cards to match friendly animals, fruits, and shapes.',
                ill: 'cat',
                bg: 'bg-pastel-pink/65 border-rose-100',
              },
              {
                id: 'word_pic' as const,
                title: isHi ? 'शब्द और चित्र मिलान' : 'Word & Picture Match',
                desc: isHi ? 'शब्द सुनें और सही चित्र को छूकर पहचानें।' : 'Hear a word softly and tap the matching colorful picture.',
                ill: 'apple',
                bg: 'bg-pastel-blue/65 border-sky-100',
              },
              {
                id: 'pattern' as const,
                title: isHi ? 'पैटर्न और संख्या पहेली' : 'Pattern & Number Puzzle',
                desc: isHi ? 'फलों और आकारों के आसान पैटर्न पूरे करें।' : 'Complete gentle fruit and shape sequences step by step.',
                ill: 'pattern_blocks',
                bg: 'bg-pastel-lavender/65 border-purple-100',
              },
              {
                id: 'sorter' as const,
                title: isHi ? 'धरती और जीवन कौशल छँटाई' : 'Eco & Life-Skills Sorter',
                desc: isHi ? 'गीला-सूखा कचरा और स्वस्थ आदतें अलग करें।' : 'Sort wet & dry waste and healthy daily habits.',
                ill: 'recycle_bins',
                bg: 'bg-pastel-mint/65 border-emerald-100',
              },
            ].map((item) => (
              <motion.button
                key={item.id}
                type="button"
                whileHover={settings.reducedMotion ? undefined : { y: -3 }}
                onClick={() => {
                  chime('tap');
                  speak(item.title);
                  setGame(item.id);
                }}
                className={`p-6 rounded-3xl border-2 text-left flex items-start gap-4 shadow-soft transition ${item.bg}`}
              >
                <VisualIllustration name={item.ill} size={68} />
                <div>
                  <h2 className="text-xl font-extrabold text-slate-800">{item.title}</h2>
                  <p className="text-sm font-semibold text-slate-700 mt-1">{item.desc}</p>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      ) : game === 'memory' ? (
        <MemoryGame isHi={isHi} onWin={() => awardGameStar('Wonderful! Keep learning!', 'बहुत बढ़िया! आपने सभी जोड़ियाँ मिला लीं!')} />
      ) : game === 'word_pic' ? (
        <WordPictureGame isHi={isHi} onWin={() => awardGameStar('Amazing work!', 'शाबाश! आपने सही चित्र पहचाना!')} />
      ) : game === 'pattern' ? (
        <PatternPuzzleGame isHi={isHi} onWin={() => awardGameStar('Fantastic effort!', 'वाह! आपने पैटर्न पूरा कर लिया!')} />
      ) : (
        <EcoSorterGame isHi={isHi} onWin={() => awardGameStar("You're doing great!", 'बहुत अच्छे! धरती को साफ़ रखने में मदद की!')} />
      )}
    </div>
  );
};

const MemoryGame: React.FC<{ isHi: boolean; onWin: () => void }> = ({ isHi, onWin }) => {
  const { speak, chime } = useAccessibility();
  const basePairs = [
    { id: 'apple', label: isHi ? 'सेब' : 'Apple', ill: 'apple' },
    { id: 'cat', label: isHi ? 'बिल्ली' : 'Cat', ill: 'cat' },
    { id: 'duck', label: isHi ? 'बत्तख' : 'Duck', ill: 'duck' },
    { id: 'sun', label: isHi ? 'सूरज' : 'Sun', ill: 'sun' },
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
  }, [isHi]);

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
      <h2 className="text-2xl font-extrabold text-slate-800">
        {isHi ? 'कार्ड पलटें और जोड़ी मिलाएं' : 'Flip Two Cards to Match!'}
      </h2>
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
          {isHi ? 'फिर से खेलें' : 'Play Again'}
        </button>
      )}
    </div>
  );
};

const WORD_ITEMS = [
  { target: 'apple', en: 'Tap the Red Apple', hi: 'लाल सेब (Apple) पर टैप करें', opts: ['apple', 'banana', 'carrot'] },
  { target: 'doctor', en: 'Tap the Doctor who helps us', hi: 'मददगार डॉक्टर पर टैप करें', opts: ['farmer', 'doctor', 'teacher'] },
  { target: 'bus', en: 'Tap the School Bus', hi: 'स्कूल बस पर टैप करें', opts: ['boat', 'bus', 'airplane'] },
];

const WordPictureGame: React.FC<{ isHi: boolean; onWin: () => void }> = ({ isHi, onWin }) => {
  const { speak, chime } = useAccessibility();
  const [round, setRound] = useState(0);
  const [msg, setMsg] = useState('');
  const current = WORD_ITEMS[round % WORD_ITEMS.length];
  const prompt = isHi ? current.hi : current.en;

  useEffect(() => {
    speak(prompt);
  }, [round, isHi]);

  const pick = (opt: string) => {
    if (opt === current.target) {
      onWin();
      setMsg(isHi ? 'बहुत बढ़िया! बिल्कुल सही!' : 'Great job! You found it!');
      setTimeout(() => {
        setMsg('');
        setRound((r) => r + 1);
      }, 1200);
    } else {
      chime('tryAgain');
      const tryMsg = isHi ? 'फिर से सुनें और कोशिश करें!' : "Let's listen and try again!";
      setMsg(tryMsg);
      speak(tryMsg);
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
        <span>{isHi ? 'फिर से सुनें' : 'Hear Word'}</span>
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

const PatternPuzzleGame: React.FC<{ isHi: boolean; onWin: () => void }> = ({ isHi, onWin }) => {
  const { speak, chime } = useAccessibility();
  const [idx, setIdx] = useState(0);
  const [feedback, setFeedback] = useState('');
  const p = PATTERNS[idx % PATTERNS.length];

  const pick = (opt: string) => {
    if (opt === p.ans) {
      onWin();
      setFeedback(isHi ? 'वाह! पैटर्न पूरा हुआ!' : 'Awesome pattern thinking!');
      setTimeout(() => {
        setFeedback('');
        setIdx((i) => i + 1);
      }, 1200);
    } else {
      chime('tryAgain');
      const m = isHi ? 'पैटर्न फिर से देखें—आगे क्या आएगा?' : 'Look at the repeating order—try another!';
      setFeedback(m);
      speak(m);
    }
  };

  return (
    <div className="calm-card p-7 bg-white text-center space-y-6">
      <h2 className="text-2xl font-extrabold text-slate-800">
        {isHi ? 'पैटर्न में आगे क्या आएगा?' : 'What Comes Next in the Pattern?'}
      </h2>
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

const EcoSorterGame: React.FC<{ isHi: boolean; onWin: () => void }> = ({ isHi, onWin }) => {
  const { speak, chime } = useAccessibility();
  const items = [
    { id: 'banana', label: isHi ? 'केले का छिलका' : 'Banana Peel', zone: 'wet' },
    { id: 'paper_sheet', label: isHi ? 'कागज़' : 'Paper', zone: 'dry' },
    { id: 'apple', label: isHi ? 'सेब का टुकड़ा' : 'Apple Core', zone: 'wet' },
    { id: 'bottle', label: isHi ? 'बोतल' : 'Bottle', zone: 'dry' },
  ];
  const [idx, setIdx] = useState(0);
  const [msg, setMsg] = useState('');
  const current = items[idx % items.length];

  const chooseBin = (bin: 'wet' | 'dry') => {
    if (bin === current.zone) {
      onWin();
      setMsg(isHi ? 'सही डिब्बा!' : 'Great sorting!');
      setTimeout(() => {
        setMsg('');
        setIdx((i) => i + 1);
      }, 1000);
    } else {
      chime('tryAgain');
      const m = isHi ? 'आइए दूसरा डिब्बा आज़माएं!' : "Let's try the other bin!";
      setMsg(m);
      speak(m);
    }
  };

  return (
    <div className="calm-card p-7 bg-white text-center space-y-5">
      <h2 className="text-2xl font-extrabold text-slate-800">
        {isHi ? 'सही कचरा डिब्बा चुनें' : 'Sort Into the Right Eco Bin'}
      </h2>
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
          <span className="font-extrabold text-emerald-950">{isHi ? 'गीला कचरा (हरा)' : 'Wet Waste (Green)'}</span>
        </button>
        <button
          type="button"
          onClick={() => chooseBin('dry')}
          className="calm-button bg-pastel-blue hover:bg-sky-200 border-2 border-sky-200 p-5 flex-col min-w-[170px]"
        >
          <VisualIllustration name="bin_blue" size={68} />
          <span className="font-extrabold text-sky-950">{isHi ? 'सूखा कचरा (नीला)' : 'Dry Waste (Blue)'}</span>
        </button>
      </div>
    </div>
  );
};
