import type { ReactNode } from 'react';
import { feedback } from '../../engines/feedback';

export type TileState = 'idle' | 'selected' | 'correct' | 'wrong' | 'used';

interface WordTile3DProps {
  children: ReactNode;
  onClick?: () => void;
  state?: TileState;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  silent?: boolean;
  title?: string;
}

const STATE_CLASSES: Record<TileState, string> = {
  idle: 'bg-surface border-line text-ink border-b-[5px]',
  selected: 'bg-sky-50 border-brandSky text-sky-700 dark:bg-sky-500/20 dark:text-sky-100 border-b-[5px]',
  correct: 'bg-emerald-50 border-duolingo text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-100 border-b-[5px]',
  wrong: 'bg-rose-50 border-brandRed text-rose-700 dark:bg-rose-500/20 dark:text-rose-100 border-b-[5px]',
  used: 'bg-surface2 border-line text-muted border-b-[2px] opacity-50',
};

const SIZE_CLASSES = {
  sm: 'px-2.5 py-1.5 text-sm rounded-xl',
  md: 'px-3.5 py-2 text-base rounded-2xl',
  lg: 'px-4 py-3 text-lg rounded-2xl',
};

export function WordTile3D({ children, onClick, state = 'idle', disabled, size = 'md', className = '', silent, title }: WordTile3DProps) {
  return (
    <button
      type="button"
      title={title}
      disabled={disabled}
      onClick={(e) => {
        if (disabled) return;
        if (!silent) {
          feedback.unlock();
          feedback.snap();
        }
        onClick?.();
        e.stopPropagation();
      }}
      className={[
        'press3d inline-flex select-none items-center justify-center border-2 font-bold leading-tight',
        STATE_CLASSES[state],
        SIZE_CLASSES[size],
        state === 'correct' ? 'animate-pop' : state === 'wrong' ? 'animate-shake' : '',
        disabled ? 'cursor-default' : 'hover:-translate-y-[1px]',
        className,
      ].join(' ')}
    >
      {children}
    </button>
  );
}
