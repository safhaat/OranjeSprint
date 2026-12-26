import { useCallback, useMemo, useState } from 'react';
import { ArrowRight, Flame, Lightbulb, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { SYNTAX_SURGERY_POOL } from '../../curriculum/kitTypes';
import { feedback, fireConfetti } from '../../engines/feedback';
import { ChunkyButton } from '../ui/ChunkyButton';
import { WordTile3D } from '../ui/WordTile3D';

interface PoolItem {
  translation: string;
  brokenTokens: string[];
  correctOrder: string[];
  hint: string;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const BEST_KEY = 'oranje.arcade.magnet.best';
const ROUNDS = 6;

function readBest(): number {
  try {
    return Number(localStorage.getItem(BEST_KEY) ?? 0) || 0;
  } catch {
    return 0;
  }
}

export function VerbMagnet({ pool = SYNTAX_SURGERY_POOL }: { pool?: PoolItem[] }) {
  const [round, setRound] = useState(0);
  const [items, setItems] = useState<PoolItem[]>(() => shuffle(pool).slice(0, Math.min(ROUNDS, pool.length)));
  const [tileOrder, setTileOrder] = useState<number[]>(() => shuffle(items[0].brokenTokens.map((_, i) => i)));
  const [answer, setAnswer] = useState<number[]>([]);
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [best, setBest] = useState<number>(() => readBest());
  const [newRecord, setNewRecord] = useState(false);
  const [wrongMsg, setWrongMsg] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);

  const item = items[round];
  const total = items.length;
  const correctNorm = useMemo(() => (item ? item.correctOrder.join(' ').toLowerCase().replace(/\s+/g, ' ') : ''), [item]);
  const answerNorm = item ? answer.map((i) => item.brokenTokens[i]).join(' ').toLowerCase().replace(/\s+/g, ' ') : '';
  const isFull = item ? answer.length === item.brokenTokens.length : false;

  const restart = useCallback(() => {
    const next = shuffle(pool).slice(0, Math.min(ROUNDS, pool.length));
    setItems(next);
    setRound(0);
    setTileOrder(shuffle(next[0].brokenTokens.map((_, i) => i)));
    setAnswer([]);
    setStatus('idle');
    setScore(0);
    setCombo(0);
    setBestCombo(0);
    setNewRecord(false);
    setWrongMsg(null);
    setShowHint(false);
  }, [pool]);

  const goNext = () => {
    if (round + 1 >= total) {
      const record = score > best && score > 0;
      setNewRecord(record);
      if (record) {
        setBest(score);
        try {
          localStorage.setItem(BEST_KEY, String(score));
        } catch {
          /* ignore */
        }
        fireConfetti(0.45);
        feedback.levelUp();
      } else {
        feedback.levelUp();
      }
      setRound(total);
      return;
    }
    const nextRound = round + 1;
    setRound(nextRound);
    setTileOrder(shuffle(items[nextRound].brokenTokens.map((_, i) => i)));
    setAnswer([]);
    setStatus('idle');
    setWrongMsg(null);
    setShowHint(false);
  };

  const check = () => {
    if (!item || !isFull || status !== 'idle') return;
    if (answerNorm === correctNorm) {
      const nextCombo = combo + 1;
      setStatus('correct');
      setScore((s) => s + 10 + Math.min(10, combo));
      feedback.correct(combo + 1);
      setCombo(nextCombo);
      setBestCombo((b) => Math.max(b, nextCombo));
    } else {
      setStatus('wrong');
      setCombo(0);
      feedback.wrong();
      setWrongMsg(`Right order: ${item.correctOrder.join(' ')}`);
      window.setTimeout(() => {
        setAnswer([]);
        setStatus('idle');
        setWrongMsg(null);
      }, 1500);
    }
  };

  if (!item || round >= total) {
    return (
      <div className="rounded-3xl border-2 border-line bg-surface p-4">
        <h3 className="text-lg font-black text-ink">Verb Magnet</h3>
        <div className="mt-4 flex flex-col items-center gap-2 rounded-2xl border-2 border-line bg-surface2 px-4 py-6 text-center">
          <Sparkles size={36} className="animate-trophy-pop text-brandPurple" />
          <p className="text-3xl font-black text-ink">{score} points</p>
          <p className="text-sm font-bold text-muted">
            {total} sentences fixed • best streak x{bestCombo || 0}
          </p>
          <p className="inline-flex items-center gap-1 text-xs font-black text-muted">
            <Trophy size={13} className="text-brandOrange" /> Best score: {best}
          </p>
          {newRecord && <p className="animate-pop text-xs font-black uppercase tracking-wide text-duolingo">New record!</p>}
          <div className="mt-2">
            <ChunkyButton color="purple" icon={<RotateCcw size={16} />} onClick={restart}>
              Again
            </ChunkyButton>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border-2 border-line bg-surface p-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-black text-ink">Verb Magnet</h3>
          <p className="text-xs font-bold text-muted">Syntax Surgery • put the sentence in the right order</p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <span className="rounded-full bg-surface2 px-2.5 py-1 text-xs font-black text-ink">
            {round + 1}/{total}
          </span>
          <span className="inline-flex items-center gap-1 text-[10px] font-black text-muted">
            <Trophy size={11} className="text-brandOrange" /> {best}
          </span>
        </div>
      </div>

      {combo >= 2 && (
        <div className="mt-2 flex justify-end">
          <span className="inline-flex items-center gap-1 rounded-full bg-brandPurple px-2 py-0.5 text-[11px] font-black text-white animate-pop">
            <Flame size={12} className="fill-yellow-300 text-yellow-300" /> x{combo} combo
          </span>
        </div>
      )}

      <div className="mt-3 rounded-2xl bg-surface2 px-3 py-2">
        <p className="text-[11px] font-black uppercase tracking-wide text-muted">Meaning</p>
        <p className="text-sm font-extrabold text-ink">{item.translation}</p>
      </div>

      {/* answer line */}
      <div
        className={`mt-3 flex min-h-[64px] flex-wrap content-start items-center gap-1.5 rounded-2xl border-2 border-dashed px-2.5 py-2 transition-colors ${
          status === 'correct'
            ? 'border-duolingo bg-emerald-50 dark:bg-emerald-500/15'
            : status === 'wrong'
              ? 'animate-shake border-brandRed bg-rose-50 dark:bg-rose-500/15'
              : 'border-line bg-surface'
        }`}
      >
        {answer.length === 0 && <span className="px-1 text-sm font-bold text-muted">Tap the words here in the right order…</span>}
        {answer.map((idx, pos) => (
          <WordTile3D
            key={`${idx}-${pos}`}
            size="md"
            state={status === 'correct' ? 'correct' : status === 'wrong' ? 'wrong' : 'selected'}
            disabled={status !== 'idle'}
            onClick={() => setAnswer((a) => a.filter((_, p) => p !== pos))}
          >
            {item.brokenTokens[idx]}
          </WordTile3D>
        ))}
      </div>

      {/* tray */}
      <div className="mt-3 flex flex-wrap gap-2">
        {tileOrder
          .filter((i) => !answer.includes(i))
          .map((i) => (
            <WordTile3D key={i} size="md" disabled={status !== 'idle'} onClick={() => setAnswer((a) => [...a, i])}>
              {item.brokenTokens[i]}
            </WordTile3D>
          ))}
        {tileOrder.every((i) => answer.includes(i)) && <span className="py-2 text-xs font-bold text-muted">All words used. Check your sentence!</span>}
      </div>

      {wrongMsg && <p className="mt-2 animate-shake rounded-xl bg-rose-100 px-3 py-2 text-sm font-extrabold text-rose-800 dark:bg-rose-500/20 dark:text-rose-100">💡 {wrongMsg}</p>}
      {status === 'correct' && <p className="mt-2 animate-pop rounded-xl bg-emerald-100 px-3 py-2 text-sm font-extrabold text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-100">✅ Perfect! {item.hint}</p>}
      {showHint && status === 'idle' && <p className="mt-2 rounded-xl bg-amber-100 px-3 py-2 text-sm font-bold text-amber-900 dark:bg-amber-500/20 dark:text-amber-100">💡 {item.hint}</p>}

      <div className="mt-3 flex items-center gap-2">
        {status === 'correct' ? (
          <ChunkyButton full color="green" icon={<ArrowRight size={16} />} onClick={goNext}>
            {round + 1 >= total ? 'Done' : 'Next'}
          </ChunkyButton>
        ) : (
          <>
            <ChunkyButton color="purple" icon={<Lightbulb size={15} />} size="md" onClick={() => setShowHint((s) => !s)}>
              Hint
            </ChunkyButton>
            <ChunkyButton full color="green" disabled={!isFull || status !== 'idle'} onClick={check}>
              Check
            </ChunkyButton>
          </>
        )}
      </div>
    </div>
  );
}
