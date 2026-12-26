import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { feedback } from '../../engines/feedback';

type Color = 'green' | 'orange' | 'sky' | 'purple' | 'red' | 'gray' | 'white';
type Size = 'sm' | 'md' | 'lg';

export interface ChunkyButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> {
  color?: Color;
  size?: Size;
  full?: boolean;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}

const COLORS: Record<Color, string> = {
  green: 'bg-duolingo border-duolingoDark text-white',
  orange: 'bg-brandOrange border-brandOrangeDark text-white',
  sky: 'bg-brandSky border-brandSkyDark text-white',
  purple: 'bg-brandPurple border-brandPurpleDark text-white',
  red: 'bg-brandRed border-brandRedDark text-white',
  gray: 'bg-surface2 border-line text-muted',
  white: 'bg-surface border-line text-ink',
};

const SIZES: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-xs rounded-xl border-b-[4px]',
  md: 'px-4 py-2.5 text-sm rounded-2xl',
  lg: 'px-6 py-3.5 text-base rounded-2xl',
};

export function ChunkyButton({ color = 'green', size = 'md', full, icon, children, className = '', onClick, disabled, type = 'button', ...rest }: ChunkyButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={(e) => {
        if (disabled) return;
        feedback.unlock();
        feedback.tap();
        onClick?.(e);
      }}
      className={[
        'press3d inline-flex select-none items-center justify-center gap-2 font-extrabold uppercase tracking-wide',
        COLORS[color],
        SIZES[size],
        full ? 'w-full' : '',
        disabled ? 'cursor-not-allowed opacity-50 active:translate-y-0 active:border-b-[5px]' : 'hover:brightness-[1.04] active:brightness-95',
        className,
      ].join(' ')}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
}
