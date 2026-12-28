import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { db } from '../db/dexie';
import { LEMMAS } from '../curriculum/seedLemmas';
import { countDue, countKnownWords, logError, type ErrorInput } from '../engines/fsrsEngine';
import { feedback } from '../engines/feedback';
import type { DayRow } from '../types';
import { dayKey, yesterdayKey } from '../utils/date';
import { loadSettings, persistSettings, type AppSettings } from './settings';

export interface Stats {
  xp: number;
  streak: number;
  lastActive: string | null;
  bestCombo: number;
  sessions: number;
}

const STATS_KEY = 'oranje.stats.v1';

function loadStats(): Stats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return { xp: 0, streak: 0, lastActive: null, bestCombo: 0, sessions: 0 };
    const p = JSON.parse(raw) as Partial<Stats>;
    return {
      xp: Math.max(0, Number(p.xp) || 0),
      streak: Math.max(0, Number(p.streak) || 0),
      lastActive: typeof p.lastActive === 'string' ? p.lastActive : null,
      bestCombo: Math.max(0, Number(p.bestCombo) || 0),
      sessions: Math.max(0, Number(p.sessions) || 0),
    };
  } catch {
    return { xp: 0, streak: 0, lastActive: null, bestCombo: 0, sessions: 0 };
  }
}

export function effectiveStreak(stats: Stats): number {
  if (!stats.lastActive) return 0;
  const today = dayKey();
  if (stats.lastActive === today) return stats.streak;
  if (stats.lastActive === yesterdayKey()) return stats.streak;
  return 0;
}

export interface Profile {
  ready: boolean;
  knownWords: number;
  completedDays: number;
  dueCount: number;
  dayRows: DayRow[];
  errorCount: number;
  phraseCount: number;
  totalLemmas: number;
  /** Cards introduced today (words + phrases), used for the daily-cap display. */
  introducedToday: number;
}

interface AppContextValue {
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;
  toggleTheme: () => void;
  stats: Stats;
  profile: Profile;
  refresh: () => Promise<void>;
  addXp: (n: number) => void;
  noteCombo: (combo: number) => void;
  touchStudy: () => void;
  completeDay: (day: number, xp: number) => Promise<{ firstTime: boolean }>;
  recordError: (e: ErrorInput) => Promise<void>;
  savePhrase: (p: { nl: string; en: string; source: string; note?: string }) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [stats, setStats] = useState<Stats>(() => loadStats());
  const [profile, setProfile] = useState<Profile>({
    ready: false,
    knownWords: 0,
    completedDays: 0,
    dueCount: 0,
    dayRows: [],
    errorCount: 0,
    phraseCount: 0,
    totalLemmas: LEMMAS.length,
    introducedToday: 0,
  });

  const refresh = useCallback(async () => {
    try {
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const [knownWords, dueCount, dayRows, errorCount, phraseCount, introducedToday] = await Promise.all([
        countKnownWords(),
        countDue(),
        db.days.toArray(),
        db.errorJournal.filter((e) => !e.resolved).count(),
        db.phraseLog.count(),
        db.fsrsCards.filter((c) => c.createdAt >= todayStart.getTime() && c.kind !== 'error').count(),
      ]);
      setProfile((prev) => ({
        ...prev,
        ready: true,
        knownWords,
        dueCount,
        dayRows,
        completedDays: dayRows.filter((r) => r.completed).length,
        errorCount,
        phraseCount,
        totalLemmas: LEMMAS.length,
        introducedToday,
      }));
    } catch (e) {
      console.error('Failed to load profile', e);
      setProfile((prev) => ({ ...prev, ready: true }));
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        // Seeding loads the 90 fixed lessons. Load it on demand so the first screen stays small.
        const { seedDatabase } = await import('../db/seed');
        await seedDatabase();
      } catch (e) {
        console.error('Seeding failed', e);
      }
      if (!cancelled) await refresh();
    })();
    return () => {
      cancelled = true;
    };
  }, [refresh]);

  useEffect(() => {
    persistSettings(settings);
    const root = document.documentElement;
    root.classList.toggle('dark', settings.theme === 'dark');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', settings.theme === 'dark' ? '#131F24' : '#FF9600');
    feedback.setEnabled(settings.sound);
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(STATS_KEY, JSON.stringify(stats));
    } catch {
      /* ignore */
    }
  }, [stats]);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const toggleTheme = useCallback(() => {
    setSettings((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  }, []);

  const addXp = useCallback((n: number) => {
    if (!n) return;
    setStats((prev) => ({ ...prev, xp: Math.max(0, prev.xp + n) }));
  }, []);

  const noteCombo = useCallback((combo: number) => {
    setStats((prev) => (combo > prev.bestCombo ? { ...prev, bestCombo: combo } : prev));
  }, []);

  const touchStudy = useCallback(() => {
    setStats((prev) => {
      const today = dayKey();
      if (prev.lastActive === today) return { ...prev, sessions: prev.sessions + 1 };
      const streak = prev.lastActive === yesterdayKey() ? prev.streak + 1 : 1;
      return { ...prev, streak, lastActive: today, sessions: prev.sessions + 1 };
    });
  }, []);

  const completeDay = useCallback(
    async (day: number, xp: number) => {
      const row = (await db.days.get(day)) ?? { day, completed: false, stage: 0, xp: 0 };
      const firstTime = !row.completed;
      await db.days.put({
        ...row,
        day,
        completed: true,
        stage: 5,
        xp: row.xp + xp,
        completedAt: row.completedAt ?? Date.now(),
      });
      setStats((prev) => ({ ...prev, xp: Math.max(0, prev.xp + xp) }));
      await refresh();
      return { firstTime };
    },
    [refresh],
  );

  const recordError = useCallback(
    async (e: ErrorInput) => {
      await logError(e);
      await refresh();
    },
    [refresh],
  );

  const savePhrase = useCallback(
    async (p: { nl: string; en: string; source: string; note?: string }) => {
      await db.phraseLog.add({ nl: p.nl.trim(), en: p.en.trim(), source: p.source, note: p.note?.trim(), createdAt: Date.now() });
      await refresh();
    },
    [refresh],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      settings,
      updateSettings,
      toggleTheme,
      stats,
      profile,
      refresh,
      addXp,
      noteCombo,
      touchStudy,
      completeDay,
      recordError,
      savePhrase,
    }),
    [settings, updateSettings, toggleTheme, stats, profile, refresh, addXp, noteCombo, touchStudy, completeDay, recordError, savePhrase],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider.');
  return ctx;
}
