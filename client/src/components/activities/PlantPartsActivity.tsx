import React, { useState } from 'react';
import { ActivityPayload } from '../../../../shared/types';
import { useAccessibility } from '../../context/AccessibilityContext';
import { localizeText } from '../../i18n/contentHi';
import { t } from '../../i18n/translations';

interface PlantPartsActivityProps {
  activity: ActivityPayload;
  onComplete: (result: { isCorrect: boolean; attemptsUsed: number; hintUsed: boolean }) => void;
  onShowHint: () => void;
  hintVisible: boolean;
}

type PartName = 'roots' | 'stem' | 'leaves' | 'flower';

export const PlantPartsActivity: React.FC<PlantPartsActivityProps> = ({
  activity,
  onComplete,
  onShowHint,
  hintVisible,
}) => {
  const cfg = activity.plantPartsConfig!;
  const { settings, speak, chime } = useAccessibility();
  const [attempts, setAttempts] = useState(0);
  const [selectedFact, setSelectedFact] = useState('');
  const [completed, setCompleted] = useState(false);

  const handlePartClick = (part: PartName) => {
    if (completed) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    const fact = cfg.partFacts[part];
    setSelectedFact(fact);

    if (part === cfg.targetPart) {
      setCompleted(true);
      chime('success');
      speak(`${activity.encouragementText} ${fact}`);
      onComplete({ isCorrect: true, attemptsUsed: nextAttempts, hintUsed: hintVisible });
    } else {
      chime('tryAgain');
      speak(`${t(settings.language, 'tryAnotherMatch')} ${localizeText(fact, settings.language)}`);
      if (nextAttempts >= 2) onShowHint();
    }
  };

  return (
    <div className="space-y-5 text-center">
      <p className="text-xl font-extrabold text-slate-800">{cfg.prompt}</p>

      <div className="flex flex-col md:flex-row items-center justify-center gap-6 bg-pastel-cream rounded-3xl p-6 border-2 border-emerald-100">
        <svg
          width="260"
          height="300"
          viewBox="0 0 260 300"
          className="select-none"
          aria-label="Interactive plant diagram with flower, leaves, stem, and roots"
        >
          {/* Sky & Soil */}
          <rect x="0" y="0" width="260" height="220" rx="20" fill="#EBF8FF" />
          <rect x="0" y="215" width="260" height="85" rx="14" fill="#D6B588" />
          <circle cx="42" cy="40" r="20" fill="#FDE047" />

          {/* Stem */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Stem"
            onClick={() => handlePartClick('stem')}
            onKeyDown={(e) => e.key === 'Enter' && handlePartClick('stem')}
            className="cursor-pointer hover:opacity-80"
          >
            <rect x="122" y="88" width="16" height="130" rx="8" fill="#22C55E" stroke="#15803D" strokeWidth="3" />
          </g>

          {/* Leaves */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Leaves"
            onClick={() => handlePartClick('leaves')}
            onKeyDown={(e) => e.key === 'Enter' && handlePartClick('leaves')}
            className="cursor-pointer hover:opacity-85"
          >
            <path
              d="M124 145 C80 120 65 150 92 170 C108 180 124 165 124 145 Z"
              fill="#4ADE80"
              stroke="#15803D"
              strokeWidth="3"
            />
            <path
              d="M136 130 C180 105 195 135 168 155 C152 165 136 150 136 130 Z"
              fill="#4ADE80"
              stroke="#15803D"
              strokeWidth="3"
            />
          </g>

          {/* Flower */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Flower"
            onClick={() => handlePartClick('flower')}
            onKeyDown={(e) => e.key === 'Enter' && handlePartClick('flower')}
            className="cursor-pointer hover:opacity-90"
          >
            <circle cx="130" cy="45" r="18" fill="#F9A8D4" stroke="#DB2777" strokeWidth="2.5" />
            <circle cx="103" cy="65" r="18" fill="#F9A8D4" stroke="#DB2777" strokeWidth="2.5" />
            <circle cx="157" cy="65" r="18" fill="#F9A8D4" stroke="#DB2777" strokeWidth="2.5" />
            <circle cx="114" cy="90" r="17" fill="#F9A8D4" stroke="#DB2777" strokeWidth="2.5" />
            <circle cx="146" cy="90" r="17" fill="#F9A8D4" stroke="#DB2777" strokeWidth="2.5" />
            <circle cx="130" cy="68" r="16" fill="#FDE047" stroke="#CA8A04" strokeWidth="2.5" />
          </g>

          {/* Roots */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Roots"
            onClick={() => handlePartClick('roots')}
            onKeyDown={(e) => e.key === 'Enter' && handlePartClick('roots')}
            className="cursor-pointer hover:opacity-80"
          >
            <rect x="75" y="218" width="110" height="72" fill="transparent" />
            <path d="M130 218 Q115 245 92 272" stroke="#78350F" strokeWidth="5" fill="none" strokeLinecap="round" />
            <path d="M130 218 Q130 252 128 282" stroke="#78350F" strokeWidth="5" fill="none" strokeLinecap="round" />
            <path d="M130 218 Q148 245 168 272" stroke="#78350F" strokeWidth="5" fill="none" strokeLinecap="round" />
            <path d="M110 245 Q102 256 96 260" stroke="#78350F" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <path d="M150 245 Q160 256 168 258" stroke="#78350F" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          </g>
        </svg>

        {/* Accessible button fallback alongside clicking directly on the plant */}
        <div className="grid grid-cols-2 gap-3 w-full max-w-xs">
          {(['flower', 'leaves', 'stem', 'roots'] as PartName[]).map((part) => (
            <button
              key={part}
              type="button"
              onClick={() => handlePartClick(part)}
              className="calm-button bg-white hover:bg-pastel-mint border-2 border-emerald-200 text-emerald-950 capitalize text-lg"
            >
              {t(settings.language, `part_${part}`)}
            </button>
          ))}
        </div>
      </div>

      {selectedFact && (
        <div className="bg-pastel-blue/60 border border-sky-200 rounded-2xl p-4 font-bold text-sky-950">
          {selectedFact}
        </div>
      )}
    </div>
  );
};
