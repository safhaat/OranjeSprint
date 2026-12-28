// Bilingual meaning line: Egyptian Arabic first (the learner's native language), then the English gloss.
// Arabic renders right-to-left; the phonetic hint is only shown when the word is a sound trap.
import { hasArabic } from '../../utils/text';

export function Gloss({ ar, en, pron, className = '' }: { ar?: string; en?: string; pron?: string; className?: string }) {
  const arabic = ar && hasArabic(ar) ? ar : undefined;
  if (!arabic && !en && !pron) return null;
  return (
    <div className={`space-y-0.5 ${className}`}>
      {arabic && (
        <p dir="rtl" lang="ar" className="text-sm font-extrabold leading-snug text-ink">
          {arabic}
        </p>
      )}
      {en && <p className="text-xs font-bold text-ink/70">EN: {en}</p>}
      {pron && <p className="text-[11px] font-bold text-muted">{pron}</p>}
    </div>
  );
}
