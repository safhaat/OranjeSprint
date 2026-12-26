import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Flame, RotateCcw, Timer, Trophy } from 'lucide-react';
import { db } from '../../db/dexie';
import { LEMMAS } from '../../curriculum/seedLemmas';
import { feedback } from '../../engines/feedback';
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
  const [best, setBest] = useState<number>(() => Number(localStorage.getItem(BEST_KEY) ?? 0) || 0);
  const [flash, setFlash] = useState<'correct' | 'wrong' | null>(null);
  const pointerX = useRef<number | null>(null);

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
    setTimeLeft(RUSH_SECONDS);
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

  useEffect(() => {
    if (phase === 'play' && timeLeft === 0) {
      setPhase('done');
      feedback.levelUp();
      setBest((b) => {
        const next = Math.max(b, score);
        try {
          localStorage.setItem(BEST_KEY, String(next));
        } catch {
          /* ignore */
        }
        return next;
      });
    }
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
  }, [pool.length]);

  const answer = useCallback(
    (choice: 'de' | 'het') => {
      if (phase !== 'play' || !pool.length || lastResult) return;
      const lemma = pool[idx % pool.length];
      if (!lemma || !lemma.article) return;
      const isCorrect = lemma.article === choice;
      setTotal((t) => t + 1);
      if (isCorrect) {
        const mult = Math.min(5, 1 + Math.floor(combo / 2));
        const gained = 10 * mult;
        setScore((s) => s + gained);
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
        setLastResult({ correct: false, answer: lemma.article });
        setFlash('wrong');
        feedback.wrong();
      }
      window.setTimeout(() => setFlash(null), 260);
      window.setTimeout(() => {
        if (phase === 'play') {
          nextNoun();
        }
      }, 620);
    },
    [phase, pool, idx, lastResult, combo, nextNoun],
  );

  const current = pool.length ? pool[idx % pool.length] : null;
  const mult = Math.min(5, 1 + Math.floor(combo / 2));
  const accuracy = total ? Math.round((correctCount / total) * 100) : 0;
  const timePct = timeLeft / RUSH_SECONDS;

  const swipeHint = useMemo(() => 'Veeg links = DE  •  Veeg rechts = HET', []);

  return (
    <div className="rounded-3xl border-2 border-line bg-surface p-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-black text-ink">de/het Swipe Rush</h3>
          <p className="text-xs font-bold text-muted">45 seconden • combo-multiplier tot x5</p>
        </div>
        <div className="flex items-center gap-1 rounded-full bg-surface2 px-2.5 py-1 text-xs font-black text-ink">
          <Trophy size={14} className="text-brandOrange" /> {best}
        </div>
      </div>

      {phase === 'idle' && (
        <div className="mt-4 flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-line bg-surface2 px-4 py-6 text-center">
          <p className="text-4xl font-black text-ink">de ? het ?</p>
          <p className="max-w-xs text-sm font-bold text-muted">
            Tik of veeg zo snel als je kunt. Elke 2 goede antwoorden op rij verdubbelen je punten (x2, x3, x4, x5)!
          </p>
          {nouns.length === 0 ? (
            <p className="text-xs font-bold text-muted">Woorden laden…</p>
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
            <Timer size={16} className={timeLeft <= 10 ? 'text-brandRed' : 'text-brandOrange'} />
            <LiquidProgressBar value={timePct} tone={timeLeft <= 10 ? 'orange' : 'green'} className="flex-1" />
            <span className={`w-8 text-right text-sm font-black ${timeLeft <= 10 ? 'text-brandRed' : 'text-ink'}`}>{timeLeft}s</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-sm font-black">
            <span className="text-ink">
              Score: <span className="text-brandOrange">{score}</span>
            </span>
            {combo >= 2 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-brandOrange px-2 py-0.5 text-xs text-white">
                <Flame size={13} className="fill-yellow-300 text-yellow-300" /> x{mult} combo
              </span>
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
            className={`mt-3 flex min-h-[150px] cursor-grab touch-pan-y select-none flex-col items-center justify-center rounded-3xl border-2 px-4 py-5 text-center transition-colors ${
              flash === 'correct' ? 'border-duolingo bg-emerald-50 dark:bg-emerald-500/15' : flash === 'wrong' ? 'border-brandRed bg-rose-50 dark:bg-rose-500/15' : 'border-line bg-surface2'
            }`}
          >
            <AnimatePresence mode="wait">
              <motion.div key={`${idx}-${current.id}`} initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.85, opacity: 0 }} transition={{ duration: 0.15 }}>
                <p className="text-4xl font-black tracking-tight text-ink">{current.nl}</p>
                {lastResult ? (
                  <p className={`mt-2 text-sm font-black ${lastResult.correct ? 'text-emerald-600' : 'text-brandRed'}`}>
                    {lastResult.correct ? 'Goed!' : `Het is: ${lastResult.answer} ${current.nl}`} <span className="font-bold text-muted">— {current.en}</span>
                  </p>
                ) : (
                  <p className="mt-2 text-xs font-bold text-muted">de of het?</p>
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
        <div className="mt-4 flex flex-col items-center gap-2 rounded-2xl border-2 border-line bg-surface2 px-4 py-6 text-center">
          <Trophy size={36} className="text-brandOrange" />
          <p className="text-3xl font-black text-ink">{score} punten</p>
          <p className="text-sm font-bold text-muted">
            {correctCount} van {total} goed ({accuracy}%) • beste combo x{bestCombo || 0}
          </p>
          {score >= best && score > 0 && <p className="text-xs font-black uppercase tracking-wide text-duolingo">Nieuw record!</p>}
          <div className="mt-2 flex gap-2">
            <ChunkyButton color="green" icon={<RotateCcw size={16} />} onClick={start}>
              Opnieuw
            </ChunkyButton>
          </div>
        </div>
      )}
    </div>
  );
}
