import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Circle, Flag, MessageCircle, Mic, Send, Target, Timer, Volume2 } from 'lucide-react';
import { feedback } from '../../engines/feedback';
import type { ChatTurn, LessonAst } from '../../types';
import { getDay } from '../../curriculum/curriculum90';
import { roleplayReply } from '../../ai/providers';
import { cancelSpeech, listenOnceBrowser, prefetchSpeech, speakDutch } from '../../ai/speech';
import { evaluateTurnText } from '../../engines/speakingEvaluator';
import type { SessionApi } from './types';
import { SpeakPractice } from './SpeakPractice';
import { useVoiceInput } from './useVoiceInput';
import { ChunkyButton } from '../ui/ChunkyButton';
import { audioKey } from '../../ai/audioPack';

interface SpeakingStageProps {
  lesson: LessonAst;
  day: number;
  api: SessionApi;
  onComplete: () => void;
}

interface Bubble {
  role: 'user' | 'assistant';
  nl: string;
  en?: string;
  tipEn?: string;
}

function BossChat({ lesson, day, api, onComplete }: SpeakingStageProps) {
  const boss = lesson.speaking.boss;
  const plan = useMemo(() => getDay(day), [day]);
  const [bubbles, setBubbles] = useState<Bubble[]>([{ role: 'assistant', nl: boss.opening.nl, en: boss.opening.en }]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [missionDone, setMissionDone] = useState<boolean[]>(() => boss.mission.map(() => false));
  const [openEn, setOpenEn] = useState<Record<number, boolean>>({ 0: false });
  const [error, setError] = useState<string | null>(null);
  const voice = useVoiceInput();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const doneRef = useRef(false);
  const [victory, setVictory] = useState(false);

  useEffect(() => {
    void speakDutch(boss.opening.nl, { rate: 0.92 });
    return () => cancelSpeech();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [bubbles, sending]);

  const doneCount = missionDone.filter(Boolean).length;

  const send = async (raw?: string) => {
    const text = (raw ?? input).trim();
    if (!text || sending || doneRef.current) return;
    setError(null);
    setInput('');
    const userBubble: Bubble = { role: 'user', nl: text };
    setBubbles((b) => [...b, userBubble]);
    setSending(true);

    // Evaluate THIS reply only (task, grammar, vocabulary, relevance). Old turns never complete a mission.
    const local = evaluateTurnText({ mission: boss.mission, missionDone, text });
    let nextDone = boss.mission.map((m, i) => missionDone[i] || local.missionDone[i]);

    const history: ChatTurn[] = [
      ...bubbles.map((b) => ({ role: b.role, content: b.nl })),
      { role: 'user' as const, content: text },
    ];

    try {
      const reply = await roleplayReply({
        plan,
        persona: boss.persona,
        personaEn: boss.personaEn,
        setting: boss.setting,
        mission: boss.mission,
        missionDone,
        history,
        fallbackTurns: boss.turns,
      });
      // Use the AI mission check only when it is well-formed and the reply is a real sentence without clear grammar errors.
      const aiArr = reply.missionDone && reply.missionDone.length === boss.mission.length ? reply.missionDone : null;
      nextDone = boss.mission.map((m, i) => missionDone[i] || (local.canComplete && (local.missionDone[i] || Boolean(aiArr?.[i]))));
      const tip = reply.tipEn ?? reply.tipAr ?? local.tipEn;
      const assistantIdx = bubbles.length + 1;
      setOpenEn((o) => ({ ...o, [assistantIdx]: false }));
      setBubbles((b) => [...b, { role: 'assistant' as const, nl: reply.reply, en: reply.translation, tipEn: tip }]);
      void speakDutch(reply.reply, { rate: 0.92 });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The conversation partner did not reply. Try again.');
      const tip = local.tipEn;
      setBubbles((b) => [
        ...b,
        { role: 'assistant', nl: 'Sorry, ik verstond je niet goed. Kun je het nog eens zeggen?', en: 'Sorry, I did not hear you well. Could you say it again?', tipEn: tip },
      ]);
    } finally {
      setSending(false);
    }

    if (nextDone.some((d, i) => d && !missionDone[i])) feedback.snap();
    setMissionDone(nextDone);

    if (nextDone.every(Boolean) && !doneRef.current) {
      doneRef.current = true;
      setVictory(true);
      feedback.streak();
      window.setTimeout(() => {
        void (async () => {
          cancelSpeech();
          await api.correct('Boss defeated! All missions are checked off.', 25);
          onComplete();
        })();
      }, 600);
    }
  };

  const onMic = async () => {
    if (voice.mode === 'none' || sending) return;
    if (voice.mode === 'groq') {
      if (voice.recording) {
        const text = await voice.stop();
        if (text) setInput((prev) => (prev ? `${prev} ${text}` : text));
      } else {
        await voice.start();
      }
      return;
    }
    try {
      const text = await listenOnceBrowser('nl-NL');
      if (text) setInput((prev) => (prev ? `${prev} ${text}` : text));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Speech recognition failed.');
    }
  };

  return (
    <div className="space-y-3">
      {/* boss header + mission checklist */}
      <div className="rounded-3xl border-2 border-line bg-surface p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[11px] font-black uppercase tracking-wide text-brandOrange">Boss Dialogue Arena</p>
            <h3 className="text-lg font-black text-ink">{boss.persona}</h3>
            <p className="text-xs font-bold text-muted">{boss.setting}</p>
          </div>
          <span className="shrink-0 rounded-full bg-brandOrange/15 px-2.5 py-1 text-xs font-black text-brandOrange">
            {doneCount}/{boss.mission.length} missions
          </span>
        </div>
        <div className="mt-3 space-y-1.5">
          {boss.mission.map((m, i) => (
            <div key={i} className={`flex items-start gap-2 rounded-xl px-2.5 py-1.5 text-sm font-bold transition-colors duration-300 ${missionDone[i] ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-100' : 'bg-surface2 text-ink'}`}>
              {missionDone[i] ? <CheckCircle2 size={17} className="mt-0.5 shrink-0 animate-pop text-duolingo" /> : <Circle size={17} className="mt-0.5 shrink-0 text-muted" />}
              <span>{m.label}</span>
            </div>
          ))}
        </div>
        {victory && <p className="mt-2 text-center text-xs font-black uppercase tracking-wide text-duolingo">All missions done — finishing the round…</p>}
      </div>

      {/* chat */}
      <div ref={scrollRef} className="max-h-[46vh] space-y-2.5 overflow-y-auto rounded-3xl border-2 border-line bg-surface p-3">
        {bubbles.map((b, i) => {
          if (b.role === 'user') {
            return (
              <motion.div key={i} initial={{ opacity: 0, y: 8, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 26 }} className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl rounded-br-md bg-brandSky px-3 py-2 text-[15px] font-bold text-white">{b.nl}</div>
              </motion.div>
            );
          }
          return (
            <motion.div key={i} initial={{ opacity: 0, y: 8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 26 }} className="flex justify-start">
              <div className="max-w-[92%] rounded-2xl rounded-bl-md border-2 border-line bg-surface2 px-3 py-2">
                <div className="flex items-center gap-1.5">
                  <span className="rounded-full bg-brandOrange px-1.5 py-0.5 text-[9px] font-black uppercase text-white">{boss.persona}</span>
                  <button type="button" aria-label="Read aloud" onClick={() => void speakDutch(b.nl, { rate: 0.9 })} className="rounded-full p-0.5 text-muted hover:text-brandSky">
                    <Volume2 size={14} />
                  </button>
                  {b.en && (
                    <button
                      type="button"
                      onClick={() => setOpenEn((o) => ({ ...o, [i]: !o[i] }))}
                      className={`rounded-md px-1.5 py-0.5 text-[10px] font-black ${openEn[i] ? 'bg-brandSky text-white' : 'bg-surface text-muted'}`}
                    >
                      EN
                    </button>
                  )}
                </div>
                <p className="mt-1 text-[15px] font-bold leading-snug text-ink">{b.nl}</p>
                {b.en && openEn[i] && <p className="mt-1 text-xs font-bold text-muted">{b.en}</p>}
                {b.tipEn && (
                  <p className="mt-1.5 rounded-lg bg-amber-50 px-2 py-1 text-xs font-bold text-amber-900 dark:bg-amber-500/15 dark:text-amber-100">
                    {b.tipEn}
                  </p>
                )}
              </div>
            </motion.div>
          );
        })}
        {sending && (
          <div className="flex justify-start">
            <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border-2 border-line bg-surface2 px-3 py-2 text-sm font-bold text-muted">
              <span>{boss.persona} is typing</span>
              <span className="inline-flex gap-0.5">
                {[0, 1, 2].map((d) => (
                  <span key={d} className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted" style={{ animationDelay: `${d * 120}ms` }} />
                ))}
              </span>
            </div>
          </div>
        )}
      </div>

      {error && <p className="rounded-xl bg-rose-100 px-3 py-2 text-xs font-bold text-rose-800 dark:bg-rose-500/20 dark:text-rose-100">{error}</p>}
      {voice.error && <p className="rounded-xl bg-rose-100 px-3 py-2 text-xs font-bold text-rose-800 dark:bg-rose-500/20 dark:text-rose-100">{voice.error}</p>}

      {/* input row */}
      <div className="rounded-3xl border-2 border-line bg-surface p-3">
        <div className="flex items-end gap-2">
          {voice.mode !== 'none' && (
            <button
              type="button"
              onClick={() => void onMic()}
              disabled={voice.busy || sending || victory}
              className={`press3d relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 text-white disabled:opacity-50 ${
                voice.recording ? 'border-brandRedDark bg-brandRed' : 'border-brandPurpleDark bg-brandPurple'
              }`}
              aria-label={voice.recording ? 'Stop recording' : 'Speak'}
            >
              {voice.recording && <span className="pointer-events-none absolute inset-0 animate-ping rounded-2xl border-2 border-brandRed" />}
              <Mic size={20} />
            </button>
          )}
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') void send();
            }}
            disabled={sending || victory}
            placeholder={voice.mode === 'groq' ? 'Type or speak your answer in Dutch…' : 'Type your answer in Dutch…'}
            className="min-w-0 flex-1 rounded-2xl border-2 border-line bg-surface2 px-3 py-3 text-[15px] font-bold text-ink outline-none placeholder:text-muted focus:border-brandSky disabled:opacity-60"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
          />
          <button
            type="button"
            onClick={() => void send()}
            disabled={!input.trim() || sending || victory}
            className="press3d flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-duolingoDark bg-duolingo text-white disabled:opacity-50"
            aria-label="Send"
          >
            <Send size={20} />
          </button>
        </div>
        <p className="mt-2 text-center text-[11px] font-bold text-muted">
          {voice.recording ? 'Recording… tap the mic again to stop.' : `Use the missions above. ${voice.mode === 'groq' ? 'Mic = Groq Whisper.' : voice.mode === 'browser' ? 'Mic = browser speech recognition.' : 'No mic speech recognition: type your answer.'}`}
        </p>
      </div>
    </div>
  );
}

export function SpeakingStage({ lesson, day, api, onComplete }: SpeakingStageProps) {
  const shadowList = useMemo(() => lesson.speaking.shadowing.slice(0, 5), [lesson]);
  const recallList = useMemo(() => lesson.speaking.recall.slice(0, 2), [lesson]);
  const [phase, setPhase] = useState<'shadow' | 'recall' | 'boss'>('shadow');
  const [shadowIdx, setShadowIdx] = useState(0);
  const [recallIdx, setRecallIdx] = useState(0);
  const [recallStage, setRecallStage] = useState<'cue' | 'count' | 'speak'>('cue');
  const [countdown, setCountdown] = useState(3);

  useEffect(() => {
    if (phase === 'shadow') api.setFraction(shadowList.length ? (shadowIdx / shadowList.length) * 0.35 : 0.35);
    else if (phase === 'recall') api.setFraction(0.35 + (recallList.length ? (recallIdx / recallList.length) * 0.2 : 0.2));
    else api.setFraction(0.6);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, shadowIdx, recallIdx]);

  // Warm the current and next shadowing sentence while the learner listens and repeats.
  useEffect(() => {
    if (phase !== 'shadow') return;
    const cur = shadowList[shadowIdx];
    const next = shadowList[shadowIdx + 1];
    if (cur) prefetchSpeech(cur.text);
    if (next) prefetchSpeech(next.text);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, shadowIdx, shadowList.length]);

  useEffect(() => {
    if (phase !== 'recall' || recallStage !== 'count') return;
    setCountdown(3);
    feedback.tick();
    let c = 3;
    const id = window.setInterval(() => {
      c -= 1;
      if (c <= 0) {
        window.clearInterval(id);
        setCountdown(0);
        feedback.go();
        setRecallStage('speak');
      } else {
        setCountdown(c);
        feedback.tick();
      }
    }, 900);
    return () => window.clearInterval(id);
  }, [phase, recallStage, recallIdx]);

  const noShadow = shadowList.length === 0;
  const noRecall = recallList.length === 0;
  useEffect(() => {
    if (phase === 'shadow' && noShadow) {
      setPhase(noRecall ? 'boss' : 'recall');
      setRecallIdx(0);
      setRecallStage('cue');
    } else if (phase === 'recall' && noRecall) {
      setPhase('boss');
    }
  }, [phase, noShadow, noRecall]);

  const nextShadow = () => {
    if (shadowIdx + 1 < shadowList.length) setShadowIdx(shadowIdx + 1);
    else {
      setPhase('recall');
      setRecallIdx(0);
      setRecallStage('cue');
    }
  };

  const nextRecall = () => {
    if (recallIdx + 1 < recallList.length) {
      setRecallIdx(recallIdx + 1);
      setRecallStage('cue');
    } else {
      setPhase('boss');
    }
  };

  if (phase === 'boss') {
    return <BossChat lesson={lesson} day={day} api={api} onComplete={onComplete} />;
  }

  if (phase === 'shadow') {
    const rep = shadowList[Math.min(shadowIdx, Math.max(0, shadowList.length - 1))];
    if (!rep) return null;
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs font-black uppercase tracking-wide text-muted">
          <span className="inline-flex items-center gap-1.5 text-brandPurple">
            <MessageCircle size={14} /> Echo Shadowing (warm-up)
          </span>
          <span>
            {shadowIdx + 1} / {shadowList.length}
          </span>
        </div>
        <p className="rounded-2xl bg-surface2 px-3 py-2 text-center text-xs font-bold text-muted">
          Low pressure: listen, repeat and tap Next. Your voice and tongue warm up for the boss.
        </p>
        <SpeakPractice
          key={`shadow-${shadowIdx}`}
          target={rep.text}
          translation={rep.translation}
          focus={rep.focus}
          audioKey={audioKey.shadow(day, shadowIdx)}
          api={api}
          onDone={nextShadow}
          doneLabel="Next"
        />
      </div>
    );
  }

  // recall
  const rc = recallList[Math.min(recallIdx, Math.max(0, recallList.length - 1))];
  if (!rc) return null;
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs font-black uppercase tracking-wide text-muted">
        <span className="inline-flex items-center gap-1.5 text-brandOrange">
          <Timer size={14} /> 3-second recall
        </span>
        <span>
          {recallIdx + 1} / {recallList.length}
        </span>
      </div>

      {recallStage === 'cue' && (
        <div className="rounded-3xl border-2 border-line bg-surface p-5 text-center">
          <span className="inline-flex items-center gap-1 rounded-full bg-brandOrange/15 px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wide text-brandOrange">
            <Target size={12} /> Scenario
          </span>
          <p className="mt-3 text-xl font-black leading-snug text-ink">{rc.scenarioEn}</p>
          <div className="mt-4">
            <ChunkyButton
              full
              size="lg"
              color="orange"
              icon={<Timer size={18} />}
              onClick={() => {
                setRecallStage('count');
              }}
            >
              Ready? 3… 2… 1… speak!
            </ChunkyButton>
          </div>
          <p className="mt-2 text-[11px] font-bold text-muted">After the countdown you only see the cue. Say in Dutch right away what you would say.</p>
        </div>
      )}

      {recallStage === 'count' && (
        <div className="flex flex-col items-center gap-3 rounded-3xl border-2 border-orange-300 bg-orange-50 px-4 py-10 text-center dark:border-orange-500/40 dark:bg-orange-500/10">
          <p className="text-xs font-black uppercase tracking-wide text-brandOrange">Think…</p>
          <div key={countdown} className="animate-pop text-8xl font-black text-brandOrange">
            {countdown}
          </div>
          <p className="text-sm font-bold text-ink/80">{rc.scenarioEn}</p>
        </div>
      )}

      {recallStage === 'speak' && (
        <SpeakPractice
          key={`recall-${recallIdx}`}
          target={rc.cueNl}
          compareTarget={rc.sampleAnswer}
          translation={rc.scenarioEn}
          api={api}
          onDone={nextRecall}
          selfRate
          sampleAnswer={rc.sampleAnswer}
          doneLabel="Next"
        />
      )}
    </div>
  );
}

// Re-export for DailySession victory flag icon usage
export const BOSS_ICON = Flag;
