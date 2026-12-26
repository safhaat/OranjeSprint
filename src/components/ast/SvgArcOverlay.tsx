import { useEffect, useState, type RefObject } from 'react';
import type { ArcSpec } from '../../types';

interface SvgArcOverlayProps {
  arcs: ArcSpec[];
  containerRef: RefObject<HTMLElement | null>;
  tokenRefs: RefObject<(HTMLElement | null)[]>;
  version: string; // changes when tokens/order changes -> re-measure
}

interface ArcPath {
  key: string;
  d: string;
  label?: string;
  lx: number;
  ly: number;
  color: string;
}

/**
 * Measures token positions with getBoundingClientRect() and draws curved dashed SVG arcs
 * (e.g. bel ... op) under the sentence. Re-measures on resize via ResizeObserver.
 */
export function SvgArcOverlay({ arcs, containerRef, tokenRefs, version }: SvgArcOverlayProps) {
  const [paths, setPaths] = useState<ArcPath[]>([]);

  useEffect(() => {
    let raf = 0;
    const measure = () => {
      const container = containerRef.current;
      if (!container) return;
      const cRect = container.getBoundingClientRect();
      if (cRect.width === 0) return;
      const next: ArcPath[] = [];
      arcs.forEach((arc, idx) => {
        const a = tokenRefs.current?.[arc.from];
        const b = tokenRefs.current?.[arc.to];
        if (!a || !b) return;
        const ra = a.getBoundingClientRect();
        const rb = b.getBoundingClientRect();
        const x1 = ra.left + ra.width / 2 - cRect.left;
        const x2 = rb.left + rb.width / 2 - cRect.left;
        const y1 = ra.bottom - cRect.top - 2;
        const y2 = rb.bottom - cRect.top - 2;
        const span = Math.abs(x2 - x1);
        const dip = Math.min(52, 18 + span * 0.1);
        const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${x1.toFixed(1)} ${(y1 + dip).toFixed(1)}, ${x2.toFixed(1)} ${(y2 + dip).toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
        // Place the label at the lowest point of the cubic curve (t=0.5): y = y + 0.75*dip
        const lx = (x1 + x2) / 2;
        const ly = (y1 + y2) / 2 + dip * 0.78 + 12;
        const colors = ['#A55EEA', '#14B8A6', '#F59E0B'];
        next.push({ key: `${arc.from}-${arc.to}-${idx}`, d, label: arc.label, lx, ly, color: colors[idx % colors.length] });
      });
      setPaths(next);
    };
    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    schedule();
    const container = containerRef.current;
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : null;
    if (container) {
      ro?.observe(container);
      Array.from(container.children).forEach((el) => ro?.observe(el));
      const t1 = setTimeout(schedule, 60);
      const t2 = setTimeout(schedule, 260);
      if (typeof document !== 'undefined' && document.fonts?.ready) {
        void document.fonts.ready.then(schedule).catch(() => undefined);
      }
      window.addEventListener('resize', schedule);
      return () => {
        cancelAnimationFrame(raf);
        clearTimeout(t1);
        clearTimeout(t2);
        ro?.disconnect();
        window.removeEventListener('resize', schedule);
      };
    }
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', schedule);
    };
  }, [arcs, containerRef, tokenRefs, version]);

  if (!arcs.length) return null;
  return (
    <svg className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-visible" aria-hidden="true">
      {paths.map((p) => (
        <g key={p.key}>
          <path d={p.d} fill="none" stroke={p.color} strokeWidth="3" strokeLinecap="round" strokeDasharray="7 6" opacity="0.9" />
          <circle cx={p.lx} cy={p.ly - 12} r="0" />
          {p.label && (
            <g>
              <rect x={p.lx - Math.max(28, p.label.length * 4.6)} y={p.ly - 11} width={Math.max(56, p.label.length * 9.2)} height="22" rx="11" fill={p.color} />
              <text x={p.lx} y={p.ly + 4} textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#fff" fontFamily="Nunito, sans-serif">
                {p.label}
              </text>
            </g>
          )}
        </g>
      ))}
    </svg>
  );
}
