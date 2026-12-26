import type { WritingGrade } from '../../types';

interface DiffWriterProps {
  diff: WritingGrade['diff'];
  corrected?: string;
  className?: string;
}

/** Inline red/green diff pills: del = red strikethrough, ins = green underline, same = plain. */
export function DiffWriter({ diff, corrected, className = '' }: DiffWriterProps) {
  const visible = diff.filter((d) => d.text.trim().length > 0);
  if (!visible.length) {
    return <p className={`text-base font-bold leading-relaxed text-ink ${className}`}>{corrected ?? ''}</p>;
  }
  return (
    <p className={`flex flex-wrap items-center gap-x-1 gap-y-1.5 text-base font-bold leading-relaxed text-ink ${className}`}>
      {visible.map((d, i) => {
        if (d.type === 'del') {
          return (
            <span key={i} className="inline-flex items-center rounded-lg bg-rose-100 px-1.5 py-0.5 font-bold text-rose-700 line-through decoration-2 dark:bg-rose-500/25 dark:text-rose-200" title={d.tag ? `wrong: ${d.tag}` : 'wrong'}>
              {d.text}
            </span>
          );
        }
        if (d.type === 'ins') {
          return (
            <span key={i} className="inline-flex items-center gap-1 rounded-lg bg-emerald-100 px-1.5 py-0.5 font-extrabold text-emerald-800 underline decoration-emerald-500 decoration-2 underline-offset-2 dark:bg-emerald-500/25 dark:text-emerald-100" title={d.tag ? `correction: ${d.tag}` : 'correction'}>
              {d.text}
              {d.tag && <span className="rounded bg-emerald-500/80 px-1 text-[9px] font-black uppercase tracking-wide text-white no-underline">{d.tag}</span>}
            </span>
          );
        }
        return (
          <span key={i} className="px-0.5">
            {d.text}
          </span>
        );
      })}
    </p>
  );
}
