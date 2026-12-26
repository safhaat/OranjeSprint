import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  Circle,
  Download,
  KeyRound,
  Moon,
  RefreshCw,
  Server,
  Sun,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react';
import { db } from '../db/dexie';
import { errorBreakdown } from '../engines/fsrsEngine';
import { clearLessonCache, testProvider } from '../ai/providers';
import { BAKED_GEMINI_KEY, BAKED_GROQ_KEY, DEFAULT_TTS_MODEL, TTS_VOICES } from '../ai/defaults';
import { audioPackStats, buildAudioRequest, clearAudioPack, importAudioPackJson, type AudioRequest } from '../ai/audioPack';
import { useApp, effectiveStreak } from '../state/AppContext';
import type { ErrorRow } from '../types';
import { ChunkyButton } from '../components/ui/ChunkyButton';
import { ToneRing } from '../utils/ToneRing';
import { AnimatedNumber } from '../utils/AnimatedNumber';
import { formatNumber, relativeDay } from '../utils/date';

const CEFR_BANDS = [
  { label: 'A1', from: 1, to: 15, desc: 'Sounds, core & V2', color: 'bg-duolingo' },
  { label: 'A2', from: 16, to: 35, desc: 'Past tense & clauses', color: 'bg-brandSky' },
  { label: 'B1', from: 36, to: 65, desc: 'Er, passive & relative clauses', color: 'bg-brandPurple' },
  { label: 'B1+', from: 66, to: 90, desc: 'Particles, spoken Dutch & exam', color: 'bg-brandOrange' },
];

const TAG_LABEL: Record<string, string> = {
  v2_order: 'V2 word order',
  de_het: 'de / het',
  dt_spelling: 'd/t spelling',
  perfectum: 'perfect tense',
  bijzin: 'subordinate clause',
  scheidbaar: 'separable verbs',
  niet_geen: 'niet / geen',
  modaal: 'modal verbs',
  adjectief: 'adjective',
  woordkeuze: 'word choice',
  spelling: 'spelling',
  luisteren: 'listening',
  schrijven: 'writing',
  overig: 'other',
};

const inputCls =
  'mt-1 w-full rounded-xl border-2 border-line bg-surface2 px-3 py-2 text-sm font-bold text-ink outline-none placeholder:text-muted focus:border-brandSky';
const labelCls = 'block text-[11px] font-black uppercase tracking-wide text-muted';

function downloadJson(name: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

function keyStatus(stored: string, baked: string, custom: boolean): string {
  if (!stored.trim()) return 'empty';
  return custom ? 'own key' : 'built-in default';
}

export function Insights() {
  const { settings, updateSettings, toggleTheme, stats, profile, refresh } = useApp();

  const [tags, setTags] = useState<{ tag: string; count: number; open: number }[]>([]);
  const [recent, setRecent] = useState<ErrorRow[]>([]);
  const [testResult, setTestResult] = useState<{ provider: string; ok: boolean; message: string } | null>(null);
  const [testing, setTesting] = useState<string | null>(null);
  const [audioStats, setAudioStats] = useState<{ count: number; bytes: number; newest: number | null }>({ count: 0, bytes: 0, newest: null });
  const [packBusy, setPackBusy] = useState(false);
  const [packMsg, setPackMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [cacheMsg, setCacheMsg] = useState<string | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const loadErrors = useCallback(async () => {
    try {
      const b = await errorBreakdown();
      setTags(b.tags);
      setRecent(b.recent);
    } catch (e) {
      console.error(e);
    }
  }, []);

  const loadAudio = useCallback(async () => {
    try {
      setAudioStats(await audioPackStats());
    } catch (e) {
      console.error(e);
    }
  }, []);

  useEffect(() => {
    void loadErrors();
    void loadAudio();
  }, [loadErrors, loadAudio, profile.errorCount]);

  const completed = useMemo(() => new Set(profile.dayRows.filter((r) => r.completed).map((r) => r.day)), [profile.dayRows]);
  const streak = effectiveStreak(stats);
  const knownPct = Math.min(1, profile.knownWords / 2500);
  const currentLevel = profile.completedDays >= 90 ? 'B1+' : profile.completedDays >= 65 ? 'B1' : profile.completedDays >= 35 ? 'A2' : profile.completedDays >= 15 ? 'A1' : 'A0';
  const startDay = Math.min(90, Math.max(1, profile.completedDays + 1));

  const geminiCustom = settings.geminiKey.trim() !== BAKED_GEMINI_KEY;
  const groqCustom = settings.groqKey.trim() !== BAKED_GROQ_KEY;

  const resolveError = async (id?: number) => {
    if (id === undefined) return;
    await db.errorJournal.update(id, { resolved: true });
    await loadErrors();
    await refresh();
  };

  const removeResolved = async () => {
    const resolved = await db.errorJournal.filter((e) => e.resolved).toArray();
    const ids = resolved.map((e) => e.id).filter((x): x is number => x !== undefined);
    if (ids.length) await db.errorJournal.bulkDelete(ids);
    await loadErrors();
    await refresh();
  };

  const runTest = async (provider: 'gemini' | 'groq') => {
    setTesting(provider);
    setTestResult(null);
    try {
      const res = await testProvider(provider);
      setTestResult({ provider, ...res });
    } finally {
      setTesting(null);
    }
  };

  const makeRequest = async () => {
    setPackBusy(true);
    setPackMsg(null);
    try {
      const req: AudioRequest = await buildAudioRequest(startDay, 7);
      downloadJson(`oranje-request-dag${startDay}.json`, req);
      setPackMsg({
        ok: true,
        text: `Request file downloaded: ${req.items.length} sentences for days ${req.days[0]}–${req.days[req.days.length - 1]}. Run this on your PC: python pc-helper/sync.py --request oranje-request-dag${startDay}.json`,
      });
    } catch (e) {
      setPackMsg({ ok: false, text: `Could not make the request: ${e instanceof Error ? e.message : 'unknown error'}` });
    } finally {
      setPackBusy(false);
    }
  };

  const onImportFile = async (file: File | null) => {
    if (!file) return;
    setPackBusy(true);
    setPackMsg(null);
    try {
      const text = await file.text();
      const res = await importAudioPackJson(text);
      await loadAudio();
      setPackMsg({ ok: true, text: `Audio pack imported: ${res.imported} clips${res.skipped ? `, ${res.skipped} skipped` : ''}. Ready for offline karaoke.` });
    } catch (e) {
      setPackMsg({ ok: false, text: `Import failed: ${e instanceof Error ? e.message : 'invalid pack file'}` });
    } finally {
      setPackBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const wipeAudio = async () => {
    await clearAudioPack();
    await loadAudio();
    setPackMsg({ ok: true, text: 'Audio cache cleared. New sentences are made again through Gemini TTS.' });
  };

  const wipeLessons = async () => {
    const n = await clearLessonCache();
    setCacheMsg(`${n} lesson(s) removed from the cache. They will be made again.`);
  };

  return (
    <div className="mx-auto w-full max-w-md space-y-3 px-4 pb-28 pt-4">
      <div className="flex items-center gap-2">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-duolingo/15 text-duolingo">
          <BarChart3 size={22} />
        </span>
        <div>
          <h1 className="text-2xl font-black leading-tight text-ink">Insights</h1>
          <p className="text-xs font-bold text-muted">Progress, mistakes and audio.</p>
        </div>
      </div>

      {/* 1. Progress */}
      <section className="rounded-3xl border-2 border-line bg-surface p-4">
        <div className="flex items-center gap-3">
          <ToneRing value={knownPct} size={68} stroke={8} label={currentLevel} />
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-black uppercase tracking-wide text-muted">Active vocabulary</p>
            <p className="text-2xl font-black leading-tight text-ink">
              {formatNumber(profile.knownWords)} <span className="text-base font-extrabold text-muted">/ 2,500</span>
            </p>
            <p className="text-xs font-bold text-muted">
              {profile.knownWords >= 2500 ? 'Goal reached! Keep reviewing.' : `${formatNumber(Math.max(0, 2500 - profile.knownWords))} words to go to the B1+ goal.`}
            </p>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          {[
            { v: stats.xp, l: 'Total XP', c: 'text-brandOrange' },
            { v: streak, l: 'Streak', c: 'text-brandRed' },
            { v: `${profile.completedDays}/90`, l: 'Days', c: 'text-brandSky' },
            { v: profile.dueCount, l: 'Reviews due', c: 'text-brandPurple' },
            { v: stats.sessions, l: 'Sessions', c: 'text-duolingo' },
            { v: `x${stats.bestCombo}`, l: 'Best combo', c: 'text-brandOrange' },
          ].map((s) => (
            <div key={s.l} className="rounded-2xl border-2 border-line bg-surface2 px-2 py-2">
              <p className={`text-lg font-black ${s.c}`}>{typeof s.v === 'number' ? <AnimatedNumber value={s.v} /> : s.v}</p>
              <p className="text-[10px] font-black uppercase tracking-wide text-muted">{s.l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 2. CEFR progress */}
      <section className="rounded-3xl border-2 border-line bg-surface p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-black text-ink">CEFR progress</h2>
          <span className="rounded-full bg-brandSky/15 px-2.5 py-0.5 text-xs font-black text-brandSky">Now: {currentLevel}</span>
        </div>
        <div className="mt-3 space-y-3">
          {CEFR_BANDS.map((b) => {
            const total = b.to - b.from + 1;
            const done = Array.from({ length: total }, (_, i) => b.from + i).filter((d) => completed.has(d)).length;
            const pct = Math.round((done / total) * 100);
            return (
              <div key={b.label}>
                <div className="mb-1 flex items-baseline justify-between text-xs">
                  <span className="font-black text-ink">
                    {b.label} <span className="font-bold text-muted">• {b.desc}</span>
                  </span>
                  <span className="font-black text-muted">
                    {done}/{total} • {pct}%
                  </span>
                </div>
                <div className="h-3 overflow-hidden rounded-full border-2 border-line bg-surface2">
                  <div className={`h-full rounded-full ${b.color} transition-all`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Error journal */}
      <section className="rounded-3xl border-2 border-line bg-surface p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-black text-ink">Mistake log</h2>
          <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-black text-rose-700 dark:bg-rose-500/20 dark:text-rose-100">
            {profile.errorCount} open
          </span>
        </div>

        {tags.length === 0 ? (
          <p className="mt-2 text-sm font-bold text-muted">
            No mistakes logged yet. Mistakes from writing and listening exercises arrive here automatically and are drilled again tomorrow through FSRS.
          </p>
        ) : (
          <>
            <div className="mt-3 space-y-2">
              {tags.map((t) => {
                const max = tags[0]?.count || 1;
                return (
                  <div key={t.tag} className="flex items-center gap-2">
                    <span className="w-28 shrink-0 truncate text-xs font-extrabold text-ink" title={t.tag}>
                      {TAG_LABEL[t.tag] ?? t.tag}
                    </span>
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-surface2">
                      <div className="h-full rounded-full bg-brandRed" style={{ width: `${Math.max(8, Math.round((t.count / max) * 100))}%` }} />
                    </div>
                    <span className="w-14 shrink-0 text-right text-[11px] font-black text-muted">
                      {t.count}x <span className="text-brandRed">({t.open})</span>
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 space-y-2">
              {recent.slice(0, 8).map((e) => (
                <div key={e.id} className={`rounded-2xl border-2 px-3 py-2 ${e.resolved ? 'border-line bg-surface2 opacity-70' : 'border-rose-200 bg-rose-50/60 dark:border-rose-500/30 dark:bg-rose-500/10'}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-surface px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-brandRed">{TAG_LABEL[e.tag] ?? e.tag}</span>
                    <span className="text-[10px] font-bold text-muted">{relativeDay(e.createdAt)}</span>
                  </div>
                  <p className="mt-1 text-[11px] font-bold text-muted">{e.prompt}</p>
                  {e.userAnswer && <p className="text-sm font-bold text-rose-700 line-through dark:text-rose-300">{e.userAnswer}</p>}
                  <p className="text-sm font-extrabold text-emerald-700 dark:text-emerald-300">✅ {e.correction}</p>
                  <div className="mt-1.5 flex justify-end">
                    {e.resolved ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-black uppercase text-duolingo">
                        <CheckCircle2 size={13} /> resolved
                      </span>
                    ) : (
                      <button type="button" onClick={() => void resolveError(e.id)} className="inline-flex items-center gap-1 rounded-full border-2 border-line bg-surface px-2 py-0.5 text-[11px] font-extrabold text-muted active:translate-y-[1px]">
                        <Circle size={12} /> Mark resolved
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-3 flex justify-end">
              <button type="button" onClick={() => void removeResolved()} className="inline-flex items-center gap-1 text-[11px] font-bold text-muted underline">
                <Trash2 size={12} /> Delete resolved mistakes
              </button>
            </div>
          </>
        )}
      </section>

      {/* 4. Audio */}
      <section className="rounded-3xl border-2 border-line bg-surface p-4">
        <h2 className="flex items-center gap-1.5 text-base font-black text-ink">
          <Server size={17} className="text-brandPurple" /> Audio & pronunciation
        </h2>
        <p className="mt-1 text-[11px] font-bold text-muted">
          Every Dutch pronunciation goes first through Google Gemini TTS ({DEFAULT_TTS_MODEL}, voices {TTS_VOICES.A} and {TTS_VOICES.B}) with your key. Each clip is made once and then stored locally.
        </p>

        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-2xl border-2 border-line bg-surface2 px-2 py-2">
            <p className="text-lg font-black text-brandPurple">{audioStats.count}</p>
            <p className="text-[10px] font-black uppercase tracking-wide text-muted">Clips saved</p>
          </div>
          <div className="rounded-2xl border-2 border-line bg-surface2 px-2 py-2">
            <p className="text-lg font-black text-brandPurple">{formatBytes(audioStats.bytes)}</p>
            <p className="text-[10px] font-black uppercase tracking-wide text-muted">Storage</p>
          </div>
          <div className="rounded-2xl border-2 border-line bg-surface2 px-2 py-2">
            <p className="text-sm font-black text-brandPurple">{audioStats.newest ? relativeDay(audioStats.newest) : '—'}</p>
            <p className="text-[10px] font-black uppercase tracking-wide text-muted">Newest</p>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <p className="text-[10px] font-bold text-muted">The app first uses Gemini TTS with your key. On a network or quota error it tries a second Gemini TTS model and then retries. The browser voice is only the last fallback.</p>
          <button type="button" onClick={() => void wipeAudio()} disabled={audioStats.count === 0} className="inline-flex shrink-0 items-center gap-1 text-[11px] font-bold text-muted underline disabled:opacity-40">
            <Trash2 size={12} /> Clear audio cache
          </button>
        </div>

        <details className="mt-3 rounded-2xl border-2 border-line bg-surface2 px-3 py-2">
          <summary className="cursor-pointer text-xs font-extrabold text-ink">Optional: offline audio pack from your PC (edge-tts with word timings)</summary>
          <p className="mt-2 text-[11px] font-bold text-muted">
            1. Tap <span className="font-black text-ink">Request file</span>: you get the sentences for days {startDay}–{Math.min(90, startDay + 6)}.
            <br />
            2. Run this on your PC: <code className="rounded bg-surface px-1">python pc-helper/sync.py --request oranje-request-dag{startDay}.json</code>.
            <br />
            3. Import <span className="font-black text-ink">oranje-pack.json</span> below. The app uses those clips only when Gemini TTS does not work.
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <ChunkyButton size="sm" color="purple" icon={<Download size={14} />} disabled={packBusy} onClick={() => void makeRequest()}>
              Request file
            </ChunkyButton>
            <ChunkyButton size="sm" color="sky" icon={<Upload size={14} />} disabled={packBusy} onClick={() => fileRef.current?.click()}>
              Import pack
            </ChunkyButton>
          </div>
          <input ref={fileRef} type="file" accept=".json,application/json" className="hidden" onChange={(e) => void onImportFile(e.target.files?.[0] ?? null)} />
          {packMsg && (
            <p className={`mt-2 flex items-start gap-1.5 rounded-xl px-3 py-2 text-xs font-bold ${packMsg.ok ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-100' : 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-100'}`}>
              {packMsg.ok ? <CheckCircle2 size={14} className="mt-0.5 shrink-0" /> : <AlertTriangle size={14} className="mt-0.5 shrink-0" />}
              <span>{packMsg.text}</span>
            </p>
          )}
        </details>
      </section>

      {/* 5. Advanced settings (collapsed by default) */}
      <section className="rounded-3xl border-2 border-line bg-surface p-4">
        <button type="button" onClick={() => setShowAdvanced((v) => !v)} aria-expanded={showAdvanced} className="flex w-full items-center justify-between gap-2 text-left">
          <div>
            <h2 className="flex items-center gap-1.5 text-base font-black text-ink">
              <KeyRound size={17} className="text-brandOrange" /> Advanced & settings
            </h2>
            <p className="mt-0.5 text-[11px] font-bold text-muted">AI works out of the box. Here you can manage your own keys, theme and cache.</p>
          </div>
          <ChevronDown size={20} className={`shrink-0 text-muted transition-transform ${showAdvanced ? 'rotate-180' : ''}`} />
        </button>

        {showAdvanced && (
          <div className="mt-3">
            <div className="rounded-2xl border-2 border-line bg-surface2 p-3">
              <div className="flex items-center justify-between gap-2">
                <label className={labelCls} htmlFor="gemini-key">
                  Google AI Studio (Gemini)
                </label>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-black ${hasKey(settings.geminiKey) ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-100' : 'bg-surface text-muted'}`}>
                  {keyStatus(settings.geminiKey, BAKED_GEMINI_KEY, geminiCustom)}
                </span>
              </div>
              <input
                id="gemini-key"
                type="password"
                value={settings.geminiKey}
                onChange={(e) => updateSettings({ geminiKey: e.target.value })}
                placeholder="AIza…"
                autoComplete="off"
                spellCheck={false}
                className={inputCls}
              />
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                <div>
                  <label className={labelCls} htmlFor="gemini-model">
                    Chat model
                  </label>
                  <input id="gemini-model" value={settings.geminiModel} onChange={(e) => updateSettings({ geminiModel: e.target.value })} className={inputCls} spellCheck={false} />
                </div>
                <div className="flex items-end">
                  <ChunkyButton size="sm" color="sky" disabled={testing !== null} onClick={() => void runTest('gemini')} className="w-full">
                    {testing === 'gemini' ? 'Test…' : 'Test Gemini'}
                  </ChunkyButton>
                </div>
              </div>
              <p className="mt-1 text-[10px] font-bold text-muted">
                Used for lessons, writing feedback and TTS ({DEFAULT_TTS_MODEL}).
              </p>
            </div>

            <div className="mt-3 rounded-2xl border-2 border-line bg-surface2 p-3">
              <div className="flex items-center justify-between gap-2">
                <label className={labelCls} htmlFor="groq-key">
                  Groq
                </label>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-black ${hasKey(settings.groqKey) ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-100' : 'bg-surface text-muted'}`}>
                  {keyStatus(settings.groqKey, BAKED_GROQ_KEY, groqCustom)}
                </span>
              </div>
              <input
                id="groq-key"
                type="password"
                value={settings.groqKey}
                onChange={(e) => updateSettings({ groqKey: e.target.value })}
                placeholder="gsk_…"
                autoComplete="off"
                spellCheck={false}
                className={inputCls}
              />
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                <div>
                  <label className={labelCls} htmlFor="groq-model">
                    Chat model
                  </label>
                  <input id="groq-model" value={settings.groqModel} onChange={(e) => updateSettings({ groqModel: e.target.value })} className={inputCls} spellCheck={false} />
                </div>
                <div className="flex items-end">
                  <ChunkyButton size="sm" color="orange" disabled={testing !== null} onClick={() => void runTest('groq')} className="w-full">
                    {testing === 'groq' ? 'Test…' : 'Test Groq'}
                  </ChunkyButton>
                </div>
              </div>
              <p className="mt-1 text-[10px] font-bold text-muted">Used for Whisper speech recognition and as an AI fallback.</p>
            </div>

            {testResult && (
              <p className={`mt-2 rounded-xl px-3 py-2 text-xs font-bold ${testResult.ok ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-100' : 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-100'}`}>
                {testResult.provider === 'gemini' ? 'Gemini' : 'Groq'}: {testResult.message}
              </p>
            )}

            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  if (settings.theme !== 'light') toggleTheme();
                }}
                className={`flex items-center justify-center gap-1.5 rounded-2xl border-2 px-3 py-2 text-sm font-black ${settings.theme === 'light' ? 'border-brandOrange bg-orange-100 text-orange-800' : 'border-line bg-surface2 text-muted'}`}
              >
                <Sun size={16} /> Light
              </button>
              <button
                type="button"
                onClick={() => {
                  if (settings.theme !== 'dark') toggleTheme();
                }}
                className={`flex items-center justify-center gap-1.5 rounded-2xl border-2 px-3 py-2 text-sm font-black ${settings.theme === 'dark' ? 'border-brandSky bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-100' : 'border-line bg-surface2 text-muted'}`}
              >
                <Moon size={16} /> Dark
              </button>
            </div>

            <div className="mt-2 flex items-center justify-between rounded-2xl border-2 border-line bg-surface2 px-3 py-2">
              <span className="flex items-center gap-1.5 text-sm font-extrabold text-ink">
                <Volume2 size={16} className="text-brandSky" /> Sound effects
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={settings.sound}
                onClick={() => updateSettings({ sound: !settings.sound })}
                className={`relative h-7 w-12 rounded-full border-2 transition-colors ${settings.sound ? 'border-duolingoDark bg-duolingo' : 'border-line bg-surface'}`}
              >
                <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${settings.sound ? 'left-[22px]' : 'left-0.5'}`} />
              </button>
            </div>

            <div className="mt-2 flex items-center justify-between gap-2 rounded-2xl border-2 border-line bg-surface2 px-3 py-2">
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-ink">AI lesson cache</p>
                <p className="text-[10px] font-bold text-muted">Generated lessons are saved locally.</p>
              </div>
              <ChunkyButton size="sm" color="white" icon={<RefreshCw size={13} />} onClick={() => void wipeLessons()}>
                Clear cache
              </ChunkyButton>
            </div>
            {cacheMsg && <p className="mt-1 text-[11px] font-bold text-muted">{cacheMsg}</p>}

            <p className="mt-3 text-[10px] font-bold text-muted">
              {profile.totalLemmas} starter words in the database • {formatNumber(profile.knownWords)} actively known • mistakes are queued automatically as FSRS cards for tomorrow.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

function hasKey(value: string): boolean {
  return value.trim().length > 0;
}
