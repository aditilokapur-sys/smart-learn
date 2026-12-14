import React, { useEffect, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { ActivityPayload } from '../../../../shared/types';
import { useAccessibility } from '../../context/AccessibilityContext';
import { VisualIllustration } from '../common/VisualIllustration';

interface Props {
  activity: ActivityPayload;
  onComplete: (result: { isCorrect: boolean; attemptsUsed: number; hintUsed: boolean }) => void;
  onShowHint: () => void;
  hintVisible: boolean;
}

export const DragDropMatchActivity: React.FC<Props> = ({
  activity,
  onComplete,
  onShowHint,
  hintVisible,
}) => {
  const { speak, chime } = useAccessibility();

  if (activity.type === 'drag_sort' && activity.dragSortConfig) {
    return (
      <DragSortInner
        activity={activity}
        onComplete={onComplete}
        onShowHint={onShowHint}
        hintVisible={hintVisible}
        speak={speak}
        chime={chime}
      />
    );
  }

  if (activity.type === 'match_pairs' && activity.matchPairsConfig) {
    return (
      <MatchPairsInner
        activity={activity}
        onComplete={onComplete}
        onShowHint={onShowHint}
        hintVisible={hintVisible}
        speak={speak}
        chime={chime}
      />
    );
  }

  if (activity.type === 'sentence_builder' && activity.sentenceConfig) {
    return (
      <SentenceBuilderInner
        activity={activity}
        onComplete={onComplete}
        onShowHint={onShowHint}
        hintVisible={hintVisible}
        speak={speak}
        chime={chime}
      />
    );
  }

  return null;
};

const DragSortInner: React.FC<
  Props & { speak: (t: string) => void; chime: (k: 'success' | 'tap' | 'tryAgain') => void }
> = ({ activity, onComplete, onShowHint, hintVisible, speak, chime }) => {
  const cfg = activity.dragSortConfig!;
  const [placed, setPlaced] = useState<Record<string, string>>({});
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [nudge, setNudge] = useState('');

  useEffect(() => {
    setPlaced({});
    setSelectedItem(null);
    setAttempts(0);
    setNudge('');
  }, [activity.id]);

  const unplaced = cfg.items.filter((i) => !placed[i.id]);

  const tryPlaceItem = (itemId: string, zoneId: string) => {
    const item = cfg.items.find((i) => i.id === itemId);
    if (!item) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (item.targetZone === zoneId) {
      chime('tap');
      if (item.speakText) speak(item.speakText);
      const nextPlaced = { ...placed, [item.id]: zoneId };
      setPlaced(nextPlaced);
      setSelectedItem(null);
      setNudge('');

      if (Object.keys(nextPlaced).length === cfg.items.length) {
        chime('success');
        speak(activity.encouragementText);
        onComplete({ isCorrect: true, attemptsUsed: Math.max(1, nextAttempts - cfg.items.length + 1), hintUsed: hintVisible });
      }
    } else {
      chime('tryAgain');
      setNudge("Let's try the other basket together!");
      speak("Let's try the other basket!");
      if (nextAttempts >= 3) onShowHint();
    }
  };

  return (
    <div className="space-y-6">
      <p className="text-center text-lg font-extrabold text-slate-700">{cfg.prompt}</p>
      <p className="text-center text-xs font-bold text-slate-500">
        Tip: You can drag a card OR tap a card and then tap a bin!
      </p>

      {/* Unplaced Items */}
      <div className="flex flex-wrap justify-center gap-4 min-h-[100px] bg-pastel-cream rounded-3xl p-4 border-2 border-slate-200/70">
        {unplaced.map((item) => {
          const isSelected = selectedItem === item.id;
          return (
            <button
              key={item.id}
              type="button"
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData('text/plain', item.id);
                setSelectedItem(item.id);
              }}
              onClick={() => {
                chime('tap');
                setSelectedItem(isSelected ? null : item.id);
                if (item.speakText) speak(item.label);
              }}
              className={`p-3.5 rounded-2xl bg-white border-2 flex flex-col items-center gap-2 transition shadow-sm ${
                isSelected ? 'border-purple-500 ring-4 ring-purple-200 scale-105' : 'border-slate-200 hover:border-sky-300'
              }`}
            >
              <VisualIllustration name={item.illustration} size={56} />
              <span className="font-extrabold text-slate-800">{item.label}</span>
            </button>
          );
        })}
        {unplaced.length === 0 && (
          <div className="text-emerald-700 font-extrabold py-6">All sorted! Great job!</div>
        )}
      </div>

      {nudge && (
        <div className="bg-pastel-peach/70 rounded-2xl p-3 text-center font-bold text-orange-950">{nudge}</div>
      )}

      {/* Drop Zones */}
      <div className="grid sm:grid-cols-2 gap-4">
        {cfg.zones.map((zone) => {
          const zoneItems = cfg.items.filter((i) => placed[i.id] === zone.id);
          return (
            <div
              key={zone.id}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const draggedId = e.dataTransfer.getData('text/plain') || selectedItem;
                if (draggedId) tryPlaceItem(draggedId, zone.id);
              }}
              onClick={() => {
                if (selectedItem) tryPlaceItem(selectedItem, zone.id);
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && selectedItem) tryPlaceItem(selectedItem, zone.id);
              }}
              style={{ backgroundColor: zone.color }}
              className={`rounded-3xl p-5 border-2 min-h-[165px] flex flex-col items-center justify-between transition cursor-pointer ${
                selectedItem ? 'border-dashed border-purple-500 hover:scale-[1.01]' : 'border-slate-200'
              }`}
            >
              <div className="flex items-center gap-3">
                <VisualIllustration name={zone.illustration} size={52} />
                <span className="text-xl font-extrabold text-slate-800">{zone.label}</span>
              </div>
              <div className="flex flex-wrap justify-center gap-2 mt-3">
                {zoneItems.map((zi) => (
                  <span
                    key={zi.id}
                    className="bg-white/90 px-3 py-1 rounded-full text-sm font-extrabold text-slate-800 shadow-sm"
                  >
                    ✓ {zi.label}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const MatchPairsInner: React.FC<
  Props & { speak: (t: string) => void; chime: (k: 'success' | 'tap' | 'tryAgain') => void }
> = ({ activity, onComplete, onShowHint, hintVisible, speak, chime }) => {
  const cfg = activity.matchPairsConfig!;
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [rightOrder, setRightOrder] = useState(() =>
    [...cfg.pairs].sort((a, b) => a.rightLabel.localeCompare(b.rightLabel))
  );

  useEffect(() => {
    setSelectedLeft(null);
    setMatchedIds([]);
    setAttempts(0);
    setRightOrder([...cfg.pairs].sort((a, b) => a.rightLabel.localeCompare(b.rightLabel)));
  }, [activity.id]);

  const handleRightTap = (pairId: string) => {
    if (!selectedLeft || matchedIds.includes(pairId)) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (selectedLeft === pairId) {
      const pair = cfg.pairs.find((p) => p.id === pairId)!;
      chime('tap');
      speak(pair.speakText);
      const nextMatched = [...matchedIds, pairId];
      setMatchedIds(nextMatched);
      setSelectedLeft(null);

      if (nextMatched.length === cfg.pairs.length) {
        chime('success');
        speak(activity.encouragementText);
        onComplete({
          isCorrect: true,
          attemptsUsed: Math.max(1, nextAttempts - cfg.pairs.length + 1),
          hintUsed: hintVisible,
        });
      }
    } else {
      chime('tryAgain');
      speak("Let's try another match!");
      setSelectedLeft(null);
      if (nextAttempts >= cfg.pairs.length + 2) onShowHint();
    }
  };

  return (
    <div className="space-y-5">
      <p className="text-center text-lg font-extrabold text-slate-700">{cfg.prompt}</p>
      <div className="grid grid-cols-2 gap-4 sm:gap-8 max-w-2xl mx-auto">
        {/* Left Column */}
        <div className="space-y-3">
          {cfg.pairs.map((p) => {
            const done = matchedIds.includes(p.id);
            const active = selectedLeft === p.id;
            return (
              <button
                key={p.id}
                type="button"
                disabled={done}
                onClick={() => {
                  chime('tap');
                  setSelectedLeft(p.id);
                  speak(p.leftLabel);
                }}
                className={`w-full p-3.5 rounded-2xl border-2 flex items-center gap-3 transition ${
                  done
                    ? 'bg-pastel-mint/70 border-emerald-300 opacity-75'
                    : active
                      ? 'bg-pastel-lavender border-purple-500 ring-4 ring-purple-200'
                      : 'bg-white border-slate-200 hover:border-purple-300'
                }`}
              >
                <VisualIllustration name={p.leftIllustration} size={50} />
                <span className="font-extrabold text-lg text-slate-800">{p.leftLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Right Column */}
        <div className="space-y-3">
          {rightOrder.map((p) => {
            const done = matchedIds.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                disabled={done}
                onClick={() => handleRightTap(p.id)}
                className={`w-full p-3.5 rounded-2xl border-2 flex items-center gap-3 transition ${
                  done
                    ? 'bg-pastel-mint/70 border-emerald-300 opacity-75'
                    : selectedLeft
                      ? 'bg-white border-sky-300 hover:bg-pastel-blue/50'
                      : 'bg-white border-slate-200'
                }`}
              >
                <VisualIllustration name={p.rightIllustration} size={50} />
                <span className="font-extrabold text-lg text-slate-800">{p.rightLabel}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const SentenceBuilderInner: React.FC<
  Props & { speak: (t: string) => void; chime: (k: 'success' | 'tap' | 'tryAgain') => void }
> = ({ activity, onComplete, onShowHint, hintVisible, speak, chime }) => {
  const cfg = activity.sentenceConfig!;
  const [chosen, setChosen] = useState<Array<{ tile: string; idx: number }>>([]);
  const [attempts, setAttempts] = useState(0);
  const [nudge, setNudge] = useState('');

  useEffect(() => {
    setChosen([]);
    setAttempts(0);
    setNudge('');
  }, [activity.id]);

  const usedIndices = new Set(chosen.map((c) => c.idx));

  const handleTileTap = (tile: string, idx: number) => {
    if (usedIndices.has(idx)) return;
    chime('tap');
    speak(tile);
    const next = [...chosen, { tile, idx }];
    setChosen(next);
    setNudge('');

    if (next.length === cfg.targetWords.length) {
      const nextAttempts = attempts + 1;
      setAttempts(nextAttempts);
      const built = next.map((c) => c.tile).join(' ');
      const target = cfg.targetWords.join(' ');
      if (built === target) {
        chime('success');
        speak(activity.encouragementText);
        onComplete({ isCorrect: true, attemptsUsed: nextAttempts, hintUsed: hintVisible });
      } else {
        chime('tryAgain');
        setNudge("Almost! Tap 'Clear' and check the first tile.");
        speak("Almost! Let's check the order together.");
        if (nextAttempts >= 2) onShowHint();
      }
    }
  };

  return (
    <div className="space-y-6 text-center">
      <div className="flex flex-col items-center gap-3">
        <VisualIllustration name={cfg.illustration} size={84} />
        <p className="text-xl font-extrabold text-slate-800">{cfg.prompt}</p>
      </div>

      {/* Answer Slots */}
      <div className="flex flex-wrap justify-center gap-3 min-h-[76px] bg-pastel-cream rounded-3xl p-4 border-2 border-purple-100">
        {cfg.targetWords.map((_, slotIdx) => {
          const item = chosen[slotIdx];
          return (
            <div
              key={slotIdx}
              className={`min-w-[68px] h-14 px-4 rounded-2xl border-2 flex items-center justify-center text-2xl font-extrabold ${
                item
                  ? 'bg-pastel-lavender border-purple-400 text-purple-950'
                  : 'bg-white border-dashed border-slate-300 text-slate-300'
              }`}
            >
              {item ? item.tile : '?'}
            </div>
          );
        })}
      </div>

      {nudge && <div className="bg-pastel-peach/70 rounded-2xl p-3 font-bold text-orange-950">{nudge}</div>}

      {/* Tile Pool */}
      <div className="flex flex-wrap justify-center gap-3">
        {cfg.tilePool.map((tile, idx) => {
          const used = usedIndices.has(idx);
          return (
            <button
              key={`${tile}-${idx}`}
              type="button"
              disabled={used}
              onClick={() => handleTileTap(tile, idx)}
              className={`calm-button min-w-[74px] text-2xl font-extrabold border-2 ${
                used
                  ? 'bg-slate-100 border-slate-200 text-slate-300'
                  : 'bg-white hover:bg-pastel-blue border-sky-200 text-slate-800 shadow-soft'
              }`}
            >
              {tile}
            </button>
          );
        })}
      </div>

      {chosen.length > 0 && (
        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={() => setChosen([])}
            className="px-5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 font-bold text-slate-700"
          >
            Clear Tiles
          </button>
          <button
            type="button"
            onClick={() => speak(cfg.targetWords.join(' '))}
            className="px-5 py-2 rounded-xl bg-pastel-blue font-bold text-sky-900 flex items-center gap-1.5"
          >
            <Volume2 className="w-4 h-4" />
            <span>Hear Target</span>
          </button>
        </div>
      )}
    </div>
  );
};
