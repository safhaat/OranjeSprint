import { useCallback, useMemo, useState } from 'react';
import { ArrowRight, Ear, Flame, RotateCcw, Trophy, Volume2 } from 'lucide-react';
import { MINIMAL_PAIRS } from '../../curriculum/kitTypes';
import { feedback, fireConfetti } from '../../engines/feedback';
import type { Phoneme } from '../../types';
import { speakDutch, speakWord } from '../../ai/speech';
import { MouthShapeSvg } from '../ast/MouthShapeSvg';
import { ChunkyButton } from '../ui/ChunkyButton';
import { LiquidProgressBar } from '../ui/LiquidProgressBar';

const SOUND_A: Phoneme[] = ['uu', 'uu', 'uu', 'uu', 'eu', 'eu', 'eu', 'ui'];
const SOUND_B: Phoneme[] = ['oe', 'oe', 'oe', 'oe', 'uu', 'ui', 'ui', 'ui'];

const ROUNDS = 10;
const BEST_KEY = 'oranje.arcade.sniper.best';

function readBest(): number {
  try {
    return Number(localStorage.getItem(BEST_KEY) ?? 0) || 0;
  } catch {
    return 0;
  }
}

interface Round {
  pairIndex: number;
  target: 'a' | 'b';
}

function makeRounds(): Round[] {
  const rounds: Round[] = [];
  for (let i = 0; i < ROUNDS; i++) {
    rounds.push({ pairIndex: Math.floor(Math.random() * MINIMAL_PAIRS.length), target: Math.random() < 0.5 ? 'a' : 'b' });
  }
  return rounds;
}

export function PhonemeSniper() {
  const [rounds, setRounds] = useState<Round[]>(() => makeRounds());
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<'a' | 'b' | null>(null);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [best, setBest] = useState<number>(() => readBest());
  const [newRecord, setNewRecord] = useState(false);

  const current = rounds[round];
  const pair = current ? MINIMAL_PAIRS[current.pairIndex] : null;
  const targetWord = pair && current ? (current.target === 'a' ? pair.a : pair.b) : '';
  const soundFor = useMemo(() => {
    if (!pair || !current) return { a: 'ui' as Phoneme, b: 'oe' as Phoneme, target: 'ui' as Phoneme };
    const idx = MINIMAL_PAIRS.indexOf(pair);
    return {
      a: SOUND_A[idx] ?? 'ui',
      b: SOUND_B[idx] ?? 'oe',
      target: current.target === 'a' ? SOUND_A[idx] ?? 'ui' : SOUND_B[idx] ?? 'oe',
    };
  }, [pair, current]);

  const playTarget = useCallback(() => {
    if (!targetWord) return;
    void speakDutch(targetWord, { rate: 0.78 });
  }, [targetWord]);

  const restart = () => {
    setRounds(makeRounds());
    setRound(0);
    setPicked(null);
    setScore(0);
    setCombo(0);
    setBestCombo(0);
    setCorrectCount(0);
    setNewRecord(false);
  };

  const pick = (side: 'a' | 'b') => {
    if (!current || !pair || picked) return;
    setPicked(side);
    if (side === current.target) {
      const nextCombo = combo + 1;
      setScore((s) => s + 10 + Math.min(10, combo * 2));
      feedback.correct(nextCombo);
      setCombo(nextCombo);
      setBestCombo((b) => Math.max(b, nextCombo));
      setCorrectCount((c) => c + 1);
    } else {
      setCombo(0);
      feedback.wrong();
    }
  };

  const next = () => {
    if (round + 1 >= rounds.length) {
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
      setPicked(null);
      setRound(rounds.length);
      return;
    }
    setPicked(null);
    setRound((r) => r + 1);
  };

  if (round >= rounds.length || !pair || !current) {
    const acc = rounds.length ? Math.round((correctCount / rounds.length) * 100) : 0;
    return (
      <div className="rounded-3xl border-2 border-line bg-surface p-4">
        <h3 className="text-lg font-black text-ink">Phoneme Sniper</h3>
        <div className="mt-4 flex flex-col items-center gap-2 rounded-2xl border-2 border-line bg-surface2 px-4 py-6 text-center">
          <Ear size={36} className="animate-trophy-pop text-brandSky" />
          <p className="text-3xl font-black text-ink">{score} points</p>
          <p className="text-sm font-bold text-muted">
            {correctCount} of {rounds.length} heard ({acc}%) • best combo x{bestCombo || 0}
          </p>
          <p className="inline-flex items-center gap-1 text-xs font-black text-muted">
            <Trophy size={13} className="text-brandOrange" /> Best score: {best}
          </p>
          {newRecord && <p className="animate-pop text-xs font-black uppercase tracking-wide text-duolingo">New record!</p>}
          <div className="mt-2">
            <ChunkyButton color="sky" icon={<RotateCcw size={16} />} onClick={restart}>
              Again
            </ChunkyButton>
          </div>
        </div>
      </div>
    );
  }

  const correct = picked === current.target;
  const chosenSound = picked === 'a' ? soundFor.a : picked === 'b' ? soundFor.b : null;

  return (
    <div className="rounded-3xl border-2 border-line bg-surface p-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-black text-ink">Phoneme Sniper</h3>
          <p className="text-xs font-bold text-muted">ui / eu / uu / oe • listen and pick the word</p>
        </div>
        <span className="rounded-full bg-surface2 px-2.5 py-1 text-xs font-black text-ink">
          {round + 1}/{rounds.length}
        </span>
      </div>
      <div className="mt-2">
        <LiquidProgressBar value={round / rounds.length} tone="sky" />
      </div>

      <div className="mt-4 flex flex-col items-center gap-3 rounded-2xl border-2 border-line bg-surface2 px-4 py-5">
        <button
          type="button"
          onClick={playTarget}
          className="press3d inline-flex h-20 w-20 items-center justify-center rounded-full border-2 border-brandSkyDark bg-brandSky text-white"
          aria-label="Play the word"
        >
          <Volume2 size={34} />
        </button>
        <p className="text-xs font-bold text-muted">Tap to hear (0.8x). You can listen as often as you like.</p>
        <div className="grid w-full grid-cols-2 gap-3">
          {(['a', 'b'] as const).map((side) => {
            const word = side === 'a' ? pair.a : pair.b;
            const meaning = side === 'a' ? pair.enA : pair.enB;
            const isPicked = picked === side;
            const isRight = current.target === side;
            const cls =
              picked === null
                ? 'border-line bg-surface text-ink'
                : isRight
                  ? 'border-duolingo bg-emerald-50 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-100'
                  : isPicked
                    ? 'border-brandRed bg-rose-50 text-rose-800 dark:bg-rose-500/20 dark:text-rose-100'
                    : 'border-line bg-surface text-muted opacity-70';
            return (
              <button
                key={side}
                type="button"
                disabled={picked !== null}
                onClick={() => pick(side)}
                className={`press3d rounded-2xl border-2 px-3 py-4 text-center ${cls}`}
              >
                <span className="block text-2xl font-black">{word}</span>
                <span className="block text-xs font-bold opacity-80">{picked !== null ? meaning : side === 'a' ? 'left' : 'right'}</span>
              </button>
            );
          })}
        </div>
      </div>

      {picked !== null && (
        <div className={`mt-3 rounded-2xl border-2 p-3 ${correct ? 'border-duolingo bg-emerald-50 dark:bg-emerald-500/15' : 'border-brandRed bg-rose-50 dark:bg-rose-500/15'}`}>
          <div className="flex items-start gap-3">
            <div className="shrink-0">
              <MouthShapeSvg sound={correct ? soundFor.target : (chosenSound ?? soundFor.target)} size={104} showLabels />
            </div>
            <div className="min-w-0 flex-1">
              <p className={`text-base font-black ${correct ? 'text-emerald-700 dark:text-emerald-200' : 'text-rose-700 dark:text-rose-200'}`}>
                {correct ? `Good hearing: ${targetWord}` : `It was "${targetWord}" (${current.target === 'a' ? pair.enA : pair.enB})`}
              </p>
              <p className="mt-1 text-xs font-bold text-ink/80">
                {pair.a} ({pair.enA}) vs. {pair.b} ({pair.enB})
              </p>
              <button
                type="button"
                onClick={() => {
                  speakWord(pair.a);
                  window.setTimeout(() => speakWord(pair.b), 700);
                }}
                className="mt-2 inline-flex items-center gap-1 rounded-full border-2 border-line bg-surface px-2.5 py-1 text-xs font-extrabold text-brandSky"
              >
                <Volume2 size={13} /> Compare both
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mt-3">
        {picked !== null ? (
          <ChunkyButton full color={correct ? 'green' : 'red'} icon={<ArrowRight size={16} />} onClick={next}>
            {round + 1 >= rounds.length ? 'Done' : 'Next'}
          </ChunkyButton>
        ) : (
          <p className="flex items-center justify-center gap-2 text-center text-xs font-bold text-muted">
            <span>
              Score: <span className="text-brandSky">{score}</span>
            </span>
            {combo >= 2 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-brandOrange px-2 py-0.5 text-[11px] font-black text-white">
                <Flame size={11} className="fill-yellow-300 text-yellow-300" /> x{combo} combo
              </span>
            )}
          </p>
        )}
      </div>
    </div>
  );
}
