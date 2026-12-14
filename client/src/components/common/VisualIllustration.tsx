import React from 'react';

interface VisualIllustrationProps {
  name: string;
  size?: number;
  className?: string;
}

export const VisualIllustration: React.FC<VisualIllustrationProps> = ({
  name,
  size = 64,
  className = '',
}) => {
  // Handle numeric & letter badges cleanly
  if (name.startsWith('num_')) {
    const val = name.replace('num_', '');
    return (
      <div
        style={{ width: size, height: size }}
        className={`rounded-2xl bg-pastel-blue border-2 border-sky-300 flex items-center justify-center font-extrabold text-sky-900 select-none ${className}`}
      >
        <span style={{ fontSize: Math.max(18, size * 0.42) }}>{val}</span>
      </div>
    );
  }

  if (name.startsWith('letter_')) {
    const ch = name.replace('letter_', '');
    const isUpper = ch === ch.toUpperCase();
    return (
      <div
        style={{ width: size, height: size }}
        className={`rounded-2xl ${
          isUpper ? 'bg-pastel-pink border-rose-300 text-rose-900' : 'bg-pastel-lavender border-purple-300 text-purple-900'
        } border-2 flex items-center justify-center font-extrabold select-none ${className}`}
      >
        <span style={{ fontSize: Math.max(20, size * 0.48) }}>{ch}</span>
      </div>
    );
  }

  if (name === 'group_2_stars' || name === 'group_4_balls' || name === 'group_5_flowers') {
    const count = name.includes('2') ? 2 : name.includes('4') ? 4 : 5;
    const item = name.includes('stars') ? '⭐' : name.includes('balls') ? '⚽' : '🌸';
    return (
      <div
        style={{ minWidth: size, minHeight: size }}
        className={`rounded-2xl bg-pastel-cream border-2 border-amber-200 px-2 py-1 flex flex-wrap items-center justify-center gap-1 ${className}`}
      >
        {Array.from({ length: count }).map((_, i) => (
          <span key={i} className="text-lg leading-none">
            {item}
          </span>
        ))}
      </div>
    );
  }

  const renderSvg = () => {
    switch (name) {
      case 'apple':
      case 'add_apples':
      case 'counting_apples':
        return (
          <svg width={size} height={size} viewBox="0 0 80 80">
            <path d="M40 20 C40 12 48 10 52 14 C48 20 44 21 40 20 Z" fill="#68D391" />
            <path d="M40 22 L40 13" stroke="#744210" strokeWidth="3.5" strokeLinecap="round" />
            <path
              d="M40 24 C26 18 14 28 16 45 C18 61 30 68 40 65 C50 68 62 61 64 45 C66 28 54 18 40 24 Z"
              fill="#FC8181"
              stroke="#E53E3E"
              strokeWidth="2.5"
            />
            <ellipse cx="28" cy="36" rx="4" ry="8" fill="#FEB2B2" opacity="0.7" transform="rotate(-18 28 36)" />
          </svg>
        );
      case 'banana':
        return (
          <svg width={size} height={size} viewBox="0 0 80 80">
            <path
              d="M18 52 C28 66 56 62 64 26 C66 19 60 16 57 20 C50 45 32 50 21 44 C17 42 14 47 18 52 Z"
              fill="#FDE047"
              stroke="#CA8A04"
              strokeWidth="2.5"
            />
          </svg>
        );
      case 'orange':
        return (
          <svg width={size} height={size} viewBox="0 0 80 80">
            <circle cx="40" cy="43" r="23" fill="#FDBA74" stroke="#EA580C" strokeWidth="2.5" />
            <path d="M40 20 L42 13" stroke="#15803D" strokeWidth="3" strokeLinecap="round" />
            <ellipse cx="48" cy="17" rx="7" ry="4" fill="#4ADE80" />
          </svg>
        );
      case 'strawberry':
        return (
          <svg width={size} height={size} viewBox="0 0 80 80">
            <path d="M22 30 C18 48 32 66 40 67 C48 66 62 48 58 30 C54 22 26 22 22 30 Z" fill="#FB7185" stroke="#E11D48" strokeWidth="2.5" />
            <path d="M26 26 L40 17 L54 26 L40 23 Z" fill="#4ADE80" stroke="#16A34A" strokeWidth="2" />
            <circle cx="33" cy="39" r="2" fill="#FEF08A" />
            <circle cx="45" cy="39" r="2" fill="#FEF08A" />
            <circle cx="39" cy="50" r="2" fill="#FEF08A" />
          </svg>
        );
      case 'grapes':
        return (
          <svg width={size} height={size} viewBox="0 0 80 80">
            <path d="M40 16 L40 25" stroke="#15803D" strokeWidth="3" />
            {[
              [31, 32],
              [41, 32],
              [50, 32],
              [35, 43],
              [45, 43],
              [40, 54],
            ].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="8" fill="#C084FC" stroke="#7E22CE" strokeWidth="2" />
            ))}
          </svg>
        );
      case 'carrot':
        return (
          <svg width={size} height={size} viewBox="0 0 80 80">
            <path d="M35 22 L30 10 M40 22 L40 8 M45 22 L50 10" stroke="#22C55E" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M28 24 L52 24 L40 68 Z" fill="#FB923C" stroke="#C2410C" strokeWidth="2.5" strokeLinejoin="round" />
          </svg>
        );
      case 'broccoli':
        return (
          <svg width={size} height={size} viewBox="0 0 80 80">
            <rect x="34" y="42" width="12" height="24" rx="4" fill="#86EFAC" stroke="#16A34A" strokeWidth="2" />
            <circle cx="28" cy="34" r="12" fill="#4ADE80" stroke="#15803D" strokeWidth="2" />
            <circle cx="52" cy="34" r="12" fill="#4ADE80" stroke="#15803D" strokeWidth="2" />
            <circle cx="40" cy="24" r="14" fill="#22C55E" stroke="#15803D" strokeWidth="2" />
          </svg>
        );
      case 'cookie':
      case 'sub_cookies':
        return (
          <svg width={size} height={size} viewBox="0 0 80 80">
            <circle cx="40" cy="40" r="24" fill="#F3D2A2" stroke="#B7791F" strokeWidth="2.5" />
            <circle cx="31" cy="33" r="3.5" fill="#6B4F3B" />
            <circle cx="48" cy="32" r="3.5" fill="#6B4F3B" />
            <circle cx="36" cy="48" r="3.5" fill="#6B4F3B" />
            <circle cx="50" cy="47" r="3" fill="#6B4F3B" />
          </svg>
        );
      case 'duck':
        return (
          <svg width={size} height={size} viewBox="0 0 80 80">
            <ellipse cx="38" cy="49" rx="20" ry="15" fill="#FDE047" stroke="#CA8A04" strokeWidth="2.5" />
            <circle cx="48" cy="30" r="12" fill="#FDE047" stroke="#CA8A04" strokeWidth="2.5" />
            <polygon points="58,28 69,32 58,36" fill="#FB923C" />
            <circle cx="50" cy="27" r="2.2" fill="#1E293B" />
          </svg>
        );
      case 'bird':
        return (
          <svg width={size} height={size} viewBox="0 0 80 80">
            <ellipse cx="38" cy="46" rx="18" ry="14" fill="#7DD3FC" stroke="#0284C7" strokeWidth="2.5" />
            <circle cx="50" cy="31" r="11" fill="#7DD3FC" stroke="#0284C7" strokeWidth="2.5" />
            <path d="M24 44 Q35 34 45 48" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2" />
            <polygon points="60,29 70,32 60,35" fill="#F59E0B" />
            <circle cx="52" cy="29" r="2" fill="#1E293B" />
          </svg>
        );
      case 'balloon':
        return (
          <svg width={size} height={size} viewBox="0 0 80 80">
            <ellipse cx="40" cy="32" rx="18" ry="22" fill="#F9A8D4" stroke="#DB2777" strokeWidth="2.5" />
            <path d="M40 54 Q37 64 43 72" fill="none" stroke="#64748B" strokeWidth="2" />
          </svg>
        );
      case 'star':
      case 'equal_groups':
        return (
          <svg width={size} height={size} viewBox="0 0 80 80">
            <polygon
              points="40,10 49,30 70,32 54,46 59,67 40,56 21,67 26,46 10,32 31,30"
              fill="#FDE047"
              stroke="#EAB308"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          </svg>
        );
      case 'sun':
        return (
          <svg width={size} height={size} viewBox="0 0 80 80">
            <circle cx="40" cy="40" r="18" fill="#FDE047" stroke="#F59E0B" strokeWidth="2.5" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line
                key={deg}
                x1="40"
                y1="10"
                x2="40"
                y2="17"
                stroke="#F59E0B"
                strokeWidth="3"
                strokeLinecap="round"
                transform={`rotate(${deg} 40 40)`}
              />
            ))}
          </svg>
        );
      case 'moon_stars':
        return (
          <svg width={size} height={size} viewBox="0 0 80 80">
            <rect x="10" y="10" width="60" height="60" rx="16" fill="#312E81" />
            <path d="M46 22 A16 16 0 1 0 56 50 A12 12 0 1 1 46 22 Z" fill="#FDE68A" />
            <circle cx="56" cy="26" r="2.5" fill="#FEF08A" />
            <circle cx="24" cy="28" r="2" fill="#FEF08A" />
          </svg>
        );
      case 'plant_full':
      case 'tree':
        return (
          <svg width={size} height={size} viewBox="0 0 80 80">
            <rect x="35" y="45" width="10" height="24" rx="3" fill="#B7791F" />
            <circle cx="40" cy="30" r="20" fill="#86EFAC" stroke="#16A34A" strokeWidth="2.5" />
            <circle cx="27" cy="37" r="12" fill="#4ADE80" stroke="#16A34A" strokeWidth="2" />
            <circle cx="53" cy="37" r="12" fill="#4ADE80" stroke="#16A34A" strokeWidth="2" />
          </svg>
        );
      case 'clock_circle':
      case 'shape_circle':
        return (
          <svg width={size} height={size} viewBox="0 0 80 80">
            <circle cx="40" cy="40" r="24" fill="#DBEAFE" stroke="#2563EB" strokeWidth="3" />
            {name === 'clock_circle' && (
              <>
                <line x1="40" y1="40" x2="40" y2="25" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
                <line x1="40" y1="40" x2="27" y2="40" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
              </>
            )}
          </svg>
        );
      case 'shape_square':
      case 'window_square':
        return (
          <svg width={size} height={size} viewBox="0 0 80 80">
            <rect x="18" y="18" width="44" height="44" rx="6" fill="#E9D5FF" stroke="#7E22CE" strokeWidth="3" />
            {name === 'window_square' && (
              <>
                <line x1="40" y1="18" x2="40" y2="62" stroke="#7E22CE" strokeWidth="2.5" />
                <line x1="18" y1="40" x2="62" y2="40" stroke="#7E22CE" strokeWidth="2.5" />
              </>
            )}
          </svg>
        );
      case 'shape_triangle':
      case 'tent_triangle':
      case 'pizza_triangle':
        return (
          <svg width={size} height={size} viewBox="0 0 80 80">
            <polygon points="40,14 66,62 14,62" fill="#FED7AA" stroke="#EA580C" strokeWidth="3" strokeLinejoin="round" />
          </svg>
        );
      case 'shapes_group':
        return (
          <svg width={size} height={size} viewBox="0 0 80 80">
            <circle cx="24" cy="28" r="12" fill="#93C5FD" stroke="#2563EB" strokeWidth="2" />
            <rect x="42" y="16" width="22" height="22" rx="4" fill="#F9A8D4" stroke="#DB2777" strokeWidth="2" />
            <polygon points="40,42 58,68 22,68" fill="#86EFAC" stroke="#16A34A" strokeWidth="2" />
          </svg>
        );
      case 'abc_blocks':
        return (
          <svg width={size} height={size} viewBox="0 0 80 80">
            <rect x="12" y="28" width="26" height="26" rx="6" fill="#FBCFE8" stroke="#DB2777" strokeWidth="2.5" />
            <text x="25" y="47" textAnchor="middle" fontSize="16" fontWeight="bold" fill="#831843">A</text>
            <rect x="42" y="22" width="26" height="26" rx="6" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2.5" />
            <text x="55" y="41" textAnchor="middle" fontSize="16" fontWeight="bold" fill="#0C4A6E">B</text>
          </svg>
        );
      case 'bin_green':
      case 'recycle_bins':
        return (
          <svg width={size} height={size} viewBox="0 0 80 80">
            <rect x="20" y="24" width="40" height="44" rx="8" fill="#86EFAC" stroke="#15803D" strokeWidth="2.5" />
            <rect x="16" y="18" width="48" height="8" rx="4" fill="#4ADE80" stroke="#15803D" strokeWidth="2" />
            <text x="40" y="51" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#14532D">WET</text>
          </svg>
        );
      case 'bin_blue':
        return (
          <svg width={size} height={size} viewBox="0 0 80 80">
            <rect x="20" y="24" width="40" height="44" rx="8" fill="#93C5FD" stroke="#1D4ED8" strokeWidth="2.5" />
            <rect x="16" y="18" width="48" height="8" rx="4" fill="#60A5FA" stroke="#1D4ED8" strokeWidth="2" />
            <text x="40" y="51" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1E3A8A">DRY</text>
          </svg>
        );
      case 'doctor':
        return <EmojiBadge size={size} emoji="👩‍⚕️" bg="#E6E0F8" />;
      case 'teacher':
        return <EmojiBadge size={size} emoji="👩‍🏫" bg="#D6ECFA" />;
      case 'farmer':
        return <EmojiBadge size={size} emoji="👨‍🌾" bg="#D7F5E9" />;
      case 'firefighter':
        return <EmojiBadge size={size} emoji="🧑‍🚒" bg="#FFE5D4" />;
      case 'firetruck':
        return <EmojiBadge size={size} emoji="🚒" bg="#FADADD" />;
      case 'stethoscope':
        return <EmojiBadge size={size} emoji="🩺" bg="#E6E0F8" />;
      case 'watering_can':
        return <EmojiBadge size={size} emoji="🚿" bg="#D7F5E9" />;
      case 'cat':
        return <EmojiBadge size={size} emoji="🐱" bg="#FADADD" />;
      case 'dog':
        return <EmojiBadge size={size} emoji="🐶" bg="#FFE5D4" />;
      case 'cow':
        return <EmojiBadge size={size} emoji="🐮" bg="#D7F5E9" />;
      case 'fish':
        return <EmojiBadge size={size} emoji="🐠" bg="#D6ECFA" />;
      case 'elephant':
        return <EmojiBadge size={size} emoji="🐘" bg="#E6E0F8" />;
      case 'mouse':
        return <EmojiBadge size={size} emoji="🐭" bg="#FADADD" />;
      case 'giraffe':
        return <EmojiBadge size={size} emoji="🦒" bg="#FFE5D4" />;
      case 'ladybug':
        return <EmojiBadge size={size} emoji="🐞" bg="#FADADD" />;
      case 'lion':
        return <EmojiBadge size={size} emoji="🦁" bg="#FFE5D4" />;
      case 'zebra':
        return <EmojiBadge size={size} emoji="🦓" bg="#E6E0F8" />;
      case 'bus':
        return <EmojiBadge size={size} emoji="🚌" bg="#FFE5D4" />;
      case 'car':
        return <EmojiBadge size={size} emoji="🚗" bg="#FADADD" />;
      case 'boat':
        return <EmojiBadge size={size} emoji="⛵" bg="#D6ECFA" />;
      case 'ship':
        return <EmojiBadge size={size} emoji="🚢" bg="#D6ECFA" />;
      case 'airplane':
        return <EmojiBadge size={size} emoji="✈️" bg="#D6ECFA" />;
      case 'house':
        return <EmojiBadge size={size} emoji="🏡" bg="#FFE5D4" />;
      case 'nest':
        return <EmojiBadge size={size} emoji="🪺" bg="#D7F5E9" />;
      case 'book_rect':
        return <EmojiBadge size={size} emoji="📖" bg="#D6ECFA" />;
      case 'ball':
        return <EmojiBadge size={size} emoji="⚽" bg="#D7F5E9" />;
      case 'cup':
        return <EmojiBadge size={size} emoji="🥤" bg="#D6ECFA" />;
      case 'water_drop':
        return <EmojiBadge size={size} emoji="💧" bg="#D6ECFA" />;
      case 'toothbrush':
        return <EmojiBadge size={size} emoji="🪥" bg="#D7F5E9" />;
      case 'smile_teeth':
        return <EmojiBadge size={size} emoji="😁" bg="#FFE5D4" />;
      case 'washing_hands':
        return <EmojiBadge size={size} emoji="🧼" bg="#D6ECFA" />;
      case 'eyes':
        return <EmojiBadge size={size} emoji="👀" bg="#E6E0F8" />;
      case 'ears':
        return <EmojiBadge size={size} emoji="👂" bg="#FFE5D4" />;
      case 'hands':
        return <EmojiBadge size={size} emoji="👐" bg="#D7F5E9" />;
      case 'music_note':
        return <EmojiBadge size={size} emoji="🎵" bg="#FADADD" />;
      case 'heart':
        return <EmojiBadge size={size} emoji="💖" bg="#FADADD" />;
      case 'umbrella':
        return <EmojiBadge size={size} emoji="☂️" bg="#E6E0F8" />;
      case 'sunglasses':
        return <EmojiBadge size={size} emoji="🕶️" bg="#FFE5D4" />;
      case 'sweater':
        return <EmojiBadge size={size} emoji="🧥" bg="#D6ECFA" />;
      case 'scarf':
        return <EmojiBadge size={size} emoji="🧣" bg="#FADADD" />;
      case 'sun_hat':
        return <EmojiBadge size={size} emoji="👒" bg="#FFE5D4" />;
      case 'watermelon':
        return <EmojiBadge size={size} emoji="🍉" bg="#D7F5E9" />;
      case 'snowflake':
        return <EmojiBadge size={size} emoji="❄️" bg="#D6ECFA" />;
      case 'paper_sheet':
        return <EmojiBadge size={size} emoji="📄" bg="#D6ECFA" />;
      case 'bottle':
        return <EmojiBadge size={size} emoji="🧴" bg="#D6ECFA" />;
      case 'stop_hand':
        return <EmojiBadge size={size} emoji="✋" bg="#FADADD" />;
      case 'candy':
      case 'junk_food':
        return <EmojiBadge size={size} emoji="🍬" bg="#FADADD" />;
      case 'mud':
        return <EmojiBadge size={size} emoji="💦" bg="#FFE5D4" />;
      case 'sound_wave':
        return <EmojiBadge size={size} emoji="🔊" bg="#E6E0F8" />;
      case 'basket_4':
      case 'basket_6':
        return <EmojiBadge size={size} emoji="🧺" bg="#FFE5D4" />;
      case 'box_big':
        return <EmojiBadge size={size} emoji="📦" bg="#E6E0F8" />;
      case 'box_small':
        return <EmojiBadge size={size} emoji="🎁" bg="#FFE5D4" />;
      case 'pencil_long':
        return <EmojiBadge size={size} emoji="✏️" bg="#D6ECFA" />;
      case 'pencil_short':
        return <EmojiBadge size={size} emoji="🖍️" bg="#FFE5D4" />;
      case 'pattern_blocks':
        return <EmojiBadge size={size} emoji="🧩" bg="#E6E0F8" />;
      case 'vowels_stars':
        return <EmojiBadge size={size} emoji="🔤" bg="#FADADD" />;
      case 'rainbow_vocab':
        return <EmojiBadge size={size} emoji="🌈" bg="#D6ECFA" />;
      case 'mascot_pip':
        return <EmojiBadge size={size} emoji="🦉" bg="#E6E0F8" />;
      case 'mascot_coco':
        return <EmojiBadge size={size} emoji="🐰" bg="#FADADD" />;
      case 'mascot_bubu':
        return <EmojiBadge size={size} emoji="🐻" bg="#FFE5D4" />;
      default:
        return <EmojiBadge size={size} emoji="✨" bg="#E6E0F8" />;
    }
  };

  return <div className={`inline-flex items-center justify-center shrink-0 ${className}`}>{renderSvg()}</div>;
};

const EmojiBadge: React.FC<{ size: number; emoji: string; bg: string }> = ({ size, emoji, bg }) => (
  <div
    style={{ width: size, height: size, backgroundColor: bg }}
    className="rounded-2xl border border-slate-200/80 flex items-center justify-center select-none shadow-sm"
  >
    <span style={{ fontSize: Math.max(22, size * 0.56) }} role="img" aria-hidden="true">
      {emoji}
    </span>
  </div>
);
