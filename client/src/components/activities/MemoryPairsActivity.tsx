import React, { useEffect, useState } from 'react';
import { ActivityPayload } from '../../../../shared/types';
import { useAccessibility } from '../../context/AccessibilityContext';
import { VisualIllustration } from '../common/VisualIllustration';

interface Props {
  activity: ActivityPayload;
  onComplete: (result: { isCorrect: boolean; attemptsUsed: number; hintUsed: boolean }) => void;
  onShowHint: () => void;
  hintVisible: boolean;
}

interface CardNode {
  uid: string;
  pairId: string;
  label: string;
  illustration: string;
}

export const MemoryPairsActivity: React.FC<Props> = ({ activity, onComplete, hintVisible }) => {
  const cfg = activity.matchPairsConfig!;
  const { speak, chime } = useAccessibility();
  const [cards, setCards] = useState<CardNode[]>([]);
  const [flipped, setFlipped] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    const deck: CardNode[] = [];
    cfg.pairs.forEach((p) => {
      deck.push({ uid: `${p.id}-a`, pairId: p.id, label: p.leftLabel, illustration: p.leftIllustration });
      deck.push({ uid: `${p.id}-b`, pairId: p.id, label: p.rightLabel, illustration: p.rightIllustration });
    });
    deck.sort(() => Math.random() - 0.5);
    setCards(deck);
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setCompleted(false);
  }, [activity.id]);

  const handleFlip = (card: CardNode) => {
    if (completed || flipped.length === 2 || flipped.includes(card.uid) || matched.includes(card.pairId)) return;
    chime('tap');
    speak(card.label);
    const nextFlipped = [...flipped, card.uid];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const first = cards.find((c) => c.uid === nextFlipped[0])!;
      if (first.pairId === card.pairId) {
        const nextMatched = [...matched, card.pairId];
        setMatched(nextMatched);
        setFlipped([]);
        chime('success');
        if (nextMatched.length === cfg.pairs.length) {
          setCompleted(true);
          speak(activity.encouragementText);
          onComplete({ isCorrect: true, attemptsUsed: Math.max(1, Math.ceil(moves / cfg.pairs.length)), hintUsed: hintVisible });
        }
      } else {
        setTimeout(() => setFlipped([]), 900);
      }
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-center text-lg font-extrabold text-slate-700">{cfg.prompt}</p>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto">
        {cards.map((card) => {
          const isOpen = flipped.includes(card.uid) || matched.includes(card.pairId);
          return (
            <button
              key={card.uid}
              type="button"
              onClick={() => handleFlip(card)}
              className={`h-32 rounded-3xl border-2 flex flex-col items-center justify-center gap-1.5 transition ${
                matched.includes(card.pairId)
                  ? 'bg-pastel-mint border-emerald-300'
                  : isOpen
                    ? 'bg-white border-purple-400 shadow-soft'
                    : 'bg-pastel-lavender hover:bg-purple-200 border-purple-200'
              }`}
            >
              {isOpen ? (
                <>
                  <VisualIllustration name={card.illustration} size={56} />
                  <span className="font-extrabold text-sm text-slate-800">{card.label}</span>
                </>
              ) : (
                <span className="text-3xl font-extrabold text-purple-600">?</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
