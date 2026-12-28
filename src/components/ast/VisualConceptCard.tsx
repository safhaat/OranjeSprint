import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, RotateCcw, Volume2 } from 'lucide-react';
import type { ConceptScreen, Token, TokenColor } from '../../types';
import { speakDutch, speakWord } from '../../ai/speech';
import { RecordCompare } from '../ui/RecordCompare';
import { audioKey } from '../../ai/audioPack';
import type { SessionApi } from '../session/types';
import { ChunkyButton } from '../ui/ChunkyButton';
import { WordTile3D } from '../ui/WordTile3D';
import { InteractiveSentence, TokenLegend } from './InteractiveSentence';
import { MOUTH_CONFIG, MouthShapeSvg } from './MouthShapeSvg';

interface VisualConceptCardProps {
  screen: ConceptScreen;
  day: number;
  index: number;
  api: SessionApi;
  onDone: () => void;
  /** When set, a wrong check answer leaves this screen and comes back at the end of the stage. */
  onWrong?: () => void;
  doneLabel?: string;
}

const PILL_CLASS: Record<TokenColor, string> = {
  blue: 'bg-sky-100 text-sky-800 border-sky-400 dark:bg-sky-500/20 dark:text-sky-100',
  orange: 'bg-orange-100 text-orange-800 border-orange-400 dark:bg-orange-500/20 dark:text-orange-100',
  emerald: 'bg-emerald-100 text-emerald-800 border-emerald-500 dark:bg-emerald-500/20 dark:text-emerald-100',
  purple: 'bg-purple-100 text-purple-800 border-purple-400 dark:bg-purple-500/20 dark:text-purple-100',
  rose: 'bg-rose-100 text-rose-800 border-rose-400 dark:bg-rose-500/20 dark:text-rose-100',
  teal: 'bg-teal-100 text-teal-800 border-teal-400 dark:bg-teal-500/20 dark:text-teal-100',
  sky: 'bg-sky-100 text-sky-800 border-sky-400 dark:bg-sky-500/20 dark:text-sky-100',
  plain: 'bg-surface2 text-ink border-line',
};

function SwapSandbox({ screen, day, index }: { screen: ConceptScreen; day: number; index: number }) {
  const w = screen.visualWidget;
  const [flipped, setFlipped] = useState(false);
  const [taps, setTaps] = useState(0);
  if (w.type !== 'animated_swap_sentence') return null;
  const byId = new Map(w.baseTokens.map((t) => [t.id, t]));
  const ordered: Token[] = flipped
    ? w.invertedOrder.map((id, i) => ({ ...(byId.get(id) ?? { id: String(i), text: '?' }), slot: i + 1 }))
    : [...w.baseTokens].sort((a, b) => (a.slot ?? 0) - (b.slot ?? 0));
  const key = flipped ? w.audioInvertedKey ?? audioKey.conceptInv(day, index) : w.audioBaseKey ?? audioKey.conceptBase(day, index);

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className={`rounded-full border-2 px-3 py-1 text-xs font-black ${flipped ? 'border-brandPurple bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-purple-100' : 'border-brandSky bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-100'}`}>
          {flipped ? w.invertedLabel ?? 'Reversed: time first' : w.baseLabel ?? 'Normal: subject first'}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Read the sentence aloud"
            onClick={() => void speakDutch(ordered.map((t) => t.text).join(' '), { audioKey: key, rate: 0.9 })}
            className="inline-flex items-center gap-1 rounded-full border-2 border-line bg-surface px-3 py-1 text-xs font-extrabold text-brandSky active:scale-95"
          >
            <Volume2 size={14} /> Hear
          </button>
          <ChunkyButton
            size="sm"
            color={flipped ? 'sky' : 'purple'}
            icon={<RotateCcw size={14} />}
            onClick={() => {
              setFlipped((f) => !f);
              setTaps((t) => t + 1);
            }}
          >
            Swap!
          </ChunkyButton>
        </div>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={flipped ? 'inv' : 'base'}
          initial={{ rotateX: 90, opacity: 0 }}
          animate={{ rotateX: 0, opacity: 1 }}
          exit={{ rotateX: -90, opacity: 0 }}
          transition={{ duration: 0.28, ease: 'easeOut' }}
          style={{ transformPerspective: 900 }}
        >
          <InteractiveSentence tokens={ordered} showSpeaker={false} showLegend={false} />
        </motion.div>
      </AnimatePresence>
      <p className="mt-1 text-center text-xs font-bold text-muted">
        {taps === 0 ? 'Tap "Swap!" to see the verb stay in position 2.' : 'See it? The verb stays in position 2.'}
      </p>
      <div className="mt-2">
        <TokenLegend compact />
      </div>
    </div>
  );
}

function WidgetBody({ screen, day, index }: { screen: ConceptScreen; day: number; index: number }) {
  const w = screen.visualWidget;
  const [tappedPair, setTappedPair] = useState<string | null>(null);

  switch (w.type) {
    case 'animated_swap_sentence':
      return <SwapSandbox screen={screen} day={day} index={index} />;

    case 'contrast_card':
      return (
        <div>
          <div className="grid grid-cols-2 gap-2 text-center text-xs font-black uppercase tracking-wide">
            <div className="rounded-xl bg-rose-100 px-2 py-1.5 text-rose-700 dark:bg-rose-500/20 dark:text-rose-200">{w.leftLabel ?? '❌ Wrong'}</div>
            <div className="rounded-xl bg-emerald-100 px-2 py-1.5 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-200">{w.rightLabel ?? '✅ Right'}</div>
          </div>
          <div className="mt-2 space-y-2">
            {w.rows.map((r, i) => (
              <div key={i} className="grid grid-cols-2 gap-2">
                <div className="flex items-center rounded-xl border-2 border-rose-300 bg-rose-50 px-2.5 py-2 text-sm font-bold text-rose-800 dark:border-rose-500/50 dark:bg-rose-500/10 dark:text-rose-100">
                  {r.wrong}
                </div>
                <button
                  type="button"
                  onClick={() => void speakDutch(r.right.replace(/^(?:✅|💡)\s*/, ''), { rate: 0.88 })}
                  className="flex items-center rounded-xl border-2 border-b-4 border-emerald-400 bg-emerald-50 px-2.5 py-2 text-left text-sm font-extrabold text-emerald-800 active:border-b-2 active:translate-y-[2px] dark:border-emerald-500/60 dark:bg-emerald-500/10 dark:text-emerald-100"
                >
                  {r.right}
                </button>
              </div>
            ))}
          </div>
          {w.rows.some((r) => r.note) && (
            <p className="mt-2 text-center text-xs font-bold text-muted">{w.rows.find((r) => r.note)?.note}</p>
          )}
        </div>
      );

    case 'formula_pills':
      return (
        <div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {w.pills.map((p, i) => (
              <span key={i} className="flex items-center gap-2">
                <span className={`rounded-full border-2 px-3 py-1.5 text-sm font-extrabold ${PILL_CLASS[p.color]}`}>{p.label}</span>
                {i < w.pills.length - 1 && <ArrowRight size={14} className="text-muted" />}
              </span>
            ))}
          </div>
          <button
            type="button"
            onClick={() => void speakDutch(w.example, { rate: 0.88 })}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-line bg-surface2 px-3 py-3 text-center text-lg font-extrabold text-ink active:scale-[0.99]"
          >
            <Volume2 size={18} className="shrink-0 text-brandSky" />
            <span>{w.example}</span>
          </button>
          {w.exampleEn && <p className="mt-1.5 text-center text-xs font-bold text-muted">{w.exampleEn}</p>}
          {w.note && <p className="mt-1.5 text-center text-xs font-bold text-brandPurple">{w.note}</p>}
        </div>
      );

    case 'mouth_shape': {
      const cfg = MOUTH_CONFIG[w.sound];
      return (
        <div>
          <MouthShapeSvg sound={w.sound} size={200} />
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => void speakDutch(w.example, { rate: 0.8 })}
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-line bg-surface px-3 py-1.5 text-sm font-extrabold text-brandSky active:scale-95"
            >
              <Volume2 size={15} /> {w.example}
            </button>
          </div>
          <p className="mt-2 text-center text-xs font-bold text-ink">{w.tipEn ?? cfg.tipEn}</p>
          <p className="mt-1 text-center text-[11px] font-extrabold uppercase tracking-wide text-muted">{cfg.examples}</p>
        </div>
      );
    }

    case 'minimal_pairs':
      return (
        <div className="space-y-2">
          {w.pairs.map((pair, i) => (
            <div key={i} className="grid grid-cols-2 gap-2">
              {(['a', 'b'] as const).map((side) => {
                const word = side === 'a' ? pair.a : pair.b;
                const meaning = side === 'a' ? pair.enA : pair.enB;
                const active = tappedPair === `${i}-${side}`;
                return (
                  <button
                    key={side}
                    type="button"
                    onClick={() => {
                      setTappedPair(`${i}-${side}`);
                      speakWord(word);
                    }}
                    className={`rounded-2xl border-2 px-3 py-2 text-center transition-all active:scale-95 ${
                      active ? 'border-brandPurple bg-purple-100 dark:bg-purple-500/20' : 'border-line bg-surface2'
                    }`}
                  >
                    <span className="block text-lg font-black text-ink">{word}</span>
                    <span className="block text-[11px] font-bold text-muted">{meaning}</span>
                  </button>
                );
              })}
            </div>
          ))}
          <p className="text-center text-xs font-bold text-muted">Tap a word to hear it. Do you hear the difference?</p>
          {w.pairs[0] && <RecordCompare words={[w.pairs[0].a, w.pairs[0].b]} />}
        </div>
      );

    case 'token_sentence':
      return <InteractiveSentence tokens={w.tokens} arcs={w.arcs} translation={w.translation} />;

    default:
      return null;
  }
}

export function VisualConceptCard({ screen, day, index, api, onDone, onWrong, doneLabel = 'Got it' }: VisualConceptCardProps) {
  const [wrongIdx, setWrongIdx] = useState<number | null>(null);
  const check = screen.check;

  const pick = async (i: number) => {
    if (!check) return;
    if (i === check.answerIndex) {
      setWrongIdx(null);
      await api.correct('Well spotted!', 10);
      onDone();
    } else {
      setWrongIdx(i);
      // Targeted explanation: say why the picked option is wrong and why the right one works.
      const why = check.explanation ? `${`You picked: ${check.options[i]}. `}${check.explanation}` : 'Look at the rule and examples again, then try once more.';
      await api.wrong({
        title: 'Almost!',
        message: onWrong ? `${why} This check comes back at the end of the concepts.` : why,
        correction: `The right answer is: ${check.options[check.answerIndex]}`,
      });
      if (onWrong) onWrong();
      else setWrongIdx(null);
    }
  };

  return (
    <div className="space-y-3">
      <div className="animate-slide-up rounded-3xl border-2 border-line bg-surface p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-brandPurple/15 px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wider text-brandPurple">{screen.badge}</span>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-muted">Concept {index + 1}</span>
        </div>
        <h2 className="mt-1.5 text-2xl font-black leading-tight text-ink">{screen.headline}</h2>
        <p className="mt-1 text-[15px] font-bold leading-snug text-ink/90">{screen.ruleMicroText}</p>
        {screen.ruleEnHint && screen.ruleEnHint.trim() !== screen.ruleMicroText.trim() && (
          <p className="mt-1.5 inline-flex items-start gap-1.5 rounded-lg bg-sky-50 px-2 py-1 text-xs font-bold text-sky-800 dark:bg-sky-500/15 dark:text-sky-200">
            <span className="rounded bg-brandSky px-1 text-[10px] font-black text-white">EN</span>
            {screen.ruleEnHint}
          </p>
        )}
        <div className="mt-4">
          <WidgetBody screen={screen} day={day} index={index} />
        </div>
      </div>

      {check ? (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08, duration: 0.25 }} className="rounded-3xl border-2 border-line bg-surface p-4">
          <p className="text-sm font-black text-ink">{check.question}</p>
          <div className="mt-3 space-y-2">
            {check.options.map((opt, i) => (
              <WordTile3D
                key={i}
                state={wrongIdx === i ? 'wrong' : 'idle'}
                onClick={() => void pick(i)}
                className="w-full !justify-start text-left normal-case"
                size="md"
              >
                <span className="mr-2 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-surface2 text-xs font-black text-muted">{String.fromCharCode(65 + i)}</span>
                <span className="flex-1">{opt}</span>
              </WordTile3D>
            ))}
          </div>
        </motion.div>
      ) : (
        <ChunkyButton full size="lg" color="green" onClick={onDone}>
          {doneLabel}
        </ChunkyButton>
      )}
    </div>
  );
}
