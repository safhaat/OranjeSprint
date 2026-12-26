import { useEffect, useMemo, useState } from 'react';
import { Check, GraduationCap, Play, Sparkles, Star, Timer, Trophy } from 'lucide-react';
import { DAYS, MILESTONE_DAYS, PHASE_META, getDay } from '../curriculum/curriculum90';
import type { DayPlan, PhaseId } from '../types';
import { useApp } from '../state/AppContext';
import { feedback } from '../engines/feedback';
import { ChunkyButton } from '../components/ui/ChunkyButton';
import { ToneRing } from '../utils/ToneRing';

interface HomePathProps {
  onStart: (day: number, mode: 'full' | 'rescue') => void;
}

const ROW_H = 112;
const PHASES: PhaseId[] = [1, 2, 3, 4];

function nodeX(day: number): number {
  return 50 + 29 * Math.sin((day - 1) * 0.72);
}

interface Pt {
  x: number;
  y: number;
}

function segmentPath(p0: Pt, p1: Pt, p2: Pt, p3: Pt): string {
  const c1x = p1.x + (p2.x - p0.x) / 6;
  const c1y = p1.y + (p2.y - p0.y) / 6;
  const c2x = p2.x - (p3.x - p1.x) / 6;
  const c2y = p2.y - (p3.y - p1.y) / 6;
  return `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
}

function PhaseSection({
  phase,
  days,
  completed,
  activeDay,
  onNodeClick,
}: {
  phase: PhaseId;
  days: DayPlan[];
  completed: Set<number>;
  activeDay: number;
  onNodeClick: (day: number) => void;
}) {
  const meta = PHASE_META[phase];
  const rows = days.length;
  const pts: Pt[] = days.map((d, i) => ({ x: nodeX(d.day), y: ((i + 0.5) / rows) * 100 }));
  const segments = days.slice(0, -1).map((d, i) => {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(rows - 1, i + 2)];
    return { d: segmentPath(p0, p1, p2, p3), done: completed.has(d.day) };
  });
  const doneInPhase = days.filter((d) => completed.has(d.day)).length;

  return (
    <section className="relative pb-6">
      <div className="sticky top-14 z-30 -mx-4 mb-2 px-4 py-1.5">
        <div className="glass flex items-center justify-between gap-2 rounded-2xl border-2 border-line px-3 py-2 shadow-sm">
          <div className="min-w-0">
            <p className="truncate text-[11px] font-black uppercase tracking-wider text-brandOrange">{meta.title}</p>
            <p className="text-[10px] font-bold text-muted">
              {meta.range} • {meta.cefr} • {doneInPhase}/{days.length} dagen
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-surface2 px-2 py-0.5 text-[10px] font-black text-muted">{Math.round((doneInPhase / days.length) * 100)}%</span>
        </div>
      </div>

      <div className="relative" style={{ height: rows * ROW_H + 28 }}>
        {/* S-curve path */}
        <svg className="pointer-events-none absolute inset-0 z-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {segments.map((s, i) => (
            <g key={i}>
              <path d={s.d} fill="none" stroke="var(--c-line)" strokeWidth="14" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              {s.done && <path d={s.d} fill="none" stroke="#58CC02" strokeWidth="14" strokeLinecap="round" vectorEffect="non-scaling-stroke" />}
            </g>
          ))}
        </svg>

        {days.map((d, i) => {
          const isDone = completed.has(d.day);
          const isActive = d.day === activeDay;
          const isLocked = d.day > activeDay;
          const isMilestone = MILESTONE_DAYS.includes(d.day);
          const isExam = d.isExam && d.day !== 90;
          const x = nodeX(d.day);
          const top = i * ROW_H + 14;

          return (
            <div key={d.day} className="absolute left-0 right-0" style={{ top: i * ROW_H, height: ROW_H }}>
              <div className="absolute z-10 flex flex-col items-center" style={{ left: `calc(${x}% - 38px)`, top: 14, width: 76 }}>
                {/* bouncing START tooltip on the active node */}
                {isActive && (
                  <div className="pointer-events-none absolute -top-9 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap">
                    <div className="animate-floaty rounded-xl border-2 border-brandOrangeDark bg-brandOrange px-3 py-1 text-xs font-black uppercase tracking-wide text-white shadow-md">
                      START
                      <span className="absolute -bottom-[6px] left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-brandOrangeDark bg-brandOrange" />
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => onNodeClick(d.day)}
                  aria-label={`Dag ${d.day}: ${d.title}${isDone ? ' (voltooid)' : isLocked ? ' (vergrendeld)' : ''}`}
                  className={[
                    'press3d relative flex h-[76px] w-[76px] items-center justify-center rounded-full border-2',
                    isActive
                      ? 'border-brandOrange border-b-[7px] bg-surface text-brandOrange shadow-[0_0_0_6px_rgba(255,150,0,0.22)]'
                      : isDone
                        ? isMilestone
                          ? 'border-amber-600 border-b-[7px] bg-gradient-to-b from-amber-300 to-brandOrange text-white'
                          : 'border-duolingoDark border-b-[7px] bg-duolingo text-white'
                        : isMilestone
                          ? 'border-amber-500 border-b-[7px] bg-gradient-to-b from-amber-200 to-amber-400 text-amber-900 opacity-90 dark:from-amber-500/70 dark:to-amber-600/80 dark:text-white'
                          : 'border-line border-b-[7px] bg-surface2 text-muted',
                  ].join(' ')}
                >
                  {isActive && <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-brandOrange/25" />}
                  {isMilestone ? (
                    isDone ? (
                      <Trophy size={32} strokeWidth={2.6} />
                    ) : (
                      <span className="flex flex-col items-center leading-none">
                        <Sparkles size={22} />
                        <span className="mt-0.5 text-[9px] font-black uppercase">Chest</span>
                      </span>
                    )
                  ) : isDone ? (
                    <Check size={34} strokeWidth={4} />
                  ) : isExam ? (
                    <GraduationCap size={32} />
                  ) : isActive ? (
                    <Star size={32} className="fill-brandOrange/30" />
                  ) : (
                    <span className="text-xl font-black">{d.day}</span>
                  )}
                  {isDone && !isMilestone && isExam && (
                    <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-surface bg-duolingoDark text-white">
                      <Check size={13} strokeWidth={4} />
                    </span>
                  )}
                </button>

                <p className={`mt-1.5 text-center text-[11px] font-black leading-tight ${isActive ? 'text-brandOrange' : isLocked ? 'text-muted' : 'text-ink'}`}>
                  Dag {d.day}
                </p>
                {(isActive || isMilestone) && (
                  <p className="mt-0.5 line-clamp-2 max-w-[120px] text-center text-[10px] font-bold leading-tight text-muted">{d.title}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function HomePath({ onStart }: HomePathProps) {
  const { profile } = useApp();
  const [toast, setToast] = useState<string | null>(null);

  const completed = useMemo(() => new Set(profile.dayRows.filter((r) => r.completed).map((r) => r.day)), [profile.dayRows]);

  const activeDay = useMemo(() => {
    for (let d = 1; d <= 90; d++) if (!completed.has(d)) return d;
    return 91;
  }, [completed]);

  const activePlan = activeDay <= 90 ? getDay(activeDay) : null;
  const allDone = activeDay > 90;

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const onNodeClick = (day: number) => {
    feedback.unlock();
    if (day > activeDay) {
      feedback.tap();
      setToast(`Voltooi eerst Dag ${activeDay} om verder te gaan.`);
      return;
    }
    onStart(day, 'full');
  };

  const dailyDue = profile.dueCount;
  const newCapNote = activeDay <= 5 ? '40-50 cognaten' : 'max 25 nieuwe woorden';

  return (
    <div className="mx-auto w-full max-w-md px-4 pb-28 pt-3">
      {/* Hero */}
      <section className="rounded-3xl border-2 border-line bg-surface p-4 shadow-sm">
        {allDone ? (
          <>
            <p className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wide text-amber-800 dark:bg-amber-500/20 dark:text-amber-100">
              <Trophy size={13} /> 90/90 voltooid
            </p>
            <h1 className="mt-2 text-2xl font-black leading-tight text-ink">Alle 90 dagen klaar!</h1>
            <p className="mt-1 text-sm font-bold text-muted">Je hebt de hele OranjeSprint uitgespeeld. Blijf je FSRS-kaarten herhalen en herhaal dagen voor extra spreekritme.</p>
            <div className="mt-4 flex gap-2">
              <ChunkyButton full color="orange" icon={<Timer size={16} />} onClick={() => onStart(90, 'rescue')}>
                5-min Redding
              </ChunkyButton>
              <ChunkyButton full color="green" icon={<Play size={16} />} onClick={() => onStart(90, 'full')}>
                Herhaal Dag 90
              </ChunkyButton>
            </div>
          </>
        ) : activePlan ? (
          <>
            <p className="text-[11px] font-black uppercase tracking-wider text-brandOrange">
              Dag {activePlan.day} van 90 • Fase {activePlan.phase}
            </p>
            <h1 className="mt-0.5 text-2xl font-black leading-tight text-ink">
              {activePlan.title}
            </h1>
            <p className="mt-1 text-sm font-bold text-muted">{activePlan.subtitle}</p>

            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="rounded-full bg-brandSky/15 px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-brandSky">Niveau {activePlan.cefr}</span>
              {activePlan.grammarTags.slice(0, 3).map((t) => (
                <span key={t} className="rounded-full bg-brandPurple/15 px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-brandPurple">
                  {t}
                </span>
              ))}
              {MILESTONE_DAYS.includes(activePlan.day) && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-amber-800 dark:bg-amber-500/20 dark:text-amber-100">
                  <Sparkles size={11} /> chest-boss
                </span>
              )}
            </div>

            <p dir="rtl" className="mt-2.5 text-right text-[11px] font-bold leading-relaxed text-muted">
              {activePlan.arHint}
            </p>

            <div className="mt-3">
              <ChunkyButton full size="lg" color="green" icon={<Play size={20} />} onClick={() => onStart(activePlan.day, 'full')}>
                Start dag {activePlan.day}
              </ChunkyButton>
              <p className="mt-1.5 text-center text-[11px] font-bold text-muted">
                ± 60 min • {dailyDue > 0 ? `${dailyDue} herhalingen klaar` : 'geen herhalingen open'} • {newCapNote}
              </p>
            </div>

            <div className="mt-2.5">
              <ChunkyButton full size="md" color="orange" icon={<Timer size={16} />} onClick={() => onStart(activePlan.day, 'rescue')}>
                5-min Redding
              </ChunkyButton>
              <p className="mt-1 text-center text-[11px] font-bold text-muted">Geen tijd? 10 kaarten + 1 korte dialoog. Je streak blijft leven.</p>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-2 py-8 text-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-line border-t-brandOrange" />
            <p className="text-sm font-bold text-muted">Profiel laden…</p>
          </div>
        )}
      </section>

      {/* Word goal */}
      <section className="mt-3 flex items-center gap-3 rounded-3xl border-2 border-line bg-surface px-3 py-2.5">
        <ToneRing value={Math.min(1, profile.knownWords / 2500)} size={46} stroke={6} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-black text-ink">{profile.knownWords.toLocaleString('nl-NL')} / 2.500 woorden actief</p>
          <p className="text-[11px] font-bold text-muted">FSRS herhaalt wat je leert automatisch.</p>
        </div>
      </section>

      {/* S-curve path */}
      <div className="mt-4">
        {PHASES.map((p) => {
          const days = DAYS.filter((d) => d.phase === p);
          return <PhaseSection key={p} phase={p} days={days} completed={completed} activeDay={activeDay} onNodeClick={onNodeClick} />;
        })}
      </div>

      {toast && (
        <div className="fixed inset-x-0 bottom-24 z-50 flex justify-center px-4">
          <div className="rounded-2xl border-2 border-line bg-ink px-4 py-2 text-sm font-extrabold text-page shadow-lg">{toast}</div>
        </div>
      )}
    </div>
  );
}
