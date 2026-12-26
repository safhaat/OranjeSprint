import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Flame, RotateCcw, Timer, Trophy } from 'lucide-react';
import { db } from '../../db/dexie';
import { LEMMAS } from '../../curriculum/seedLemmas';
import { feedback, fireConfetti } from '../../engines/feedback';
import type { Lemma } from '../../types';
import { ChunkyButton } from '../ui/ChunkyButton';
import { LiquidProgressBar } from '../ui/LiquidProgressBar';

const BEST_KEY = 'oranje.arcade.dehet.best';
const RUSH_SECONDS = 45;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function readBest(): number {
  try {
    return Number(localStorage.getItem(BEST_KEY) ?? 0) || 0;
  } catch {
    return 0;
  }
}

export function DeHetRush() {
  const [nouns, setNouns] = useState<Lemma[]>([]);
  const [phase, setPhase] = useState<'idle' | 'play' | 'done'>('idle');
  const [timeLeft, setTimeLeft] = useState(RUSH_SECONDS);
  const [pool, setPool] = useState<Lemma[]>([]);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [total, setTotal] = useState(0);
  const [lastResult, setLastResult] = useState<{ correct: boolean; answer: 'de' | 'het' } | null>(null);
  const [best, setBest] = useState<number>(() => readBest());
  const [newRecord, setNewRecord] = useState(false);
  const [flash, setFlash] = useState<'correct' | 'wrong' | null>(null);
  const [pop, setPop] = useState<{ id: number; text: string; good: boolean } | null>(null);
  const pointerX = useRef<number | null>(null);
  const lockedRef = useRef(false);
  const startedBestRef = useRef(0);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      timers.length = 0;
    };
  }, []);

  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const all = await db.lemmas.toArray();
        const withArticle = all.filter((l) => (l.article === 'de' || l.article === 'het') && l.pos === 'noun');
        const source = withArticle.length >= 8 ? withArticle : LEMMAS.filter((l) => l.article === 'de' || l.article === 'het');
        if (alive) setNouns(source);
      } catch {
        if (alive) setNouns(LEMMAS.filter((l) => l.article === 'de' || l.article === 'het'));
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const start = () => {
    setPool(shuffle(nouns));
    setIdx(0);
    setScore(0);
    setCombo(0);
    setBestCombo(0);
    setCorrectCount(0);
    setTotal(0);
    setLastResult(null);
    setPop(null);
    setFlash(null);
    setNewRecord(false);
    setTimeLeft(RUSH_SECONDS);
    startedBestRef.current = best;
    lockedRef.current = false;
    setPhase('play');
  };

  useEffect(() => {
    if (phase !== 'play') return;
    const id = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  // Soft tick in the last 10 seconds.
  useEffect(() => {
    if (phase === 'play' && timeLeft > 0 && timeLeft <= 10) feedback.tick();
  }, [phase, timeLeft]);

  useEffect(() => {
    if (phase !== 'play' || timeLeft !== 0) return;
    setPhase('done');
    const record = score > startedBestRef.current && score > 0;
    setNewRecord(record);
    if (record) {
      fireConfetti(0.45);
      feedback.levelUp();
    } else {
      feedback.levelUp();
    }
    setBest((b) => {
      const next = Math.max(b, score);
      try {
        localStorage.setItem(BEST_KEY, String(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }, [phase, timeLeft, score]);

  const nextNoun = useCallback(() => {
    setIdx((i) => {
      const next = i + 1;
      if (next >= pool.length) {
        setPool((p) => shuffle(p));
        return 0;
      }
      return next;
    });
    setLastResult(null);
    lockedRef.current = false;
  }, [pool.length]);

  const answer = useCallback(
    (choice: 'de' | 'het') => {
      if (phase !== 'play' || !pool.length || lockedRef.current) return;
      const lemma = pool[idx % pool.length];
      if (!lemma || !lemma.article) return;
      lockedRef.current = true;
      const isCorrect = lemma.article === choice;
      const popId = Date.now();
      setTotal((t) => t + 1);
      if (isCorrect) {
        const mult = Math.min(5, 1 + Math.floor(combo / 2));
        const gained = 10 * mult;
        setScore((s) => s + gained);
        setPop({ id: popId, text: `+${gained}`, good: true });
        setCombo((c) => {
          const nc = c + 1;
          setBestCombo((b) => Math.max(b, nc));
          return nc;
        });
        setCorrectCount((c) => c + 1);
        setLastResult({ correct: true, answer: lemma.article });
        setFlash('correct');
        feedback.correct(combo + 1);
      } else {
        setCombo(0);
        setPop({ id: popId, text: '0', good: false });
        setLastResult({ correct: false, answer: lemma.article });
        setFlash('wrong');
        feedback.wrong();
      }
      later(() => setFlash(null), 280);
      later(() => {
        if (lockedRef.current) nextNoun();
      }, 640);
      later(() => setPop(null), 900);
    },
    [phase, pool, idx, combo, nextNoun],
  );

  const current = pool.length ? pool[idx % pool.length] : null;
  const mult = Math.min(5, 1 + Math.floor(combo / 2));
  const accuracy = total ? Math.round((correctCount / total) * 100) : 0;
  const timePct = timeLeft / RUSH_SECONDS;

  const swipeHint = useMemo(() => 'Swipe left = DE  •  Swipe right = HET', []);

  return (
    <div className="rounded-3xl border-2 border-line bg-surface p-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-black text-ink">de/het Swipe Rush</h3>
          <p className="text-xs font-bold text-muted">45 seconds • combo multiplier up to x5</p>
        </div>
        <div className="flex items-center gap-1 rounded-full bg-surface2 px-2.5 py-1 text-xs font-black text-ink" title="Best score">
          <Trophy size={14} className="text-brandOrange" /> {best}
        </div>
      </div>

      {phase === 'idle' && (
        <div className="mt-4 flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-line bg-surface2 px-4 py-6 text-center">
          <motion.p
            animate={{ scale: [1, 1.05, 1], rotate: [0, -1.5, 1.5, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            className="text-4xl font-black text-ink"
          >
            de ? het ?
          </motion.p>
          <p className="max-w-xs text-sm font-bold text-muted">
            Tap or swipe as fast as you can. Every 2 correct answers in a row raise your multiplier (x2, x3, x4, x5)!
          </p>
          {nouns.length === 0 ? (
            <p className="text-xs font-bold text-muted">Loading words…</p>
          ) : (
            <ChunkyButton color="orange" size="lg" icon={<Timer size={18} />} onClick={start}>
              Start Rush
            </ChunkyButton>
          )}
        </div>
      )}

      {phase === 'play' && current && (
        <div className="mt-3">
          <div className="flex items-center gap-2">
            <Timer size={16} className={timeLeft <= 10 ? 'animate-pulse text-brandRed' : 'text-brandOrange'} />
            <LiquidProgressBar value={timePct} tone={timeLeft <= 10 ? 'orange' : 'green'} className="flex-1" />
            <span className={`w-8 text-right text-sm font-black ${timeLeft <= 10 ? 'animate-pulse text-brandRed' : 'text-ink'}`}>{timeLeft}s</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-sm font-black">
            <span className="text-ink">
              Score: <span className="text-brandOrange">{score}</span>
            </span>
            {combo >= 2 ? (
              <motion.span
                key={combo}
                initial={{ scale: 0.7 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 500, damping: 15 }}
                className="inline-flex items-center gap-1 rounded-full bg-brandOrange px-2 py-0.5 text-xs text-white"
              >
                <Flame size={13} className="fill-yellow-300 text-yellow-300" /> x{mult} combo
              </motion.span>
            ) : (
              <span className="text-xs font-bold text-muted">combo x1</span>
            )}
          </div>

          <div
            onPointerDown={(e) => {
              pointerX.current = e.clientX;
            }}
            onPointerUp={(e) => {
              if (pointerX.current === null) return;
              const dx = e.clientX - pointerX.current;
              pointerX.current = null;
              if (Math.abs(dx) > 48) answer(dx < 0 ? 'de' : 'het');
            }}
            className={`relative mt-3 flex min-h-[150px] cursor-grab touch-pan-y select-none flex-col items-center justify-center rounded-3xl border-2 px-4 py-5 text-center transition-colors ${
              flash === 'correct'
                ? 'border-duolingo bg-emerald-50 dark:bg-emerald-500/15'
                : flash === 'wrong'
                  ? 'animate-shake border-brandRed bg-rose-50 dark:bg-rose-500/15'
                  : 'border-line bg-surface2'
            }`}
          >
            <AnimatePresence>
              {pop && (
                <span
                  key={pop.id}
                  className={`pointer-events-none absolute right-4 top-3 animate-float-up text-xl font-black ${pop.good ? 'text-duolingo' : 'text-brandRed'}`}
                >
                  {pop.text}
                </span>
              )}
            </AnimatePresence>
            <AnimatePresence mode="wait">
              <motion.div
                key={`${idx}-${current.id}`}
                initial={{ scale: 0.85, opacity: 0, y: 8 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.85, opacity: 0, y: -8 }}
                transition={{ duration: 0.16 }}
              >
                <p className="text-4xl font-black tracking-tight text-ink">{current.nl}</p>
                {lastResult ? (
                  <p className={`mt-2 text-sm font-black ${lastResult.correct ? 'text-emerald-600' : 'text-brandRed'}`}>
                    {lastResult.correct ? 'Good!' : `It is: ${lastResult.answer} ${current.nl}`} <span className="font-bold text-muted">— {current.en}</span>
                  </p>
                ) : (
                  <p className="mt-2 text-xs font-bold text-muted">de or het?</p>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => answer('de')}
              className="press3d flex items-center justify-center gap-2 rounded-2xl border-2 border-brandSkyDark bg-brandSky px-4 py-4 text-2xl font-black text-white"
            >
              <ArrowLeft size={20} /> DE
            </button>
            <button
              type="button"
              onClick={() => answer('het')}
              className="press3d flex items-center justify-center gap-2 rounded-2xl border-2 border-brandOrangeDark bg-brandOrange px-4 py-4 text-2xl font-black text-white"
            >
              HET <ArrowRight size={20} />
            </button>
          </div>
          <p className="mt-2 text-center text-[11px] font-bold text-muted">{swipeHint}</p>
        </div>
      )}

      {phase === 'done' && (
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          className="mt-4 flex flex-col items-center gap-2 rounded-2xl border-2 border-line bg-surface2 px-4 py-6 text-center"
        >
          <Trophy size={36} className="animate-trophy-pop text-brandOrange" />
          <p className="text-3xl font-black text-ink">{score} points</p>
          <p className="text-sm font-bold text-muted">
            {correctCount} of {total} right ({accuracy}%) • best combo x{bestCombo || 0}
          </p>
          {newRecord && <p className="animate-pop text-xs font-black uppercase tracking-wide text-duolingo">New record!</p>}
          <div className="mt-2 flex gap-2">
            <ChunkyButton color="green" icon={<RotateCcw size={16} />} onClick={start}>
              Again
            </ChunkyButton>
          </div>
        </motion.div>
      )}
    </div>
  );
}
