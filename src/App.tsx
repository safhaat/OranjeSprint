import { useState } from 'react';
import { BarChart3, Flame, Gamepad2, Map, Mic, Moon, Sun } from 'lucide-react';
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
    <svg viewBox="0 0 64 64" className="h-9 w-9 shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id="os-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFAA14" />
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
  const { settings, toggleTheme, stats, refresh } = useApp();
  const [tab, setTab] = useState<Tab>('home');
  const [session, setSession] = useState<{ day: number; mode: 'full' | 'rescue' } | null>(null);
  const streak = effectiveStreak(stats);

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
      <header className="safe-top glass sticky top-0 z-40 border-b-2 border-line">
        <div className="mx-auto flex h-14 w-full max-w-md items-center justify-between gap-2 px-4">
          <button type="button" onClick={() => switchTab('home')} className="flex items-center gap-2">
            <BrandMark />
            <span className="text-left leading-tight">
              <span className="block text-base font-black tracking-tight text-ink">OranjeSprint</span>
              <span className="block text-[10px] font-extrabold uppercase tracking-wider text-muted">Nederlands • 90 dagen</span>
            </span>
          </button>
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full border-2 border-orange-300 bg-orange-50 px-2 py-1 text-xs font-black text-brandOrange dark:border-orange-500/40 dark:bg-orange-500/15">
              <Flame size={13} className="fill-brandOrange text-brandOrange" />
              {streak}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border-2 border-line bg-surface px-2 py-1 text-xs font-black text-ink">
              {stats.xp} XP
            </span>
            <button
              type="button"
              onClick={() => {
                feedback.tap();
                toggleTheme();
              }}
              aria-label={settings.theme === 'dark' ? 'Schakel naar licht thema' : 'Schakel naar donker thema'}
              className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-line bg-surface text-muted active:translate-y-[1px]"
            >
              {settings.theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>
          </div>
        </div>
      </header>

      <main>
        {tab === 'home' && <HomePath onStart={startSession} />}
        {tab === 'arcade' && <Arcade />}
        {tab === 'speak' && <SpeakSandbox />}
        {tab === 'insights' && <Insights />}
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
                className={`flex flex-col items-center gap-0.5 rounded-2xl px-2 py-1.5 transition-colors ${active ? 'bg-sky-100 text-brandSky dark:bg-sky-500/20' : 'text-muted'}`}
              >
                <Icon size={22} strokeWidth={active ? 3 : 2.4} />
                <span className="text-[10px] font-black uppercase tracking-wide">{t.label}</span>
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
