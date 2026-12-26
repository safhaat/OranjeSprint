import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BarChart3, Flame, Gamepad2, Map, Mic, Zap } from 'lucide-react';
import { useApp, effectiveStreak } from './state/AppContext';
import { feedback } from './engines/feedback';
import { HomePath } from './pages/HomePath';
import { DailySession } from './pages/DailySession';
import { Arcade } from './pages/Arcade';
import { SpeakSandbox } from './pages/SpeakSandbox';
import { Insights } from './pages/Insights';

type Tab = 'home' | 'arcade' | 'speak' | 'insights';

const TABS: { id: Tab; label: string; icon: typeof Map }[] = [
  { id: 'home', label: 'Pad', icon: Map },
  { id: 'arcade', label: 'Arcade', icon: Gamepad2 },
  { id: 'speak', label: 'Spreken', icon: Mic },
  { id: 'insights', label: 'Inzichten', icon: BarChart3 },
];

function BrandMark() {
  return (
    <svg viewBox="0 0 64 64" className="h-10 w-10 shrink-0 drop-shadow-[0_3px_0_rgba(204,120,0,0.55)]" aria-hidden="true">
      <defs>
        <linearGradient id="os-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFB82E" />
          <stop offset="1" stopColor="#FF7800" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill="url(#os-bg)" />
      <g fill="#FFFDF6" transform="translate(32 28) scale(0.105)">
        <rect x="14" y="-26" width="242" height="26" rx="10" transform="rotate(45)" />
        <rect x="14" y="0" width="242" height="26" rx="10" transform="rotate(135)" />
        <rect x="14" y="-26" width="242" height="26" rx="10" transform="rotate(225)" />
        <rect x="14" y="0" width="242" height="26" rx="10" transform="rotate(315)" />
        <circle r="46" />
        <path d="M-60 40 H60 L90 220 H-90 Z" />
        <rect x="-22" y="140" width="44" height="82" rx="20" fill="#FF9600" />
      </g>
    </svg>
  );
}

export default function App() {
  const { stats, profile, refresh } = useApp();
  const [tab, setTab] = useState<Tab>('home');
  const [session, setSession] = useState<{ day: number; mode: 'full' | 'rescue' } | null>(null);
  const streak = effectiveStreak(stats);
  const pathPct = Math.min(100, Math.round((profile.completedDays / 90) * 100));

  const startSession = (day: number, mode: 'full' | 'rescue') => {
    feedback.unlock();
    setSession({ day, mode });
  };

  const switchTab = (next: Tab) => {
    setTab(next);
    void refresh();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-full bg-page text-ink">
      {/* App header */}
      <header className="safe-top sticky top-0 z-40">
        <div className="glass relative overflow-hidden border-b-2 border-line">
          <div className="pointer-events-none absolute inset-x-0 -top-20 h-28 bg-gradient-to-b from-brandOrange/25 to-transparent" />
          <div className="relative mx-auto flex h-16 w-full max-w-md items-center justify-between gap-2 px-4">
            <button type="button" onClick={() => switchTab('home')} className="flex items-center gap-2.5 transition-transform active:scale-[0.98]">
              <BrandMark />
              <span className="text-left leading-tight">
                <span className="block text-[18px] font-black tracking-tight text-ink">
                  Oranje<span className="text-brandOrange">Sprint</span>
                </span>
                <span className="mt-0.5 block text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted">Nederlands • 90 dagen</span>
              </span>
            </button>
            <div className="flex items-center gap-1.5">
              <motion.span
                key={`streak-${streak}`}
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 520, damping: 16 }}
                className="inline-flex items-center gap-1 rounded-full border-2 border-orange-300 bg-orange-50 px-2.5 py-1 text-xs font-black text-brandOrange shadow-sm dark:border-orange-500/40 dark:bg-orange-500/15"
              >
                <Flame size={13} className="fill-brandOrange text-brandOrange" />
                {streak}
              </motion.span>
              <motion.span
                key={`xp-${stats.xp}`}
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 520, damping: 16 }}
                className="inline-flex items-center gap-1 rounded-full border-2 border-line bg-surface px-2.5 py-1 text-xs font-black text-ink shadow-sm"
              >
                <Zap size={12} className="fill-brandOrange text-brandOrange" />
                {stats.xp} XP
              </motion.span>
            </div>
          </div>
          {/* Path progress */}
          <div className="relative mx-auto w-full max-w-md px-4 pb-2">
            <div className="h-1.5 overflow-hidden rounded-full bg-surface2" title={`${profile.completedDays}/90 dagen`}>
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-brandOrange via-amber-400 to-duolingo"
                initial={false}
                animate={{ width: `${pathPct}%` }}
                transition={{ type: 'spring', stiffness: 140, damping: 24 }}
              />
            </div>
          </div>
        </div>
      </header>

      <main>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            {tab === 'home' && <HomePath onStart={startSession} />}
            {tab === 'arcade' && <Arcade />}
            {tab === 'speak' && <SpeakSandbox />}
            {tab === 'insights' && <Insights />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom navigation */}
      <nav className="safe-bottom glass fixed inset-x-0 bottom-0 z-40 border-t-2 border-line">
        <div className="mx-auto grid w-full max-w-md grid-cols-4 gap-1 px-2 py-1.5">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  feedback.tap();
                  switchTab(t.id);
                }}
                className="relative flex flex-col items-center gap-0.5 rounded-2xl px-2 py-1.5"
              >
                {active && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-0 rounded-2xl bg-sky-100 dark:bg-sky-500/20"
                    transition={{ type: 'spring', stiffness: 520, damping: 36 }}
                  />
                )}
                <span className={`relative flex flex-col items-center gap-0.5 transition-colors ${active ? 'text-brandSky' : 'text-muted'}`}>
                  <motion.span animate={active ? { scale: 1.12, y: -2 } : { scale: 1, y: 0 }} transition={{ type: 'spring', stiffness: 500, damping: 20 }}>
                    <Icon size={22} strokeWidth={active ? 3 : 2.4} />
                  </motion.span>
                  <span className="text-[10px] font-black uppercase tracking-wide">{t.label}</span>
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Stage runner overlay */}
      {session && (
        <DailySession
          key={`${session.day}-${session.mode}`}
          day={session.day}
          mode={session.mode}
          onExit={() => {
            setSession(null);
            window.scrollTo({ top: 0, behavior: 'auto' });
          }}
        />
      )}
    </div>
  );
}
