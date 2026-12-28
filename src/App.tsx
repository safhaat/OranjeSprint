import { Suspense, lazy, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BarChart3, Flame, Gamepad2, Map, Mic, Settings as SettingsIcon, Volume2, VolumeX, Zap } from 'lucide-react';
import { useApp, effectiveStreak } from './state/AppContext';
import { feedback } from './engines/feedback';
import { AnimatedNumber } from './utils/AnimatedNumber';

// Pages and heavy lesson data load on demand so the first screen stays small.
const HomePath = lazy(() => import('./pages/HomePath').then((m) => ({ default: m.HomePath })));
const DailySession = lazy(() => import('./pages/DailySession').then((m) => ({ default: m.DailySession })));
const Arcade = lazy(() => import('./pages/Arcade').then((m) => ({ default: m.Arcade })));
const SpeakSandbox = lazy(() => import('./pages/SpeakSandbox').then((m) => ({ default: m.SpeakSandbox })));
const Insights = lazy(() => import('./pages/Insights').then((m) => ({ default: m.Insights })));
const SettingsPage = lazy(() => import('./pages/Settings').then((m) => ({ default: m.SettingsPage })));

function PageLoader({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center gap-2 px-4 py-16 text-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-line border-t-brandOrange" />
      <p className="text-sm font-bold text-muted">{label}</p>
    </div>
  );
}

type Tab = 'home' | 'arcade' | 'speak' | 'insights';

const TABS: { id: Tab; label: string; icon: typeof Map }[] = [
  { id: 'home', label: 'Path', icon: Map },
  { id: 'arcade', label: 'Arcade', icon: Gamepad2 },
  { id: 'speak', label: 'Speak', icon: Mic },
  { id: 'insights', label: 'Insights', icon: BarChart3 },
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

function tabFromUrl(): Tab {
  const t = new URLSearchParams(window.location.search).get('tab');
  return t === 'arcade' || t === 'speak' || t === 'insights' ? t : 'home';
}

export default function App() {
  const { stats, profile, refresh, settings, updateSettings } = useApp();
  const [tab, setTab] = useState<Tab>(tabFromUrl);
  const [session, setSession] = useState<{ day: number; mode: 'full' | 'rescue' } | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const streak = effectiveStreak(stats);
  const pathPct = Math.min(100, Math.round((profile.completedDays / 90) * 100));

  // Shortcut links open a tab with ?tab=...; remove the query so the address stays clean.
  useEffect(() => {
    if (window.location.search) window.history.replaceState(null, '', window.location.pathname);
  }, []);

  const startSession = (day: number, mode: 'full' | 'rescue') => {
    feedback.unlock();
    feedback.whoosh();
    setSession({ day, mode });
  };

  const switchTab = (next: Tab) => {
    if (next === tab) {
      void refresh();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    feedback.whoosh();
    setTab(next);
    void refresh();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleSound = () => {
    const next = !settings.sound;
    feedback.setEnabled(next);
    updateSettings({ sound: next });
    if (next) {
      feedback.unlock();
      feedback.snap();
    }
  };

  return (
    <div className="min-h-full bg-page text-ink">
      {/* App header */}
      <header className="sticky top-0 z-40">
        <div className="glass safe-top relative overflow-hidden border-b-2 border-line">
          <div className="pointer-events-none absolute inset-x-0 -top-20 h-28 bg-gradient-to-b from-brandOrange/25 to-transparent" />
          <div className="relative mx-auto flex h-16 w-full max-w-md items-center justify-between gap-2 px-4">
            <button type="button" onClick={() => switchTab('home')} className="flex items-center gap-2.5 transition-transform active:scale-[0.97]">
              <motion.span whileTap={{ rotate: -8, scale: 0.94 }} transition={{ type: 'spring', stiffness: 400, damping: 15 }}>
                <BrandMark />
              </motion.span>
              <span className="text-left leading-tight">
                <span className="block text-[18px] font-black tracking-tight text-ink">
                  Oranje<span className="text-brandOrange">Sprint</span>
                </span>
                <span className="mt-0.5 block text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted">Dutch • 90 days</span>
              </span>
            </button>
            <div className="flex items-center gap-1.5">
              <motion.span
                key={`streak-${streak}`}
                initial={{ scale: 0.7 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 520, damping: 15 }}
                title={`${streak}-day streak`}
                className="inline-flex items-center gap-1 rounded-full border-2 border-orange-300 bg-orange-50 px-2.5 py-1 text-xs font-black text-brandOrange shadow-sm dark:border-orange-500/40 dark:bg-orange-500/15"
              >
                <Flame size={13} className={`fill-brandOrange text-brandOrange ${streak > 0 ? 'animate-pulse' : ''}`} />
                {streak}
              </motion.span>
              <button
                type="button"
                onClick={() => {
                  feedback.tap();
                  setShowSettings(true);
                }}
                aria-label="Settings"
                title="Settings"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-line bg-surface text-muted transition-colors active:scale-90"
              >
                <SettingsIcon size={14} />
              </button>
              <button
                type="button"
                onClick={toggleSound}
                aria-label={settings.sound ? 'Turn sound effects off' : 'Turn sound effects on'}
                title={settings.sound ? 'Sound effects: on' : 'Sound effects: off'}
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-line bg-surface transition-colors active:scale-90 ${
                  settings.sound ? 'text-brandSky' : 'text-muted'
                }`}
              >
                {settings.sound ? <Volume2 size={14} /> : <VolumeX size={14} />}
              </button>
              <motion.span
                key={`xp-${Math.floor(stats.xp / 10)}`}
                initial={{ scale: 0.82 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 520, damping: 15 }}
                className="inline-flex items-center gap-1 rounded-full border-2 border-line bg-surface px-2.5 py-1 text-xs font-black text-ink shadow-sm"
              >
                <Zap size={12} className="fill-brandOrange text-brandOrange" />
                <AnimatedNumber value={stats.xp} /> XP
              </motion.span>
            </div>
          </div>
          {/* Path progress */}
          <div className="relative mx-auto w-full max-w-md px-4 pb-2">
            <div className="h-1.5 overflow-hidden rounded-full bg-surface2" title={`${profile.completedDays}/90 days`}>
              <motion.div
                className="relative h-full rounded-full bg-gradient-to-r from-brandOrange via-amber-400 to-duolingo"
                initial={false}
                animate={{ width: `${pathPct}%` }}
                transition={{ type: 'spring', stiffness: 140, damping: 24 }}
              >
                {pathPct > 0 && pathPct < 100 && (
                  <span className="absolute inset-0 overflow-hidden rounded-full">
                    <span className="absolute -top-1 bottom-[-4px] w-1/3 animate-shimmer bg-gradient-to-r from-transparent via-white/50 to-transparent" />
                  </span>
                )}
              </motion.div>
            </div>
          </div>
        </div>
      </header>

      <main>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 14, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.99 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            <Suspense fallback={<PageLoader />}>
              {tab === 'home' && <HomePath onStart={startSession} />}
              {tab === 'arcade' && <Arcade />}
              {tab === 'speak' && <SpeakSandbox />}
              {tab === 'insights' && <Insights onOpenSettings={() => setShowSettings(true)} />}
            </Suspense>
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
                aria-current={active ? 'page' : undefined}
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
                  <motion.span
                    animate={active ? { scale: 1.14, y: -2 } : { scale: 1, y: 0 }}
                    whileTap={{ scale: 0.86 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 18 }}
                  >
                    <Icon size={22} strokeWidth={active ? 3 : 2.4} />
                  </motion.span>
                  <span className="text-[10px] font-black uppercase tracking-wide">{t.label}</span>
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Settings page overlay */}
      {showSettings && (
        <Suspense fallback={null}>
          <SettingsPage onClose={() => setShowSettings(false)} />
        </Suspense>
      )}

      {/* Stage runner overlay */}
      {session && (
        <Suspense fallback={<PageLoader label="Loading lesson…" />}>
          <DailySession
            key={`${session.day}-${session.mode}`}
            day={session.day}
            mode={session.mode}
            onExit={() => {
              setSession(null);
              window.scrollTo({ top: 0, behavior: 'auto' });
            }}
          />
        </Suspense>
      )}
    </div>
  );
}
