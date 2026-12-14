import React from 'react';
import { motion } from 'framer-motion';
import { Volume2 } from 'lucide-react';
import { MascotId } from '../../../../shared/types';
import { useAccessibility } from '../../context/AccessibilityContext';

export const MASCOT_INFO: Record<MascotId, { name: string; color: string; greeting: string }> = {
  pip: { name: 'Pip the Owl', color: '#E6E0F8', greeting: 'Hoo-ray! Ready to learn gently together?' },
  coco: { name: 'Coco the Bunny', color: '#FADADD', greeting: 'Hop along! Let us explore something fun!' },
  bubu: { name: 'Bubu the Bear', color: '#FFE5D4', greeting: 'Warm bear hugs! Take your time and shine!' },
  sunny: { name: 'Sunny the Star', color: '#D6ECFA', greeting: 'You shine bright every single day!' },
};

interface MascotProps {
  mascotId?: MascotId;
  message?: string;
  mood?: 'happy' | 'cheering' | 'thinking';
  size?: 'sm' | 'md' | 'lg';
}

export const Mascot: React.FC<MascotProps> = ({
  mascotId = 'pip',
  message,
  mood = 'happy',
  size = 'md',
}) => {
  const { settings, speak } = useAccessibility();
  const px = size === 'sm' ? 68 : size === 'lg' ? 118 : 88;

  const renderSvg = () => {
    if (mascotId === 'coco') {
      return (
        <svg width={px} height={px} viewBox="0 0 120 120" aria-label="Coco the Bunny mascot">
          <ellipse cx="42" cy="28" rx="11" ry="24" fill="#FADADD" stroke="#E89EB0" strokeWidth="3" />
          <ellipse cx="78" cy="28" rx="11" ry="24" fill="#FADADD" stroke="#E89EB0" strokeWidth="3" />
          <ellipse cx="42" cy="28" rx="5" ry="15" fill="#FDECEF" />
          <ellipse cx="78" cy="28" rx="5" ry="15" fill="#FDECEF" />
          <circle cx="60" cy="70" r="36" fill="#FFF5F7" stroke="#E89EB0" strokeWidth="3" />
          <circle cx="46" cy="66" r="4.5" fill="#334155" />
          <circle cx="74" cy="66" r="4.5" fill="#334155" />
          <circle cx="38" cy="76" r="6" fill="#FBB6CE" opacity="0.7" />
          <circle cx="82" cy="76" r="6" fill="#FBB6CE" opacity="0.7" />
          <polygon points="56,74 64,74 60,79" fill="#F472B6" />
          <path
            d={mood === 'cheering' ? 'M50 84 Q60 94 70 84' : 'M52 84 Q60 90 68 84'}
            fill="none"
            stroke="#334155"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      );
    }

    if (mascotId === 'bubu') {
      return (
        <svg width={px} height={px} viewBox="0 0 120 120" aria-label="Bubu the Bear mascot">
          <circle cx="32" cy="36" r="14" fill="#F6C8A5" stroke="#D99B6C" strokeWidth="3" />
          <circle cx="88" cy="36" r="14" fill="#F6C8A5" stroke="#D99B6C" strokeWidth="3" />
          <circle cx="60" cy="66" r="38" fill="#FFE5D4" stroke="#D99B6C" strokeWidth="3" />
          <ellipse cx="60" cy="77" rx="16" ry="12" fill="#FFFDF7" />
          <circle cx="45" cy="60" r="4.5" fill="#334155" />
          <circle cx="75" cy="60" r="4.5" fill="#334155" />
          <ellipse cx="60" cy="73" rx="6" ry="4" fill="#6B4F3B" />
          <path d="M53 81 Q60 87 67 81" fill="none" stroke="#334155" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    }

    if (mascotId === 'sunny') {
      return (
        <svg width={px} height={px} viewBox="0 0 120 120" aria-label="Sunny the Star mascot">
          <polygon
            points="60,12 73,42 106,45 81,67 88,99 60,82 32,99 39,67 14,45 47,42"
            fill="#FDE68A"
            stroke="#F59E0B"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle cx="50" cy="58" r="4" fill="#334155" />
          <circle cx="70" cy="58" r="4" fill="#334155" />
          <circle cx="42" cy="65" r="5" fill="#FCA5A5" opacity="0.6" />
          <circle cx="78" cy="65" r="5" fill="#FCA5A5" opacity="0.6" />
          <path d="M51 69 Q60 77 69 69" fill="none" stroke="#334155" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    }

    // Default: Pip the Owl
    return (
      <svg width={px} height={px} viewBox="0 0 120 120" aria-label="Pip the Owl mascot">
        <path d="M28 40 L38 22 L50 34 Z" fill="#C4B5FD" stroke="#8B5CF6" strokeWidth="2.5" />
        <path d="M92 40 L82 22 L70 34 Z" fill="#C4B5FD" stroke="#8B5CF6" strokeWidth="2.5" />
        <ellipse cx="60" cy="68" rx="38" ry="36" fill="#E6E0F8" stroke="#8B5CF6" strokeWidth="3" />
        <ellipse cx="60" cy="82" rx="22" ry="18" fill="#FFFDF7" />
        <circle cx="45" cy="56" r="12" fill="#FFFFFF" stroke="#8B5CF6" strokeWidth="2.5" />
        <circle cx="75" cy="56" r="12" fill="#FFFFFF" stroke="#8B5CF6" strokeWidth="2.5" />
        <circle cx="46" cy="56" r="5" fill="#1E293B" />
        <circle cx="74" cy="56" r="5" fill="#1E293B" />
        <circle cx="48" cy="54" r="1.8" fill="#FFFFFF" />
        <circle cx="76" cy="54" r="1.8" fill="#FFFFFF" />
        <polygon points="55,64 65,64 60,72" fill="#F59E0B" />
        <path d="M22 68 Q14 78 24 88" fill="none" stroke="#8B5CF6" strokeWidth="3" strokeLinecap="round" />
        <path d="M98 68 Q106 78 96 88" fill="none" stroke="#8B5CF6" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  };

  return (
    <div className="flex items-center gap-4">
      <motion.div
        animate={
          settings.reducedMotion
            ? undefined
            : mood === 'cheering'
              ? { y: [0, -8, 0], rotate: [-2, 2, -2, 0] }
              : { y: [0, -4, 0] }
        }
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        className="shrink-0"
      >
        {renderSvg()}
      </motion.div>

      {message && (
        <div className="relative bg-white/95 border-2 border-purple-200 rounded-3xl px-5 py-3.5 shadow-soft max-w-xl flex items-center gap-3">
          <p className="text-base md:text-lg font-semibold text-slate-700 leading-snug">{message}</p>
          <button
            type="button"
            onClick={() => speak(message)}
            aria-label="Listen to mascot"
            className="shrink-0 w-10 h-10 rounded-full bg-pastel-lavender hover:bg-purple-200 flex items-center justify-center text-purple-800 transition"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
};
