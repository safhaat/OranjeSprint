import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Flame, Heart, ShieldCheck, Sparkles, Trophy, Volume2, X } from 'lucide-react';
import { getDay } from '../curriculum/curriculum90';
import { generateLesson, type LessonSource } from '../ai/providers';
import { cancelSpeech, speakDutch } from '../ai/speech';
import { audioKey } from '../ai/audioPack';
import { db } from '../db/dexie';
import { feedback, celebrateVictory, fireConfetti } from '../engines/feedback';
import type { ErrorInput } from '../engines/fsrsEngine';
import type { LessonAst } from '../types';
import { useApp } from '../state/AppContext';
import { formatNumber } from '../utils/date';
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
  spotlight: '2 • Visuele Spotlight',
  input: '3 • Lezen & Luisteren',
  writing: '4 • Schrijflab',
  speaking: '5 • Spreek-Boss',
  mini: 'Mini-dialoog',
};

const SOURCE_LABEL: Record<LessonSource, string> = {
  preloaded: 'vooraf geschreven les',
  gemini: 'AI-les (Gemini)',
  groq: 'AI-les (Groq)',
  offline: 'offline les',
};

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
      await api.correct('Goed geluisterd!', 10);
      setBusy(false);
      onComplete();
    } else {
      setWrongIdx(i);
      await api.wrong({ title: 'Bijna!', message: 'Luister nog eens naar het gesprek.', correction: `Het juiste antwoord is: ${q.options[q.answerIndex]}` });
      setWrongIdx(null);
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="rounded-3xl border-2 border-line bg-surface p-4">
        <p className="text-[11px] font-black uppercase tracking-wide text-brandOrange">Mini-dialoog</p>
        <h3 className="mt-0.5 text-lg font-black text-ink">{lesson.listening.title}</h3>
        <div className="mt-3 space-y-2">
          {lines.map((l, i) => (
            <button
              key={i}
              type="button"
              onClick={() => void speakDutch(l.text, { audioKey: audioKey.listen(day, i), rate: 0.88, voice: l.speaker === 'B' ? 'B' : 'A' })}
              className="flex w-full items-center gap-2 rounded-2xl border-2 border-line bg-surface2 px-3 py-2.5 text-left active:scale-[0.99]"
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
            {playing ? 'Bezig…' : 'Beluister het gesprek'}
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
  const [stageIdx, setStageIdx] = useState(0);
  const [fraction, setFraction] = useState(0);
  const [combo, setCombo] = useState(0);
  const comboRef = useRef(0);
  const maxComboRef = useRef(0);
  const xpRef = useRef(0);
  const [xp, setXp] = useState(0);
  const [feedbackState, setFeedbackState] = useState<FeedbackState | null>(null);
  const resolverRef = useRef<(() => void) | null>(null);
  const [victory, setVictory] = useState<{ firstTime: boolean; XP: number; known: number } | null>(null);
  const finishingRef = useRef(false);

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
        setLoadError(e instanceof Error ? e.message : 'Les laden mislukt.');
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
      await showFeedback({ kind: 'correct', title: 'Lekker bezig!', message, xp: total, buttonLabel: 'DOORGAAN' });
    },
    [addXpLocal, showFeedback],
  );

  const wrong = useCallback(
    async (opts: { title?: string; message?: string; correction: string }) => {
      comboRef.current = 0;
      setCombo(0);
      feedback.wrong();
      await showFeedback({
        kind: 'wrong',
        title: opts.title ?? 'Bijna!',
        message: opts.message,
        correction: opts.correction,
        buttonLabel: 'BEGREPEN',
      });
    },
    [showFeedback],
  );

  const recordErrorApi = useCallback(
    async (e: ErrorInput) => {
      try {
        await recordError({ ...e, day: e.day ?? day });
      } catch (err) {
        console.error('Fout loggen mislukt', err);
      }
    },
    [day, recordError],
  );

  const api: SessionApi = {
    combo,
    addXp: addXpLocal,
    correct,
    wrong,
    setFraction: (f) => setFraction(Math.max(0, Math.min(1, f))),
    recordError: recordErrorApi,
  };

  const finish = useCallback(async () => {
    if (finishingRef.current) return;
    finishingRef.current = true;
    cancelSpeech();
    celebrateVictory();
    let firstTime = false;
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
      if (maxComboRef.current > 0) noteCombo(maxComboRef.current);
      const known = profile.knownWords;
      setVictory({ firstTime, XP: gained, known });
    } catch (e) {
      console.error('Afronden mislukt', e);
      setVictory({ firstTime: false, XP: gained, known: profile.knownWords });
    } finally {
      finishingRef.current = false;
    }
  }, [mode, day, completeDay, touchStudy, addXp, refresh, noteCombo, profile.knownWords]);

  const handleStageComplete = useCallback(() => {
    if (stageIdx + 1 >= stages.length) {
      void finish();
    } else {
      setStageIdx((i) => i + 1);
      setFraction(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageIdx, stages.length, finish]);

  const currentStage = stages[Math.min(stageIdx, stages.length - 1)];
  const overall = (stageIdx + fraction) / stages.length;

  // ---------- Victory screen ----------
  if (victory) {
    const recognition = Math.min(100, Math.round((victory.known / 2500) * 100));
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-page">
        <div className="safe-bottom mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center px-5 py-8">
          <motion.div initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 18 }} className="w-full rounded-3xl border-2 border-line bg-surface p-6 text-center shadow-xl">
            {mode === 'full' ? (
              <>
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-brandOrange/15">
                  <Trophy size={44} className="text-brandOrange" />
                </div>
                <p className="mt-3 text-[11px] font-black uppercase tracking-widest text-brandOrange">Boss verslagen</p>
                <h1 className="mt-1 text-3xl font-black leading-tight text-ink">{plan.isMilestone ? 'Chest geopend!' : `Dag ${day} klaar!`}</h1>
                <p className="mt-1 text-sm font-bold text-muted">{plan.title}</p>
                <p className="mt-4 rounded-2xl bg-surface2 px-3 py-3 text-base font-extrabold text-ink">
                  Je herkent nu <span className="text-duolingo">{recognition}%</span> van het alledaagse gesproken Nederlands.
                </p>
              </>
            ) : (
              <>
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-orange-100 dark:bg-orange-500/20">
                  <ShieldCheck size={44} className="text-brandOrange" />
                </div>
                <p className="mt-3 text-[11px] font-black uppercase tracking-widest text-brandOrange">5-minuten redding</p>
                <h1 className="mt-1 text-3xl font-black leading-tight text-ink">Streak gered!</h1>
                <p className="mt-1 text-sm font-bold text-muted">Je 90-dagenreeks leeft verder. Morgen pak je de volle sessie weer op.</p>
              </>
            )}

            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18, duration: 0.3 }} className="mt-5 grid grid-cols-3 gap-2">
              <div className="rounded-2xl border-2 border-line bg-surface2 px-2 py-3">
                <p className="text-xl font-black text-brandOrange">+{victory.XP}</p>
                <p className="text-[10px] font-black uppercase tracking-wide text-muted">XP</p>
              </div>
              <div className="rounded-2xl border-2 border-line bg-surface2 px-2 py-3">
                <p className="text-xl font-black text-brandPurple">x{maxComboRef.current}</p>
                <p className="text-[10px] font-black uppercase tracking-wide text-muted">Beste combo</p>
              </div>
              <div className="rounded-2xl border-2 border-line bg-surface2 px-2 py-3">
                <p className="text-xl font-black text-brandSky">{formatNumber(victory.known)}</p>
                <p className="text-[10px] font-black uppercase tracking-wide text-muted">Woorden</p>
              </div>
            </motion.div>

            {mode === 'full' && victory.firstTime && (
              <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-100">
                <Sparkles size={13} /> Nieuwe dag voltooid — {plan.isMilestone ? 'chest-beloning verzilverd!' : 'goed bezig!'}
              </p>
            )}
            {mode === 'full' && !victory.firstTime && <p className="mt-3 text-xs font-bold text-muted">Herhaling afgerond. Je FSRS-kaarten zijn bijgewerkt.</p>}

            <div className="mt-5">
              <ChunkyButton
                full
                size="lg"
                color={mode === 'full' ? 'green' : 'orange'}
                onClick={() => {
                  if (plan.isMilestone && mode === 'full') fireConfetti(0.5);
                  onExit();
                }}
              >
                Terug naar het pad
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
            aria-label="Sessie verlaten"
            onClick={() => {
              cancelSpeech();
              onExit();
            }}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-line bg-surface text-muted active:translate-y-[1px]"
          >
            <X size={20} strokeWidth={3} />
          </button>
          <LiquidProgressBar value={overall} combo={combo} className="flex-1" />
          <span className="shrink-0 rounded-xl border-2 border-line bg-surface px-2 py-1 text-xs font-black text-brandOrange">{xp} XP</span>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-md px-4 pb-44 pt-3">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-[11px] font-black uppercase tracking-wide text-muted">
                {mode === 'rescue' ? `5-min redding • Dag ${day}` : `Dag ${day} • ${plan.cefr} • ${plan.title}`}
              </p>
              <p className="text-sm font-black text-ink">{STAGE_LABEL[currentStage]}</p>
            </div>
            {mode === 'rescue' && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-orange-100 px-2 py-1 text-[10px] font-black uppercase text-brandOrange dark:bg-orange-500/20">
                <Flame size={12} /> streak
              </span>
            )}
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
              <p className="text-sm font-extrabold text-ink">Les klaarzetten…</p>
              <p className="text-xs font-bold text-muted">FSRS-kaarten, audio en concepten worden geladen.</p>
            </div>
          )}

          {loadError && !loading && (
            <div className="rounded-3xl border-2 border-rose-300 bg-rose-50 p-5 text-center dark:border-rose-500/40 dark:bg-rose-500/10">
              <Heart size={30} className="mx-auto text-brandRed" />
              <p className="mt-2 text-lg font-black text-ink">Les laden mislukt</p>
              <p className="mt-1 text-sm font-bold text-muted">{loadError}</p>
              <div className="mt-4">
                <ChunkyButton full color="red" onClick={onExit}>
                  Terug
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
              {source !== 'preloaded' && <p className="mt-4 text-center text-[11px] font-bold text-muted">Lesbron: {SOURCE_LABEL[source]}</p>}
            </>
          )}
        </div>
      </main>

      <FeedbackDrawer feedback={feedbackState} onContinue={continueFeedback} />
    </div>
  );
}
