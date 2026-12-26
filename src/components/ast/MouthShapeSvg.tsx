import type { Phoneme } from '../../types';

interface MouthConfig {
  mouthRx: number;
  mouthRy: number;
  tongueX: number;
  tongueY: number;
  tongueRx: number;
  tongueRy: number;
  tipEn: string;
  tipAr: string;
  examples: string;
  color: string;
}

export const MOUTH_CONFIG: Record<Phoneme, MouthConfig> = {
  ui: {
    mouthRx: 9,
    mouthRy: 9,
    tongueX: 106,
    tongueY: 88,
    tongueRx: 22,
    tongueRy: 9,
    tipEn: 'Round your lips as if for a kiss; glide from "uh" to "y" (huis, muis).',
    tipAr: 'اضم شفتيك كأنك بتبوس، وطلع الصوت بين الآي والآو: هَايْس.',
    examples: 'huis · muis · tuin · duur',
    color: '#CE82FF',
  },
  eu: {
    mouthRx: 11,
    mouthRy: 11,
    tongueX: 102,
    tongueY: 92,
    tongueRx: 21,
    tongueRy: 11,
    tipEn: 'Lips rounded like French "tu" — tongue in the middle (deur, neus, reus).',
    tipAr: 'ضم الشفتين زي "إيو" الفرنساوي، واللسان في النص: دُور.',
    examples: 'deur · neus · reus · leuk',
    color: '#1CB0F6',
  },
  uu: {
    mouthRx: 7,
    mouthRy: 8,
    tongueX: 104,
    tongueY: 86,
    tongueRx: 20,
    tongueRy: 8,
    tipEn: 'Tightest lips, high front tongue — like German "über" (uur, muur, duur).',
    tipAr: 'ضم الشفتين أكتر وقل "إي" في نفس الوقت: أُور (uu).',
    examples: 'uur · muur · duur · vuur',
    color: '#58CC02',
  },
  oe: {
    mouthRx: 9,
    mouthRy: 13,
    tongueX: 92,
    tongueY: 96,
    tongueRx: 23,
    tongueRy: 12,
    tipEn: 'Lips rounded but a bit more open — like "oo" in English "boot" (boek, brood).',
    tipAr: 'ضم الشفتين وافتحهم شوية زي "أُو" في boot: بُوك.',
    examples: 'boek · brood · school · voet',
    color: '#FF9600',
  },
};

interface MouthShapeSvgProps {
  sound: Phoneme;
  size?: number;
  active?: boolean;
  showLabels?: boolean;
}

export function MouthShapeSvg({ sound, size = 210, active = true, showLabels = true }: MouthShapeSvgProps) {
  const cfg = MOUTH_CONFIG[sound];
  return (
    <svg viewBox="0 0 200 168" width={size} height={Math.round(size * 0.84)} role="img" aria-label={`Mondvorm voor de klank ${sound}`} className="mx-auto block max-w-full">
      {/* face profile */}
      <path
        d="M62 18 C108 14 144 44 144 82 C144 98 155 104 143 113 C137 118 146 126 139 133 C131 143 110 148 88 146 C64 144 44 122 44 86 C44 48 42 22 62 18 Z"
        fill="#FFD9B8"
        stroke="#E3A77A"
        strokeWidth="3"
      />
      {/* hair */}
      <path d="M46 66 C40 30 70 12 98 16 C122 19 138 34 142 52 C122 40 100 44 82 52 C70 58 58 62 46 66 Z" fill="#3C3C3C" />
      {/* eye */}
      <circle cx="112" cy="66" r="4.5" fill="#3C3C3C" />
      <path d="M104 56 Q112 52 120 56" stroke="#3C3C3C" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      {/* tongue */}
      <g className={active ? 'animate-pulse' : ''}>
        <ellipse cx={cfg.tongueX} cy={cfg.tongueY} rx={cfg.tongueRx} ry={cfg.tongueRy} fill="#FF8FA3" stroke="#E56B82" strokeWidth="2" transform={`rotate(-8 ${cfg.tongueX} ${cfg.tongueY})`} />
      </g>
      {/* lips */}
      <g className={active ? 'animate-pulse' : ''}>
        <ellipse cx="141" cy="116" rx={cfg.mouthRx} ry={cfg.mouthRy} fill="#E0455A" stroke="#B92D42" strokeWidth="2.5" />
        <ellipse cx="142" cy="116" rx={cfg.mouthRx * 0.5} ry={cfg.mouthRy * 0.5} fill="#5B1B27" />
      </g>
      {/* air arrows */}
      <g stroke={cfg.color} strokeWidth="3" fill="none" strokeLinecap="round" className={active ? 'animate-pulse' : ''}>
        <path d="M160 108 Q172 104 180 96" />
        <path d="M160 116 L182 116" />
        <path d="M160 124 Q172 128 180 136" />
      </g>
      {/* sound badge */}
      {showLabels && (
        <g>
          <rect x="12" y="10" width="46" height="26" rx="13" fill={cfg.color} />
          <text x="35" y="29" textAnchor="middle" fontSize="17" fontWeight="900" fill="#fff" fontFamily="Nunito, sans-serif">
            {sound}
          </text>
        </g>
      )}
    </svg>
  );
}
