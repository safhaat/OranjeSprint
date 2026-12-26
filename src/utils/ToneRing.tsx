import { motion } from 'motion/react';

interface ToneRingProps {
  value: number; // 0..1
  size?: number;
  stroke?: number;
  label?: string;
}

export function ToneRing({ value, size = 56, stroke = 7, label }: ToneRingProps) {
  const pct = Math.max(0, Math.min(1, value));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--c-line)" strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#FF9600"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={false}
          animate={{ strokeDashoffset: c * (1 - pct) }}
          transition={{ type: 'spring', stiffness: 90, damping: 20 }}
        />
      </svg>
      <motion.span
        key={label ?? Math.round(pct * 100)}
        initial={{ scale: 0.7 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 420, damping: 16 }}
        className="absolute text-[11px] font-black text-ink"
      >
        {label ?? `${Math.round(pct * 100)}%`}
      </motion.span>
    </div>
  );
}
