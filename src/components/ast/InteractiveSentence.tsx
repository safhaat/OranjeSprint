import { useEffect, useMemo, useRef, useState } from 'react';
import { Volume2, X } from 'lucide-react';
import type { ArcSpec, Token, TokenColor } from '../../types';
import { speakWord, speakDutch } from '../../ai/speech';
import { SvgArcOverlay } from './SvgArcOverlay';
import { englishHint } from '../../utils/text';
import { lookupWord } from '../../curriculum/wordLookup';

const COLOR_CLASS: Record<TokenColor, string> = {
  blue: 'tok-blue',
  orange: 'tok-orange',
  emerald: 'tok-emerald',
  purple: 'tok-purple',
  rose: 'tok-rose',
  teal: 'tok-teal',
  sky: 'tok-sky',
  plain: 'tok-plain',
};

export const TOKEN_LEGEND: { color: TokenColor; label: string }[] = [
  { color: 'blue', label: 'de' },
  { color: 'orange', label: 'het' },
  { color: 'emerald', label: 'V2 verb' },
  { color: 'purple', label: 'separable / cluster' },
  { color: 'rose', label: 'subordinate clause' },
  { color: 'teal', label: 'particle / er' },
  { color: 'sky', label: 'linking word' },
];

export function TokenLegend({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`flex flex-wrap items-center justify-center gap-x-3 gap-y-1 ${compact ? 'text-[10px]' : 'text-[11px]'} font-bold text-muted`}>
      {TOKEN_LEGEND.map((l) => (
        <span key={l.color} className="inline-flex items-center gap-1">
          <span className={`inline-block h-2.5 w-2.5 rounded-full ${l.color === 'blue' ? 'bg-brandSky' : l.color === 'orange' ? 'bg-brandOrange' : l.color === 'emerald' ? 'bg-duolingo' : l.color === 'purple' ? 'bg-brandPurple' : l.color === 'rose' ? 'bg-brandRed' : 'bg-brandTeal'}`} />
          {l.label}
        </span>
      ))}
    </div>
  );
}

interface InteractiveSentenceProps {
  tokens: Token[];
  arcs?: ArcSpec[];
  translation?: string;
  size?: 'sm' | 'md' | 'lg';
  showLegend?: boolean;
  showSpeaker?: boolean;
  onTokenTap?: (token: Token, index: number) => void;
  disabled?: boolean;
  className?: string;
  hideHints?: boolean;
}

const SIZE = {
  sm: 'px-2 py-1 text-sm rounded-lg',
  md: 'px-2.5 py-1.5 text-base rounded-xl',
  lg: 'px-3 py-2 text-lg rounded-xl',
};

export function InteractiveSentence({
  tokens,
  arcs = [],
  translation,
  size = 'md',
  showLegend = true,
  showSpeaker = true,
  onTokenTap,
  disabled,
  className = '',
  hideHints,
}: InteractiveSentenceProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const tokenRefs = useRef<(HTMLElement | null)[]>([]);
  const [selected, setSelected] = useState<number | null>(null);

  useEffect(() => {
    setSelected(null);
  }, [tokens]);

  const version = useMemo(() => tokens.map((t) => `${t.id}:${t.text}`).join('|') + '|' + arcs.map((a) => `${a.from}-${a.to}`).join(','), [tokens, arcs]);
  const selectedToken = selected !== null ? tokens[selected] : null;
  const selectedMeaning = selectedToken && !selectedToken.en && !selectedToken.ar && !selectedToken.hint ? lookupWord(selectedToken.text) : null;
  const selectedEn = selectedToken?.en ?? selectedMeaning?.en;
  const selectedAr = selectedToken?.ar ?? selectedMeaning?.ar;
  const selectedArticle = selectedToken?.article ?? selectedMeaning?.article;
  const fullText = tokens.map((t) => t.text).join(' ');

  return (
    <div className={`w-full ${className}`}>
      <div className="rounded-2xl border-2 border-line bg-surface p-3 pb-1">
        <div className="relative">
          <div ref={containerRef} className="relative z-10 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-2 pb-11">
            {tokens.map((t, i) => {
              const color = t.color ?? 'plain';
              return (
                <button
                  key={`${t.id}-${i}`}
                  ref={(el) => {
                    tokenRefs.current[i] = el;
                  }}
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    if (disabled) return;
                    setSelected(selected === i ? null : i);
                    const clean = t.text.replace(/[.,!?;:"'()]/g, '');
                    if (clean) speakWord(clean, t.article ?? null);
                    onTokenTap?.(t, i);
                  }}
                  className={`border-2 font-extrabold leading-tight transition-transform active:scale-95 ${COLOR_CLASS[color]} ${SIZE[size]} ${t.locked ? 'cursor-default' : ''} ${selected === i ? 'ring-2 ring-brandPurple ring-offset-1' : ''}`}
                >
                  {t.text}
                  {t.role === 'verb_v2' && <span className="ml-1 align-super text-[9px] font-black opacity-70">2</span>}
                </button>
              );
            })}
          </div>
          {arcs.length > 0 && <SvgArcOverlay arcs={arcs} containerRef={containerRef} tokenRefs={tokenRefs} version={version} />}
        </div>

        {!hideHints && selectedToken && (
          <div className="mt-1 flex items-start gap-2 rounded-xl border-2 border-brandPurple/40 bg-surface2 px-3 py-2 text-sm">
            <div className="min-w-0 flex-1">
              <p className="font-black text-ink">
                {selectedArticle ? <span className={selectedArticle === 'de' ? 'text-brandSky' : 'text-brandOrange'}>{selectedArticle} </span> : null}
                {selectedToken.text}
              </p>
              {selectedEn && <p className="text-xs font-bold text-muted">EN: {selectedEn}</p>}
              {englishHint(selectedAr) && <p className="text-xs font-bold text-muted">{englishHint(selectedAr)}</p>}
              {selectedToken.hint && <p className="text-xs font-bold text-muted">{selectedToken.hint}</p>}
              {!selectedEn && !selectedAr && !selectedToken.hint && <p className="text-xs font-bold text-muted">No translation available. Listen and guess from the context.</p>}
            </div>
            <button type="button" aria-label="Close" onClick={() => setSelected(null)} className="rounded-full p-1 text-muted hover:bg-line">
              <X size={14} />
            </button>
          </div>
        )}

        {(translation || showSpeaker) && (
          <div className="mt-1 flex items-center justify-between gap-2 border-t-2 border-dashed border-line pb-2 pt-2">
            <p className="min-w-0 flex-1 text-xs font-bold text-muted">{translation ?? 'Tap a word for the meaning and audio.'}</p>
            {showSpeaker && (
              <button
                type="button"
                aria-label="Read the sentence aloud"
                onClick={() => void speakDutch(fullText, { rate: 0.9 })}
                className="inline-flex shrink-0 items-center gap-1 rounded-full border-2 border-line bg-surface px-2.5 py-1 text-xs font-extrabold text-brandSky active:scale-95"
              >
                <Volume2 size={14} /> Hear
              </button>
            )}
          </div>
        )}
      </div>
      {showLegend && (
        <div className="mt-2">
          <TokenLegend compact />
        </div>
      )}
    </div>
  );
}
