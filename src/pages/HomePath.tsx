import { useEffect, useMemo, useState } from 'react';
import { Check, Flame, GraduationCap, Play, Sparkles, Star, Timer, Trophy } from 'lucide-react';
import { DAYS, MILESTONE_DAYS, PHASE_META, getDay } from '../curriculum/curriculum90';
import type { DayPlan, PhaseId } from '../types';
import { useApp, effectiveStreak } from '../state/AppContext';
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
      <div className="mb-2 flex items-center gap-2 px-1">
        <p className="min-w-0 flex-1 truncate text-[11px] font-black uppercase tracking-wider text-brandOrange">{meta.title}</p>
        <div className="h-1.5 w-14 shrink-0 overflow-hidden rounded-full bg-line">
          <div className="h-full rounded-full bg-brandOrange transition-all" style={{ width: `${(doneInPhase / days.length) * 100}%` }} />
        </div>
        <span className="shrink-0 text-[10px] font-black text-muted">{doneInPhase}/{days.length}</span>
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
                  aria-label={`Day ${d.day}: ${d.title}${isDone ? ' (done)' : isLocked ? ' (locked)' : ''}`}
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
                    isMilestone && !isDone ? 'animate-glow-pulse' : '',
                  ].join(' ')}
                >
                  {isActive && <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-brandOrange/25" />}
                  {isActive && <span className="pointer-events-none absolute -inset-1.5 rounded-full border-2 border-brandOrange/30" />}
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
                  Day {d.day}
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
  const { profile, stats } = useApp();
  const [toast, setToast] = useState<string | null>(null);
  const streak = effectiveStreak(stats);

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
      feedback.again();
      setToast(`Finish Day ${activeDay} first to continue.`);
      return;
    }
    feedback.tap();
    onStart(day, 'full');
  };

  const dailyDue = profile.dueCount;
  const newCapNote = activeDay <= 5 ? '40-50 cognates' : 'max 25 new words';

  return (
    <div className="mx-auto w-full max-w-md px-4 pb-28 pt-3">
      {/* Hero */}
      <section className="lift animate-bounce-in relative overflow-hidden rounded-3xl border-2 border-line bg-surface p-4 shadow-sm">
        <div className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full bg-brandOrange/10 blur-2xl" />
        {allDone ? (
          <>
            <p className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wide text-amber-800 dark:bg-amber-500/20 dark:text-amber-100">
              <Trophy size={13} /> 90/90 complete
            </p>
            <h1 className="mt-2 text-2xl font-black leading-tight text-ink">All 90 days done!</h1>
            <p className="mt-1 text-sm font-bold text-muted">You finished the whole OranjeSprint. Keep reviewing your FSRS cards and repeat days for extra speaking practice.</p>
            <div className="mt-4 flex gap-2">
              <ChunkyButton full color="orange" icon={<Timer size={16} />} onClick={() => onStart(90, 'rescue')}>
                5-min Rescue
              </ChunkyButton>
              <ChunkyButton full color="green" icon={<Play size={16} />} onClick={() => onStart(90, 'full')}>
                Repeat Day 90
              </ChunkyButton>
            </div>
          </>
        ) : activePlan ? (
          <>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-black uppercase tracking-wider text-brandOrange">
                Day {activePlan.day} of 90 • Phase {activePlan.phase}
              </p>
              <span className="rounded-full bg-brandSky/15 px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-brandSky">{activePlan.cefr}</span>
            </div>
            <h1 key={activePlan.day} className="mt-0.5 animate-slide-up text-2xl font-black leading-tight text-ink">
              {activePlan.title}
            </h1>
            <p className="mt-1 text-sm font-bold text-muted">{activePlan.subtitle}</p>

            <div className="mt-3.5">
              <ChunkyButton full size="lg" color="green" icon={<Play size={20} />} onClick={() => onStart(activePlan.day, 'full')}>
                Start Day {activePlan.day}
              </ChunkyButton>
              <p className="mt-1.5 text-center text-[11px] font-bold text-muted">
                ± 60 min • {dailyDue > 0 ? `${dailyDue} reviews ready` : 'no reviews due'} • {newCapNote}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onStart(activePlan.day, 'rescue')}
              className="press3d mt-2 flex w-full items-center justify-center gap-1.5 rounded-2xl border-2 border-brandOrangeDark bg-brandOrange/10 px-3 py-2 text-xs font-black text-brandOrangeDark dark:bg-brandOrange/15 dark:text-orange-200"
            >
              <Timer size={14} /> No time? 5-min Rescue
            </button>

            <div className="mt-3 flex items-center gap-2.5 border-t-2 border-line pt-3">
              <ToneRing value={Math.min(1, profile.knownWords / 2500)} size={34} stroke={5} />
              <p className="text-xs font-black text-ink">
                {profile.knownWords.toLocaleString('en-US')} / 2,500 words reviewed
              </p>
              {streak > 0 && (
                <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-orange-100 px-2 py-0.5 text-[11px] font-black text-brandOrange dark:bg-orange-500/20">
                  <Flame size={12} className="fill-brandOrange text-brandOrange" /> {streak} day{streak === 1 ? '' : 's'}
                </span>
              )}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-2 py-8 text-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-line border-t-brandOrange" />
            <p className="text-sm font-bold text-muted">Loading profile…</p>
          </div>
        )}
      </section>

      {/* S-curve path */}
      <div className="mt-3">
        {PHASES.map((p) => {
          const days = DAYS.filter((d) => d.phase === p);
          return <PhaseSection key={p} phase={p} days={days} completed={completed} activeDay={activeDay} onNodeClick={onNodeClick} />;
        })}
      </div>

      {toast && (
        <div className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4">
          <div role="status" className="animate-pop rounded-2xl border-2 border-line bg-ink px-4 py-2 text-sm font-extrabold text-page shadow-lg">{toast}</div>
        </div>
      )}
    </div>
  );
}
