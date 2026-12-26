import { useEffect, useRef, useState } from 'react';

interface AnimatedNumberProps {
  value: number;
  duration?: number;
  className?: string;
  format?: (n: number) => string;
}

const defaultFormat = (n: number) => Math.round(n).toLocaleString('en-US');

/** Smoothly counts from the old value to the new value. Respects reduced motion via instant set. */
export function AnimatedNumber({ value, duration = 650, className, format = defaultFormat }: AnimatedNumberProps) {
  const [shown, setShown] = useState(value);
  const shownRef = useRef(value);

  useEffect(() => {
    const from = shownRef.current;
    const to = value;
    if (from === to) return;
    let reduced = false;
    try {
      reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
      reduced = false;
    }
    if (reduced) {
      shownRef.current = to;
      setShown(to);
      return;
    }
    const start = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const cur = from + (to - from) * eased;
      shownRef.current = cur;
      setShown(cur);
      if (p < 1) {
        raf = requestAnimationFrame(step);
      } else {
        shownRef.current = to;
        setShown(to);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);

  return <span className={className}>{format(shown)}</span>;
}
