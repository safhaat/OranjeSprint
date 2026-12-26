import { motion } from 'motion/react';
import { Flame } from 'lucide-react';

interface LiquidProgressBarProps {
  value: number; // 0..1
  combo?: number;
  className?: string;
  height?: number;
  tone?: 'green' | 'orange' | 'sky';
}

const TONES = {
  green: 'from-[#8EE000] via-duolingo to-[#4FB800]',
  orange: 'from-[#FFC04D] via-brandOrange to-[#E07B00]',
  sky: 'from-[#6FD3FF] via-brandSky to-[#1288C4]',
};

export function LiquidProgressBar({ value, combo = 0, className = '', height = 16, tone = 'green' }: LiquidProgressBarProps) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div
        className="relative flex-1 overflow-hidden rounded-full border-2 border-line bg-surface2"
        style={{ height }}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pct)}
      >
        <motion.div
          className={`relative h-full rounded-full bg-gradient-to-r ${TONES[tone]}`}
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ type: 'spring', stiffness: 170, damping: 22, mass: 0.7 }}
          style={{ minWidth: pct > 0 ? 10 : 0 }}
        >
          {/* top gloss stripe */}
          <div className="pointer-events-none absolute left-1.5 right-1.5 top-[2px] h-[3px] rounded-full bg-white/45" />
          {pct > 4 && pct < 99 && (
            <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-full">
              <div className="absolute -top-1 bottom-[-4px] w-1/3 animate-shimmer bg-gradient-to-r from-transparent via-white/40 to-transparent" />
            </div>
          )}
          {pct >= 99 && <div className="pointer-events-none absolute inset-0 rounded-full bg-white/20" />}
        </motion.div>
      </div>
      {combo >= 2 && (
        <motion.div
          key={combo}
          initial={{ scale: 0.5, rotate: -12, y: 4 }}
          animate={{ scale: 1, rotate: 0, y: 0 }}
          transition={{ type: 'spring', stiffness: 520, damping: 15 }}
          className={`flex shrink-0 items-center gap-0.5 rounded-full border-2 border-brandOrangeDark bg-brandOrange px-2 py-0.5 text-xs font-black text-white shadow-sm ${
            combo >= 5 ? 'animate-glow-pulse' : ''
          }`}
        >
          <Flame size={13} strokeWidth={3} className="fill-yellow-300 text-yellow-300" />
          x{combo}
        </motion.div>
      )}
    </div>
  );
}
