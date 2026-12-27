import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Eye, Headphones, Layers, RotateCcw, Volume2 } from 'lucide-react';
import { buildBlitzQueue, gradeCard, Rating, ratingFromLabel } from '../../engines/fsrsEngine';
import { feedback } from '../../engines/feedback';
import { cancelSpeech, prefetchSpeech, speakDutch } from '../../ai/speech';
import type { FSRSCardRow, LessonAst } from '../../types';
import type { SessionApi } from './types';
import { englishHint } from '../../utils/text';
import { ChunkyButton } from '../ui/ChunkyButton';
import { WordTile3D } from '../ui/WordTile3D';

interface Item {
  row: FSRSCardRow;
  tries: number;
}

interface BlitzStageProps {
  day: number;
  rescue?: boolean;
  lesson: LessonAst;
  api: SessionApi;
  onComplete: () => void;
}

const KIND_LABEL: Record<string, string> = { word: 'WORD', phrase: 'SENTENCE', error: 'FIX MISTAKE' };

export function BlitzStage({ day, rescue = false, lesson, api, onComplete }: BlitzStageProps) {
  const [items, setItems] = useState<Item[] | null>(null);
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<'front' | 'reveal'>('front');
  const [textVisible, setTextVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [wrongPick, setWrongPick] = useState<'de' | 'het' | null>(null);
  const extraRef = useRef<Item[]>([]);
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    let alive = true;
    (async () => {
      try {
        const queue = await buildBlitzQueue(day, rescue ? 10 : 16, lesson);
        if (alive) setItems(queue.map((row) => ({ row, tries: 0 })));
      } catch (e) {
        console.error('Could not build the blitz queue', e);
        if (alive) setItems([]);
      }
    })();
    return () => {
      alive = false;
      cancelSpeech();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loaded = items !== null;
  const current = items && idx < items.length ? items[idx] : null;
  const articleCard = current?.row.kind === 'word' && Boolean(current.row.article);
  const totalPlanned = (items?.length ?? 0) + extraRef.current.length;

  // Audio-first: Dutch audio plays 0.6s before the text fades in.
  useEffect(() => {
    if (!loaded || !current) return;
    setPhase('front');
    setTextVisible(false);
    setWrongPick(null);
    const row = current.row;
    void speakDutch(row.front, { audioKey: row.audioKey, rate: 0.88 });
    // Warm the next card while this one is answered (no-op without a Gemini key or on a cache hit).
    const nextCard = items && idx + 1 < items.length ? items[idx + 1] : null;
    if (nextCard) prefetchSpeech(nextCard.row.front);
    const t = window.setTimeout(() => setTextVisible(true), 600);
    api.setFraction(items && items.length ? Math.min(1, idx / Math.max(items.length, totalPlanned, 1)) : 0);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, loaded]);

  useEffect(() => {
    return () => cancelSpeech();
  }, []);

  const next = (requeue?: Item) => {
    if (!items) return;
    if (requeue) extraRef.current.push(requeue);
    const nextIdx = idx + 1;
    if (nextIdx < items.length) {
      setIdx(nextIdx);
    } else if (extraRef.current.length) {
      const merged = [...items, ...extraRef.current];
      extraRef.current = [];
      setItems(merged);
      setIdx(nextIdx);
    } else {
      api.setFraction(1);
      onComplete();
    }
  };

  const answerArticle = async (choice: 'de' | 'het') => {
    if (!current || busy) return;
    const item = current;
    const row = item.row;
    if (!row.article) return;
    setBusy(true);
    try {
      if (choice === row.article) {
        await gradeCard(row, Rating.Good);
        setWrongPick(null);
        await api.correct(`${row.article} ${row.front}${row.back ? ' — ' + row.back : ''}`, 10);
        setBusy(false);
        next();
      } else {
        await gradeCard(row, Rating.Again);
        setWrongPick(choice);
        const requeue = item.tries < 2 ? { row, tries: item.tries + 1 } : undefined;
        await api.wrong({
          title: 'Almost!',
          message: requeue ? 'This card comes back later.' : 'This card comes back tomorrow.',
          correction: `${row.article} ${row.front}${row.back ? ' — ' + row.back : ''}`,
        });
        setBusy(false);
        next(requeue);
      }
    } catch (e) {
      console.error(e);
      setBusy(false);
    }
  };

  const rateCard = async (label: 'again' | 'hard' | 'good' | 'easy') => {
    if (!current || busy) return;
    const item = current;
    const row = item.row;
    setBusy(true);
    try {
      if (label === 'again') {
        // The answer was already revealed. Do not show a wrong-answer drawer again: just schedule it for later.
        await gradeCard(row, Rating.Again);
        const requeue = item.tries < 2 ? { row, tries: item.tries + 1 } : undefined;
        api.resetCombo();
        feedback.again();
        setBusy(false);
        next(requeue);
      } else {
        await gradeCard(row, ratingFromLabel(label));
        await api.correct(label === 'easy' ? 'Easy, great!' : label === 'hard' ? 'Still remembered, good!' : 'Nice work!', label === 'hard' ? 8 : 10);
        setBusy(false);
        next();
      }
    } catch (e) {
      console.error(e);
      setBusy(false);
    }
  };

  if (!loaded) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-3xl border-2 border-line bg-surface px-4 py-10 text-center">
        <Layers size={30} className="animate-pulse text-brandPurple" />
        <p className="text-sm font-extrabold text-ink">Setting up FSRS cards…</p>
        <p className="text-xs font-bold text-muted">We are choosing your reviews and new words for today.</p>
      </div>
    );
  }

  if (!current) {
    return (
      <div className="rounded-3xl border-2 border-line bg-surface p-5 text-center">
        <p className="text-lg font-black text-ink">No cards due today</p>
        <p className="mt-1 text-sm font-bold text-muted">You are all caught up! Continue to the next step.</p>
        <div className="mt-4">
          <ChunkyButton full color="green" onClick={onComplete}>
            Continue
          </ChunkyButton>
        </div>
      </div>
    );
  }

  const row = current.row;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs font-black uppercase tracking-wide text-muted">
        <span className="inline-flex items-center gap-1.5">
          <Layers size={14} /> FSRS Blitz {rescue ? '• Rescue' : ''}
        </span>
        <span>
          {idx + 1} / {Math.max(items?.length ?? 0, totalPlanned)}
        </span>
      </div>

      <motion.div
        key={row.id}
        initial={{ opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 26 }}
        className="rounded-3xl border-2 border-line bg-surface p-5 text-center"
      >
        <div className="flex items-center justify-center gap-2">
          <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wider ${row.kind === 'error' ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-200' : row.kind === 'phrase' ? 'bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-200' : 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-200'}`}>
            {KIND_LABEL[row.kind] ?? 'WORD'}
          </span>
          {row.kind === 'word' && !row.article && <span className="text-[11px] font-bold text-muted">hear → remember → repeat</span>}
        </div>

        <button
          type="button"
          onClick={() => void speakDutch(row.front, { audioKey: row.audioKey, rate: 0.85 })}
          className="mx-auto mt-3 flex h-14 w-14 items-center justify-center rounded-full border-2 border-brandSkyDark bg-brandSky text-white active:translate-y-[2px]"
          aria-label="Listen"
        >
          <Volume2 size={26} />
        </button>

        {/* Prompt text fades in 0.6s after the audio starts */}
        <div className={`mt-3 transition-all duration-500 ${textVisible ? 'opacity-100 blur-0' : 'opacity-0 blur-sm'}`}>
          {articleCard ? (
            <>
              <p className="text-4xl font-black tracking-tight text-ink">{row.front}</p>
              <p className="mt-1 text-sm font-bold text-muted">de or het?</p>
            </>
          ) : row.kind === 'error' ? (
            <>
              <p className="text-xs font-black uppercase tracking-wide text-brandRed">Fix this sentence</p>
              <p className="mt-1 text-2xl font-extrabold leading-snug text-ink">{row.front}</p>
            </>
          ) : (
            <p className={`${row.kind === 'phrase' ? 'text-2xl' : 'text-4xl'} font-black leading-snug tracking-tight text-ink`}>{row.front}</p>
          )}
        </div>

        {/* Article choice */}
        {articleCard && (
          <div className="mt-4 grid grid-cols-2 gap-3">
            <button
              type="button"
              disabled={busy || !textVisible}
              onClick={() => void answerArticle('de')}
              className={`press3d rounded-2xl border-2 border-brandSkyDark px-4 py-4 text-2xl font-black text-white disabled:opacity-60 ${wrongPick === 'de' ? 'animate-shake !border-rose-600 !bg-rose-400' : 'bg-brandSky'}`}
            >
              DE
            </button>
            <button
              type="button"
              disabled={busy || !textVisible}
              onClick={() => void answerArticle('het')}
              className={`press3d rounded-2xl border-2 border-brandOrangeDark px-4 py-4 text-2xl font-black text-white disabled:opacity-60 ${wrongPick === 'het' ? 'animate-shake !border-rose-600 !bg-rose-400' : 'bg-brandOrange'}`}
            >
              HET
            </button>
          </div>
        )}

        {/* Self-rated recall */}
        {!articleCard && phase === 'front' && (
          <div className="mt-4">
            <ChunkyButton full size="lg" color="purple" icon={<Eye size={18} />} disabled={busy || !textVisible} onClick={() => setPhase('reveal')}>
              Show answer
            </ChunkyButton>
            <p className="mt-2 text-[11px] font-bold text-muted">
              <Headphones size={11} className="mr-1 inline" />
              Say the answer out loud before you reveal it.
            </p>
          </div>
        )}

        <AnimatePresence initial={false}>
          {!articleCard && phase === 'reveal' && (
            <motion.div
              key="reveal"
              initial={{ opacity: 0, y: 10, rotateX: -12 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              style={{ transformPerspective: 800 }}
              className="mt-4"
            >
              <div className="rounded-2xl border-2 border-emerald-300 bg-emerald-50 px-3 py-3 text-left dark:border-emerald-500/40 dark:bg-emerald-500/10">
                <p className="text-lg font-black text-ink">{row.kind === 'word' && row.article ? `${row.article} ` : ''}{row.front} → <span className="text-emerald-700 dark:text-emerald-200">{row.back}</span></p>
                {englishHint(row.ar) && <p className="mt-1 text-xs font-bold text-ink/70">{englishHint(row.ar)}</p>}
                {row.example && <p className="mt-1 text-xs font-bold text-muted">{row.example}</p>}
              </div>
              <p className="mt-3 text-[11px] font-black uppercase tracking-wide text-muted">How well did you know it?</p>
              <div className="mt-1.5 grid grid-cols-4 gap-1.5">
              <WordTile3D state="wrong" size="sm" disabled={busy} onClick={() => void rateCard('again')} className="!flex-col !py-2 !text-xs">
                <RotateCcw size={14} />
                Again
              </WordTile3D>
              <WordTile3D state="idle" size="sm" disabled={busy} onClick={() => void rateCard('hard')} className="!flex-col !border-orange-400 !bg-orange-100 !py-2 !text-xs !text-orange-800 dark:!bg-orange-500/20 dark:!text-orange-100">
                Hard
              </WordTile3D>
              <WordTile3D state="correct" size="sm" disabled={busy} onClick={() => void rateCard('good')} className="!flex-col !py-2 !text-xs">
                Good
              </WordTile3D>
              <WordTile3D state="selected" size="sm" disabled={busy} onClick={() => void rateCard('easy')} className="!flex-col !py-2 !text-xs">
                Easy
              </WordTile3D>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
