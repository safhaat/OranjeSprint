import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Flame, Heart, ShieldCheck, Sparkles, Trophy, Volume2, X } from 'lucide-react';
import { getDay } from '../curriculum/curriculum90';
import { generateLesson, type LessonSource } from '../ai/providers';
import { cancelSpeech, speakDutch } from '../ai/speech';
import { audioKey } from '../ai/audioPack';
import { db } from '../db/dexie';
import { feedback, celebrateVictory, celebrateChest, fireConfetti, burstConfetti } from '../engines/feedback';
import { countKnownWords, type ErrorInput } from '../engines/fsrsEngine';
import type { LessonAst } from '../types';
import { useApp } from '../state/AppContext';
import { formatNumber } from '../utils/date';
import { clearSessionStage, loadSessionStage, saveSessionStage } from '../utils/sessionProgress';
import { AnimatedNumber } from '../utils/AnimatedNumber';
import type { FeedbackState } from '../components/ui';
import { FeedbackDrawer, LiquidProgressBar, ChunkyButton, WordTile3D } from '../components/ui';
import type { SessionApi } from '../components/session/types';
import { BlitzStage } from '../components/session/BlitzStage';
import { SpotlightStage } from '../components/session/SpotlightStage';
import { InputStage } from '../components/session/InputStage';
import { WritingStage } from '../components/session/WritingStage';
import { SpeakingStage } from '../components/session/SpeakingStage';

interface DailySessionProps {
  day: number;
  mode: 'full' | 'rescue';
  onExit: () => void;
}

const FULL_STAGES = ['blitz', 'spotlight', 'input', 'writing', 'speaking'] as const;
const RESCUE_STAGES = ['blitz', 'mini'] as const;

const STAGE_LABEL: Record<string, string> = {
  blitz: '1 • FSRS Blitz',
  spotlight: '2 • Visual Spotlight',
  input: '3 • Reading & Listening',
  writing: '4 • Writing Lab',
  speaking: '5 • Speaking Boss',
  mini: 'Mini-dialogue',
};

const SOURCE_LABEL: Record<LessonSource, string> = {
  preloaded: 'pre-written lesson',
  gemini: 'AI lesson (Gemini)',
  groq: 'AI lesson (Groq)',
  offline: 'offline lesson',
};

interface FloatingXp {
  id: number;
  amount: number;
}

/** Rescue mini-dialogue: listen to 3 lines and answer 1 gist question. */
function MiniDialogue({ lesson, day, api, onComplete }: { lesson: LessonAst; day: number; api: SessionApi; onComplete: () => void }) {
  const lines = lesson.listening.script.slice(0, 3);
  const q = lesson.listening.gistQuestion;
  const [playing, setPlaying] = useState(false);
  const [wrongIdx, setWrongIdx] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => () => cancelSpeech(), []);

  const playAll = async () => {
    setPlaying(true);
    cancelSpeech();
    for (let i = 0; i < lines.length; i++) {
      await new Promise<void>((resolve) => {
        void speakDutch(lines[i].text, { audioKey: audioKey.listen(day, i), rate: 0.88, voice: lines[i].speaker === 'B' ? 'B' : 'A', onEnd: resolve });
        window.setTimeout(resolve, Math.max(25000, lines[i].text.length * 200 + 8000));
      });
    }
    setPlaying(false);
  };

  const pick = async (i: number) => {
    if (busy) return;
    setBusy(true);
    if (i === q.answerIndex) {
      await api.correct('Good listening!', 10);
      setBusy(false);
      onComplete();
    } else {
      setWrongIdx(i);
      await api.wrong({ title: 'Almost!', message: 'Listen to the dialogue again.', correction: `The right answer is: ${q.options[q.answerIndex]}` });
      setWrongIdx(null);
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="rounded-3xl border-2 border-line bg-surface p-4">
        <p className="text-[11px] font-black uppercase tracking-wide text-brandOrange">Mini-dialogue</p>
        <h3 className="mt-0.5 text-lg font-black text-ink">{lesson.listening.title}</h3>
        <div className="mt-3 space-y-2">
          {lines.map((l, i) => (
            <button
              key={i}
              type="button"
              onClick={() => void speakDutch(l.text, { audioKey: audioKey.listen(day, i), rate: 0.88, voice: l.speaker === 'B' ? 'B' : 'A' })}
              className="flex w-full items-center gap-2 rounded-2xl border-2 border-line bg-surface2 px-3 py-2.5 text-left transition-transform active:scale-[0.99]"
            >
              <span className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-black text-white ${l.speaker === 'B' ? 'bg-brandOrange' : 'bg-brandSky'}`}>
                {l.speaker}
              </span>
              <span className="flex-1 text-sm font-bold text-ink">{l.text}</span>
              <Volume2 size={16} className="shrink-0 text-muted" />
            </button>
          ))}
        </div>
        <div className="mt-3">
          <ChunkyButton full color="sky" icon={<Volume2 size={16} />} disabled={playing} onClick={() => void playAll()}>
            {playing ? 'Playing…' : 'Play the dialogue'}
          </ChunkyButton>
        </div>
      </div>

      <div className="rounded-3xl border-2 border-line bg-surface p-4">
        <p className="text-sm font-black text-ink">{q.question}</p>
        <div className="mt-3 space-y-2">
          {q.options.map((opt, i) => (
            <WordTile3D key={i} size="md" state={wrongIdx === i ? 'wrong' : 'idle'} disabled={busy} onClick={() => void pick(i)} className="w-full !justify-start text-left normal-case">
              <span className="mr-2 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-surface2 text-xs font-black text-muted">{String.fromCharCode(65 + i)}</span>
              <span className="flex-1">{opt}</span>
            </WordTile3D>
          ))}
        </div>
      </div>
    </div>
  );
}

export function DailySession({ day, mode, onExit }: DailySessionProps) {
  const { profile, completeDay, touchStudy, refresh, addXp, noteCombo, recordError } = useApp();
  const plan = useMemo(() => getDay(day), [day]);
  const stages: readonly string[] = mode === 'rescue' ? RESCUE_STAGES : FULL_STAGES;

  const [lesson, setLesson] = useState<LessonAst | null>(null);
  const [source, setSource] = useState<LessonSource>('offline');
  const [warning, setWarning] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  // Resume at the stage the learner left off at, if they closed the session early before.
  const [stageIdx, setStageIdx] = useState(() => loadSessionStage(mode, day, stages.length));
  const [fraction, setFraction] = useState(0);
  const [combo, setCombo] = useState(0);
  const comboRef = useRef(0);
  const maxComboRef = useRef(0);
  const xpRef = useRef(0);
  const [xp, setXp] = useState(0);
  const [feedbackState, setFeedbackState] = useState<FeedbackState | null>(null);
  const resolverRef = useRef<(() => void) | null>(null);
  const [victory, setVictory] = useState<{ firstTime: boolean; XP: number; known: number; chest: boolean } | null>(null);
  const finishingRef = useRef(false);
  const popupIdRef = useRef(0);
  const [popups, setPopups] = useState<FloatingXp[]>([]);
  const [comboBurst, setComboBurst] = useState<{ id: number; combo: number } | null>(null);
  const timersRef = useRef<number[]>([]);

  const later = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  }, []);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      timers.length = 0;
    };
  }, []);

  // Load lesson (cache -> AI -> offline fallback)
  useEffect(() => {
    let alive = true;
    setLoading(true);
    setLoadError(null);
    generateLesson(day)
      .then((res) => {
        if (!alive) return;
        setLesson(res.lesson);
        setSource(res.source);
        setWarning(res.warning ?? null);
        setLoading(false);
      })
      .catch((e) => {
        if (!alive) return;
        setLoadError(e instanceof Error ? e.message : 'Could not load the lesson.');
        setLoading(false);
      });
    return () => {
      alive = false;
      cancelSpeech();
    };
  }, [day]);

  useEffect(() => {
    feedback.unlock();
  }, []);

  const showFeedback = useCallback((state: FeedbackState) => {
    return new Promise<void>((resolve) => {
      resolverRef.current = resolve;
      setFeedbackState(state);
    });
  }, []);

  const continueFeedback = useCallback(() => {
    const resolve = resolverRef.current;
    resolverRef.current = null;
    setFeedbackState(null);
    resolve?.();
  }, []);

  const addXpLocal = useCallback((n: number) => {
    if (!n) return;
    xpRef.current += n;
    setXp(xpRef.current);
  }, []);

  const resetCombo = useCallback(() => {
    comboRef.current = 0;
    setCombo(0);
  }, []);

  const correct = useCallback(
    async (message?: string, gain?: number) => {
      const next = comboRef.current + 1;
      comboRef.current = next;
      setCombo(next);
      if (next > maxComboRef.current) maxComboRef.current = next;
      const bonus = next >= 10 ? 10 : next >= 5 ? 5 : next >= 3 ? 3 : next >= 2 ? 2 : 0;
      const total = (gain ?? 10) + bonus;
      addXpLocal(total);
      feedback.correct(next);

      // Floating +XP pop near the header chip.
      const popId = ++popupIdRef.current;
      setPopups((p) => [...p.slice(-2), { id: popId, amount: total }]);
      later(() => setPopups((p) => p.filter((x) => x.id !== popId)), 1150);

      // Combo tier celebration: extra arpeggio, confetti burst and a banner.
      const isTier = next === 3 || next === 5 || next === 10 || (next > 10 && next % 5 === 0);
      if (isTier) {
        feedback.comboUp(next);
        if (next >= 5) burstConfetti(0.28, next >= 10 ? 60 : 40);
        setComboBurst({ id: popId, combo: next });
        later(() => setComboBurst((c) => (c && c.id === popId ? null : c)), 1000);
      }

      await showFeedback({ kind: 'correct', title: next >= 10 ? 'On fire!' : next >= 5 ? 'Great streak!' : 'Nice work!', message, xp: total, buttonLabel: 'CONTINUE' });
    },
    [addXpLocal, showFeedback, later],
  );

  const wrong = useCallback(
    async (opts: { title?: string; message?: string; correction: string }) => {
      comboRef.current = 0;
      setCombo(0);
      feedback.wrong();
      await showFeedback({
        kind: 'wrong',
        title: opts.title ?? 'Almost!',
        message: opts.message,
        correction: opts.correction,
        buttonLabel: 'GOT IT',
      });
    },
    [showFeedback],
  );

  const recordErrorApi = useCallback(
    async (e: ErrorInput) => {
      try {
        await recordError({ ...e, day: e.day ?? day });
      } catch (err) {
        console.error('Could not log the mistake', err);
      }
    },
    [day, recordError],
  );

  const api: SessionApi = {
    combo,
    addXp: addXpLocal,
    resetCombo,
    correct,
    wrong,
    setFraction: (f) => setFraction(Math.max(0, Math.min(1, f))),
    recordError: recordErrorApi,
  };

  const finish = useCallback(async () => {
    if (finishingRef.current) return;
    finishingRef.current = true;
    cancelSpeech();
    let firstTime = false;
    let chest = false;
    const gained = xpRef.current;
    try {
      if (mode === 'full') {
        const res = await completeDay(day, gained);
        firstTime = res.firstTime;
        touchStudy();
      } else {
        addXp(gained);
        touchStudy();
        const row = await db.days.get(day);
        if (row) await db.days.put({ ...row, rescueDone: true });
        else await db.days.put({ day, completed: false, stage: 0, xp: 0, rescueDone: true });
        await refresh();
      }
      // This session is done: its saved stage progress is no longer needed.
      clearSessionStage(mode, day);
      if (maxComboRef.current > 0) noteCombo(maxComboRef.current);
      let known = profile.knownWords;
      try {
        known = await countKnownWords();
      } catch {
        /* keep the profile value */
      }
      chest = plan.isMilestone && mode === 'full' && firstTime;
      setVictory({ firstTime, XP: gained, known, chest });
      celebrateVictory();
      if (chest) later(() => celebrateChest(), 750);
    } catch (e) {
      console.error('Could not finish the session', e);
      setVictory({ firstTime: false, XP: gained, known: profile.knownWords, chest: false });
      celebrateVictory();
    } finally {
      finishingRef.current = false;
    }
  }, [mode, day, completeDay, touchStudy, addXp, refresh, noteCombo, profile.knownWords, plan.isMilestone, later]);

  const handleStageComplete = useCallback(() => {
    const nextIdx = stageIdx + 1;
    if (nextIdx >= stages.length) {
      void finish();
    } else {
      feedback.levelUp();
      // Save progress so leaving with X and coming back continues at this stage.
      saveSessionStage(mode, day, nextIdx);
      setStageIdx(nextIdx);
      setFraction(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageIdx, stages.length, finish, mode, day]);

  const currentStage = stages[Math.min(stageIdx, stages.length - 1)];
  const overall = (stageIdx + fraction) / stages.length;

  // ---------- Victory screen ----------
  if (victory) {
    const recognition = Math.min(100, Math.round((victory.known / 2500) * 100));
    const statTiles: { value: number; label: string; color: string; delay: number; prefix?: string }[] = [
      { value: victory.XP, label: 'XP', color: 'text-brandOrange', delay: 0.2, prefix: '+' },
      { value: maxComboRef.current, label: 'Best combo', color: 'text-brandPurple', delay: 0.3, prefix: 'x' },
      { value: victory.known, label: 'Words', color: 'text-brandSky', delay: 0.4 },
    ];
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-page">
        <div className="safe-bottom mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center px-5 py-8">
          <motion.div
            initial={{ scale: 0.72, opacity: 0, y: 24 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 240, damping: 18 }}
            className="relative w-full overflow-hidden rounded-3xl border-2 border-line bg-surface p-6 text-center shadow-xl"
          >
            <div className="pointer-events-none absolute inset-x-0 -top-16 h-36 bg-gradient-to-b from-brandOrange/20 to-transparent" />
            {mode === 'full' ? (
              <>
                <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-brandOrange/15">
                  {!victory.chest && (
                    <>
                      <motion.span
                        className="absolute -left-2 top-1 text-amber-400"
                        animate={{ scale: [0.7, 1.15, 0.7], opacity: [0.4, 1, 0.4] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                      >
                        <Sparkles size={14} />
                      </motion.span>
                      <motion.span
                        className="absolute -right-1 bottom-2 text-brandSky"
                        animate={{ scale: [1.1, 0.7, 1.1], opacity: [1, 0.4, 1] }}
                        transition={{ duration: 1.7, repeat: Infinity }}
                      >
                        <Sparkles size={12} />
                      </motion.span>
                    </>
                  )}
                  <motion.span
                    initial={{ scale: 0, rotate: -25 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 12, delay: 0.1 }}
                    className={victory.chest ? 'animate-trophy-pop' : ''}
                  >
                    <Trophy size={44} className="text-brandOrange" />
                  </motion.span>
                </div>
                <p className="relative mt-3 text-[11px] font-black uppercase tracking-widest text-brandOrange">
                  {victory.chest ? 'Chest reward' : 'Boss defeated'}
                </p>
                <h1 className="relative mt-1 text-3xl font-black leading-tight text-ink">
                  {victory.chest ? 'Chest opened!' : `Day ${day} done!`}
                </h1>
                <p className="relative mt-1 text-sm font-bold text-muted">{plan.title}</p>
                <p className="relative mt-4 rounded-2xl bg-surface2 px-3 py-3 text-base font-extrabold text-ink">
                  You now understand{' '}
                  <span className="text-duolingo">
                    <AnimatedNumber value={recognition} duration={900} />%
                  </span>{' '}
                  of everyday spoken Dutch.
                </p>
              </>
            ) : (
              <>
                <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-orange-100 dark:bg-orange-500/20">
                  <motion.span
                    initial={{ scale: 0, rotate: -20 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 13, delay: 0.1 }}
                  >
                    <ShieldCheck size={44} className="text-brandOrange" />
                  </motion.span>
                </div>
                <p className="relative mt-3 text-[11px] font-black uppercase tracking-widest text-brandOrange">5-minute rescue</p>
                <h1 className="relative mt-1 text-3xl font-black leading-tight text-ink">Streak saved!</h1>
                <p className="relative mt-1 text-sm font-bold text-muted">Your 90-day run lives on. Pick up the full session again tomorrow.</p>
              </>
            )}

            <div className="relative mt-5 grid grid-cols-3 gap-2">
              {statTiles.map((s) => (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, y: 14, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: s.delay, type: 'spring', stiffness: 360, damping: 20 }}
                  className="rounded-2xl border-2 border-line bg-surface2 px-2 py-3"
                >
                  <p className={`text-xl font-black ${s.color}`}>
                    {s.prefix}
                    <AnimatedNumber value={s.value} duration={850} />
                  </p>
                  <p className="text-[10px] font-black uppercase tracking-wide text-muted">{s.label}</p>
                </motion.div>
              ))}
            </div>

            {mode === 'full' && victory.firstTime && (
              <motion.p
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5, type: 'spring', stiffness: 420, damping: 16 }}
                className="relative mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-100"
              >
                <Sparkles size={13} /> New day complete — {victory.chest ? 'chest reward claimed!' : 'nice work!'}
              </motion.p>
            )}
            {mode === 'full' && !victory.firstTime && <p className="relative mt-3 text-xs font-bold text-muted">Review finished. Your FSRS cards are updated.</p>}

            <div className="relative mt-5">
              <ChunkyButton
                full
                size="lg"
                color={mode === 'full' ? 'green' : 'orange'}
                onClick={() => {
                  if (plan.isMilestone && mode === 'full') fireConfetti(0.5);
                  onExit();
                }}
              >
                Back to the path
              </ChunkyButton>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  // ---------- Header + stage runner ----------
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-page">
      <header className="safe-top glass sticky top-0 z-30 border-b-2 border-line">
        <div className="mx-auto flex w-full max-w-md items-center gap-3 px-4 py-3">
          <button
            type="button"
            aria-label="Leave session"
            onClick={() => {
              cancelSpeech();
              // Keep the XP earned so far when leaving early.
              if (xpRef.current > 0) {
                addXp(xpRef.current);
                xpRef.current = 0;
              }
              feedback.tap();
              onExit();
            }}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-line bg-surface text-muted transition-transform active:translate-y-[1px] active:scale-95"
          >
            <X size={20} strokeWidth={3} />
          </button>
          <LiquidProgressBar value={overall} combo={combo} className="flex-1" />
          <motion.span
            key={Math.floor(xp / 10)}
            initial={{ scale: 0.85 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 520, damping: 16 }}
            className="shrink-0 rounded-xl border-2 border-line bg-surface px-2 py-1 text-xs font-black text-brandOrange"
          >
            <AnimatedNumber value={xp} duration={350} /> XP
          </motion.span>
        </div>
      </header>

      {/* Floating XP pops and combo banner */}
      <div className="pointer-events-none fixed right-5 top-[66px] z-[60] flex flex-col items-end gap-0.5">
        <AnimatePresence>
          {popups.map((p) => (
            <span key={p.id} className="animate-float-up text-sm font-black text-brandOrange drop-shadow-sm">
              +{p.amount} XP
            </span>
          ))}
        </AnimatePresence>
      </div>
      <div className="pointer-events-none fixed inset-x-0 top-[72px] z-[60] flex justify-center px-4">
        <AnimatePresence>
          {comboBurst && (
            <motion.div
              key={comboBurst.id}
              initial={{ scale: 0.5, opacity: 0, y: 8 }}
              animate={{ scale: [0.5, 1.12, 1], opacity: [0, 1, 1], y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: -10 }}
              transition={{ duration: 0.4, times: [0, 0.6, 1] }}
              className="flex items-center gap-1.5 rounded-full border-2 border-brandOrangeDark bg-brandOrange px-3.5 py-1.5 text-sm font-black uppercase tracking-wide text-white shadow-lg"
            >
              <Flame size={16} className="fill-yellow-300 text-yellow-300" />
              Combo x{comboBurst.combo}!
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-md px-4 pb-44 pt-3">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-[11px] font-black uppercase tracking-wide text-muted">
                {mode === 'rescue' ? `5-min rescue • Day ${day}` : `Day ${day} • ${plan.cefr} • ${plan.title}`}
              </p>
              <motion.p key={currentStage} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="text-sm font-black text-ink">
                {STAGE_LABEL[currentStage]}
              </motion.p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <div className="flex gap-1" aria-hidden="true">
                {stages.map((s, i) => (
                  <span
                    key={s}
                    className={`h-1.5 rounded-full transition-all duration-300 ${i < stageIdx ? 'w-4 bg-duolingo' : i === stageIdx ? 'w-6 bg-brandOrange' : 'w-3 bg-line'}`}
                  />
                ))}
              </div>
              {mode === 'rescue' && (
                <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-2 py-1 text-[10px] font-black uppercase text-brandOrange dark:bg-orange-500/20">
                  <Flame size={12} /> streak
                </span>
              )}
            </div>
          </div>

          {warning && (
            <div className="mb-3 rounded-2xl border-2 border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-100">
              {warning}
            </div>
          )}

          {loading && (
            <div className="flex flex-col items-center gap-3 rounded-3xl border-2 border-line bg-surface px-4 py-12 text-center">
              <div className="relative flex h-12 w-12 items-center justify-center">
                <div className="absolute inset-0 animate-spin rounded-full border-4 border-line border-t-brandOrange" />
                <Sparkles size={18} className="animate-pulse text-brandOrange" />
              </div>
              <p className="text-sm font-extrabold text-ink">Setting up your lesson…</p>
              <p className="text-xs font-bold text-muted">FSRS cards, audio and concepts are loading.</p>
            </div>
          )}

          {loadError && !loading && (
            <div className="rounded-3xl border-2 border-rose-300 bg-rose-50 p-5 text-center dark:border-rose-500/40 dark:bg-rose-500/10">
              <Heart size={30} className="mx-auto text-brandRed" />
              <p className="mt-2 text-lg font-black text-ink">Could not load the lesson</p>
              <p className="mt-1 text-sm font-bold text-muted">{loadError}</p>
              <div className="mt-4">
                <ChunkyButton full color="red" onClick={onExit}>
                  Back
                </ChunkyButton>
              </div>
            </div>
          )}

          {!loading && lesson && !loadError && (
            <>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={currentStage}
                  initial={{ opacity: 0, x: 26 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -22 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                >
                  {currentStage === 'blitz' && (
                    <BlitzStage key={`blitz-${mode}-${day}`} day={day} rescue={mode === 'rescue'} lesson={lesson} api={api} onComplete={handleStageComplete} />
                  )}
                  {currentStage === 'spotlight' && <SpotlightStage key="spotlight" lesson={lesson} day={day} api={api} onComplete={handleStageComplete} />}
                  {currentStage === 'input' && <InputStage key="input" lesson={lesson} day={day} api={api} onComplete={handleStageComplete} />}
                  {currentStage === 'writing' && <WritingStage key="writing" lesson={lesson} day={day} api={api} onComplete={handleStageComplete} />}
                  {currentStage === 'speaking' && <SpeakingStage key="speaking" lesson={lesson} day={day} api={api} onComplete={handleStageComplete} />}
                  {currentStage === 'mini' && <MiniDialogue lesson={lesson} day={day} api={api} onComplete={handleStageComplete} />}
                </motion.div>
              </AnimatePresence>
              {source !== 'preloaded' && <p className="mt-4 text-center text-[11px] font-bold text-muted">Lesson source: {SOURCE_LABEL[source]}</p>}
            </>
          )}
        </div>
      </main>

      <FeedbackDrawer feedback={feedbackState} onContinue={continueFeedback} />
    </div>
  );
}
