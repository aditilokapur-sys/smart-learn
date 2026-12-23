import React, { useEffect, useState } from 'react';
import { RotateCcw, Volume2 } from 'lucide-react';
import { ActivityPayload, LanguageCode } from '../../../../shared/types';
import { useAccessibility } from '../../context/AccessibilityContext';
import { localizeText } from '../../i18n/contentHi';
import { t } from '../../i18n/translations';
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
  const { settings, speak, playClip, chime } = useAccessibility();

  if (activity.type === 'drag_sort' && activity.dragSortConfig) {
    return (
      <DragSortInner
        activity={activity}
        onComplete={onComplete}
        onShowHint={onShowHint}
        hintVisible={hintVisible}
        speak={speak}
        chime={chime}
        lang={settings.language}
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
        playClip={playClip}
        chime={chime}
        lang={settings.language}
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
  Props & {
    speak: (t: string) => void;
    chime: (k: 'success' | 'tap' | 'tryAgain') => void;
    lang: LanguageCode;
  }
> = ({ activity, onComplete, onShowHint, hintVisible, speak, chime, lang }) => {
  const cfg = activity.dragSortConfig!;
  const [placed, setPlaced] = useState<Record<string, string>>({});
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [nudge, setNudge] = useState('');
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    setPlaced({});
    setSelectedItem(null);
    setAttempts(0);
    setNudge('');
    setCompleted(false);
  }, [activity.id]);

  const unplaced = cfg.items.filter((i) => !placed[i.id]);

  const tryPlaceItem = (itemId: string, zoneId: string) => {
    if (completed) return;
    const item = cfg.items.find((i) => i.id === itemId);
    if (!item || placed[item.id]) return;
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
        setCompleted(true);
        chime('success');
        speak(activity.encouragementText);
        onComplete({ isCorrect: true, attemptsUsed: Math.max(1, nextAttempts - cfg.items.length + 1), hintUsed: hintVisible });
      }
    } else {
      chime('tryAgain');
      const tryMsg = t(lang, 'tryOtherBasket');
      setNudge(tryMsg);
      speak(tryMsg);
      if (nextAttempts >= 3) onShowHint();
    }
  };

  return (
    <div className="space-y-6">
      <p className="text-center text-lg font-extrabold text-slate-700">{cfg.prompt}</p>
      <p className="text-center text-xs font-bold text-slate-500">
        {t(lang, 'dragOrTapTip')}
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
          <div className="text-emerald-700 font-extrabold py-6">{t(lang, 'allSorted')}</div>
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
  Props & {
    speak: (t: string) => void;
    playClip: (src: string, volume?: number) => Promise<{ ok: boolean; error?: string }>;
    chime: (k: 'success' | 'tap' | 'tryAgain') => void;
    lang: LanguageCode;
  }
> = ({ activity, onComplete, onShowHint, hintVisible, speak, playClip, chime, lang }) => {
  const cfg = activity.matchPairsConfig!;
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [nudge, setNudge] = useState('');
  const [audioError, setAudioError] = useState('');
  const [playingSoundId, setPlayingSoundId] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);
  const [rightOrder, setRightOrder] = useState(() =>
    [...cfg.pairs].sort((a, b) => a.rightLabel.localeCompare(b.rightLabel))
  );

  useEffect(() => {
    setSelectedLeft(null);
    setMatchedIds([]);
    setAttempts(0);
    setNudge('');
    setAudioError('');
    setPlayingSoundId(null);
    setCompleted(false);
    setRightOrder([...cfg.pairs].sort((a, b) => a.rightLabel.localeCompare(b.rightLabel)));
  }, [activity.id]);

  const playPairAudio = async (pair: (typeof cfg.pairs)[number]) => {
    if (!pair.soundAudio) return;
    setAudioError('');
    setPlayingSoundId(pair.id);
    const res = await playClip(pair.soundAudio, 0.9);
    setPlayingSoundId(null);
    if (!res.ok) {
      setAudioError(t(lang, 'audioErrorNotice'));
    }
  };

  const handleRightTap = async (pairId: string) => {
    if (completed || matchedIds.includes(pairId)) return;
    const tappedPair = cfg.pairs.find((p) => p.id === pairId);
    if (!tappedPair) return;

    // Always play the real animal sound immediately when the sound option is pressed
    if (tappedPair.soundAudio) {
      await playPairAudio(tappedPair);
    }

    if (!selectedLeft) {
      if (!tappedPair.soundAudio) {
        chime('tap');
        speak(tappedPair.rightLabel);
      }
      setNudge(t(lang, 'tapAnimalFirst'));
      return;
    }

    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (selectedLeft === pairId) {
      chime('tap');
      if (!tappedPair.soundAudio) {
        speak(tappedPair.speakText);
      }
      const nextMatched = [...matchedIds, pairId];
      setMatchedIds(nextMatched);
      setSelectedLeft(null);
      setNudge('');

      if (nextMatched.length === cfg.pairs.length) {
        setCompleted(true);
        chime('success');
        setTimeout(() => {
          speak(activity.encouragementText);
        }, tappedPair.soundAudio ? 900 : 100);
        onComplete({
          isCorrect: true,
          attemptsUsed: Math.max(1, nextAttempts - cfg.pairs.length + 1),
          hintUsed: hintVisible,
        });
      }
    } else {
      chime('tryAgain');
      const tryMsg =
        nextAttempts % 2 === 0
          ? localizeText('Every mistake helps you learn something new!', lang)
          : t(lang, 'tryAnotherMatch');
      setNudge(tryMsg);
      if (!tappedPair.soundAudio) {
        speak(tryMsg);
      }
      setSelectedLeft(null);
      if (nextAttempts >= cfg.pairs.length + 2) onShowHint();
    }
  };

  return (
    <div className="space-y-5">
      <p className="text-center text-lg font-extrabold text-slate-700">{cfg.prompt}</p>

      {audioError && (
        <div
          role="alert"
          className="bg-rose-50 border-2 border-rose-200 rounded-2xl p-3 font-bold text-rose-900 max-w-2xl mx-auto text-center text-sm"
        >
          {audioError}
        </div>
      )}

      {nudge && (
        <div className="bg-pastel-peach/70 border border-orange-200 rounded-2xl p-3 text-center font-bold text-orange-950 max-w-2xl mx-auto">
          {nudge}
        </div>
      )}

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
                disabled={done || completed}
                onClick={() => {
                  chime('tap');
                  setSelectedLeft(p.id);
                  setNudge('');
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
            const isPlaying = playingSoundId === p.id;
            return (
              <div key={p.id} className="flex items-stretch gap-2">
                <button
                  type="button"
                  disabled={done || completed}
                  onClick={() => handleRightTap(p.id)}
                  className={`flex-1 p-3.5 rounded-2xl border-2 flex items-center gap-3 transition ${
                    done
                      ? 'bg-pastel-mint/70 border-emerald-300 opacity-75'
                      : isPlaying
                        ? 'bg-pastel-blue border-sky-500 ring-4 ring-sky-200'
                        : selectedLeft
                          ? 'bg-white border-sky-300 hover:bg-pastel-blue/50'
                          : 'bg-white border-slate-200 hover:border-sky-300'
                  }`}
                >
                  <VisualIllustration name={p.rightIllustration} size={50} />
                  <span className="font-extrabold text-lg text-slate-800">{p.rightLabel}</span>
                </button>

                {p.soundAudio && (
                  <button
                    type="button"
                    aria-label={`${t(lang, 'replaySound')} ${p.rightLabel}`}
                    title={t(lang, 'replaySound')}
                    onClick={() => playPairAudio(p)}
                    className={`px-3 rounded-2xl border-2 flex items-center justify-center transition ${
                      isPlaying
                        ? 'bg-indigo-600 text-white border-indigo-700'
                        : 'bg-pastel-lavender hover:bg-purple-200 text-purple-950 border-purple-200'
                    }`}
                  >
                    {isPlaying ? <Volume2 className="w-5 h-5 animate-pulse" /> : <RotateCcw className="w-4 h-4" />}
                  </button>
                )}
              </div>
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
  const { settings } = useAccessibility();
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
        const msg = t(settings.language, 'tryAgainOrder');
        setNudge(msg);
        speak(msg);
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
            {t(settings.language, 'clearTiles')}
          </button>
          <button
            type="button"
            onClick={() => speak(cfg.targetWords.join(' '))}
            className="px-5 py-2 rounded-xl bg-pastel-blue font-bold text-sky-900 flex items-center gap-1.5"
          >
            <Volume2 className="w-4 h-4" />
            <span>{t(settings.language, 'hearTarget')}</span>
          </button>
        </div>
      )}
    </div>
  );
};
