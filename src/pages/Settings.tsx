import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Ear,
  Eye,
  EyeOff,
  KeyRound,
  Server,
  ShieldCheck,
  Trash2,
  Volume2,
} from 'lucide-react';
import { useApp } from '../state/AppContext';
import {
  forgetAllKeys,
  getKey,
  isRememberEnabled,
  keyStatus,
  removeKey,
  saveKey,
  setRememberKeys,
  validateKeyFormat,
  type KeyStatus,
  type Provider,
} from '../state/keys';
import { hasAnyKey, testProvider } from '../ai/providers';
import { DEFAULT_GEMINI_MODEL, DEFAULT_GROQ_MODEL, DEFAULT_TTS_MODEL, TTS_VOICES } from '../ai/defaults';
import { getTtsMetrics, getTtsStatus, speakDutch, warmUpSpeech, type TtsStatus } from '../ai/speech';
import { feedback } from '../engines/feedback';
import { ChunkyButton } from '../components/ui/ChunkyButton';

interface SettingsPageProps {
  onClose: () => void;
}

const inputCls =
  'mt-1 w-full rounded-xl border-2 border-line bg-surface2 px-3 py-2 text-sm font-bold text-ink outline-none placeholder:text-muted focus:border-brandSky';
const labelCls = 'block text-[11px] font-black uppercase tracking-wide text-muted';
const TEST_PHRASE = 'Goedemorgen, ik hoor u goed.';

interface ProviderMeta {
  title: string;
  placeholder: string;
  uses: string[];
  modelLabel: string;
  modelDefault: string;
}

const PROVIDERS: Record<Provider, ProviderMeta> = {
  gemini: {
    title: 'Google AI Studio (Gemini)',
    placeholder: 'AIza… or AQ.…',
    uses: [
      'AI lesson generation for Days 6–90 (Days 1–5 are pre-written)',
      'Writing feedback on free-writing tasks',
      'AI speaking partner in the boss dialogue',
      'Optional high-quality Gemini TTS voice (cached after the first play)',
    ],
    modelLabel: 'Chat model',
    modelDefault: DEFAULT_GEMINI_MODEL,
  },
  groq: {
    title: 'Groq',
    placeholder: 'gsk_…',
    uses: [
      'Whisper speech recognition for speaking practice (Dutch)',
      'Fallback for AI lessons, writing feedback and the speaking partner when Gemini is not set or fails',
    ],
    modelLabel: 'Chat model',
    modelDefault: DEFAULT_GROQ_MODEL,
  },
};

function ProviderCard({ provider, refreshSignal, onChanged }: { provider: Provider; refreshSignal: number; onChanged: () => void }) {
  const { settings, updateSettings } = useApp();
  const meta = PROVIDERS[provider];
  const [status, setStatus] = useState<KeyStatus>(() => keyStatus(provider));
  const [draft, setDraft] = useState('');
  const [show, setShow] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);

  // Keep the badge in sync when the parent changes keys (remember toggle, forget all).
  // A change made in this card keeps its own "Key saved/removed" notice.
  const localChangeRef = useRef(false);
  useEffect(() => {
    setStatus(keyStatus(provider));
    setConfirmRemove(false);
    if (localChangeRef.current) {
      localChangeRef.current = false;
      return;
    }
    setMessage(null);
    setTestResult(null);
  }, [refreshSignal, provider]);

  const onSave = () => {
    setMessage(null);
    setTestResult(null);
    const value = draft.trim();
    if (!value) {
      setMessage({ ok: false, text: 'Paste a key first.' });
      return;
    }
    const problem = validateKeyFormat(provider, value);
    if (problem) {
      setMessage({ ok: false, text: problem });
      return;
    }
    const error = saveKey(provider, value, isRememberEnabled());
    if (error) {
      setMessage({ ok: false, text: error });
      return;
    }
    setDraft('');
    setShow(false);
    setStatus(keyStatus(provider));
    setMessage({
      ok: true,
      text: isRememberEnabled() ? 'Key saved on this device.' : 'Key saved for this session only. It is gone when you close the app.',
    });
    localChangeRef.current = true;
    onChanged();
  };

  const onRemove = () => {
    removeKey(provider);
    setConfirmRemove(false);
    setDraft('');
    setTestResult(null);
    setStatus(keyStatus(provider));
    setMessage({ ok: true, text: 'Key removed from this device.' });
    localChangeRef.current = true;
    onChanged();
  };

  const onTest = async () => {
    setTestResult(null);
    if (draft.trim()) {
      setTestResult({ ok: false, message: 'Save the key first, then test it.' });
      return;
    }
    if (!status.configured) {
      setTestResult({ ok: false, message: 'Add a key first.' });
      return;
    }
    setTesting(true);
    try {
      const res = await testProvider(provider);
      setTestResult({ ok: res.ok, message: res.message });
    } finally {
      setTesting(false);
    }
  };

  const modelValue = provider === 'gemini' ? settings.geminiModel : settings.groqModel;

  return (
    <section className="rounded-3xl border-2 border-line bg-surface p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="flex items-center gap-1.5 text-base font-black text-ink">
            <KeyRound size={17} className={provider === 'gemini' ? 'text-brandSky' : 'text-brandOrange'} /> {meta.title}
          </h2>
          <p className="mt-0.5 text-[11px] font-bold text-muted">Used for:</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[11px] font-bold text-muted">
            {meta.uses.map((u) => (
              <li key={u}>{u}</li>
            ))}
          </ul>
        </div>
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-black uppercase tracking-wide ${
            status.configured ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-100' : 'bg-surface2 text-muted'
          }`}
        >
          {status.configured ? `Saved • …${status.tail}` : 'Not set'}
        </span>
      </div>

      {status.configured ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <ChunkyButton size="sm" color="sky" disabled={testing} onClick={() => void onTest()}>
            {testing ? 'Testing…' : 'Test connection'}
          </ChunkyButton>
          {!confirmRemove ? (
            <ChunkyButton size="sm" color="white" icon={<Trash2 size={13} />} onClick={() => setConfirmRemove(true)}>
              Remove key
            </ChunkyButton>
          ) : (
            <>
              <ChunkyButton size="sm" color="red" onClick={onRemove}>
                Yes, remove
              </ChunkyButton>
              <ChunkyButton size="sm" color="white" onClick={() => setConfirmRemove(false)}>
                Cancel
              </ChunkyButton>
            </>
          )}
        </div>
      ) : null}

      {confirmRemove && (
        <p className="mt-2 rounded-xl bg-rose-100 px-3 py-2 text-xs font-bold text-rose-800 dark:bg-rose-500/20 dark:text-rose-100">
          Remove the {meta.title} key? AI features that use it stop working until you add a key again. Offline activities keep working.
        </p>
      )}

      <div className="mt-3">
        <label className={labelCls} htmlFor={`${provider}-key`}>
          {status.configured ? 'Replace key' : 'API key'}
        </label>
        <div className="relative">
          <input
            id={`${provider}-key`}
            type={show ? 'text' : 'password'}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={status.configured ? `Paste a new key to replace …${status.tail}` : meta.placeholder}
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            className={`${inputCls} pr-11`}
          />
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? 'Hide key' : 'Show key'}
            className="absolute right-2 top-1/2 mt-0.5 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted active:scale-90"
          >
            {show ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          <ChunkyButton size="sm" color={provider === 'gemini' ? 'sky' : 'orange'} disabled={!draft.trim()} onClick={onSave}>
            {status.configured ? 'Replace' : 'Save'}
          </ChunkyButton>
        </div>
        <p className="mt-1.5 text-[10px] font-bold text-muted">
          Your key is stored by this app only and sent only to the provider above. It is never logged or shared. Never use a key that
          other people can see.
        </p>
      </div>

      {message && (
        <p
          className={`mt-2 flex items-start gap-1.5 rounded-xl px-3 py-2 text-xs font-bold ${
            message.ok ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-100' : 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-100'
          }`}
        >
          {message.ok ? <CheckCircle2 size={14} className="mt-0.5 shrink-0" /> : <AlertTriangle size={14} className="mt-0.5 shrink-0" />}
          <span>{message.text}</span>
        </p>
      )}
      {testResult && (
        <p
          className={`mt-2 flex items-start gap-1.5 rounded-xl px-3 py-2 text-xs font-bold ${
            testResult.ok ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-100' : 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-100'
          }`}
        >
          {testResult.ok ? <CheckCircle2 size={14} className="mt-0.5 shrink-0" /> : <AlertTriangle size={14} className="mt-0.5 shrink-0" />}
          <span>{testResult.message}</span>
        </p>
      )}

      <details className="mt-3 rounded-2xl border-2 border-line bg-surface2 px-3 py-2">
        <summary className="cursor-pointer text-xs font-extrabold text-ink">Advanced: {meta.modelLabel.toLowerCase()}</summary>
        <label className={labelCls} htmlFor={`${provider}-model`}>
          {meta.modelLabel} (leave empty for {meta.modelDefault})
        </label>
        <input
          id={`${provider}-model`}
          value={modelValue}
          onChange={(e) => updateSettings(provider === 'gemini' ? { geminiModel: e.target.value } : { groqModel: e.target.value })}
          className={inputCls}
          spellCheck={false}
          autoCapitalize="none"
        />
      </details>
    </section>
  );
}

export function SettingsPage({ onClose }: SettingsPageProps) {
  const { settings, updateSettings } = useApp();
  const [remember, setRemember] = useState<boolean>(() => isRememberEnabled());
  const [keysVersion, setKeysVersion] = useState(0);
  const [confirmForget, setConfirmForget] = useState(false);
  const [tts, setTts] = useState<TtsStatus | null>(null);
  const [testingVoice, setTestingVoice] = useState(false);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);

  const loadStatus = useCallback(async () => {
    try {
      setTts(await getTtsStatus());
    } catch {
      setTts(null);
    }
  }, []);

  // A key changed in a provider card (or via forget all): refresh the parent state and the TTS status.
  const onKeysChanged = useCallback(() => {
    setKeysVersion((v) => v + 1);
    void loadStatus();
  }, [loadStatus]);

  useEffect(() => {
    warmUpSpeech();
    void loadStatus();
  }, [loadStatus, keysVersion, settings.ttsVoice]);

  const toggleRemember = (next: boolean) => {
    setRememberKeys(next);
    setRemember(next);
    setKeysVersion((v) => v + 1);
  };

  const onForgetAll = () => {
    forgetAllKeys();
    setRemember(false);
    setConfirmForget(false);
    setKeysVersion((v) => v + 1);
    void loadStatus();
    feedback.tap();
  };

  const testVoice = async () => {
    if (testingVoice) return;
    setTestingVoice(true);
    try {
      await speakDutch(TEST_PHRASE, { rate: 0.92 });
      const m = getTtsMetrics();
      const pathLabel = m.lastPath === 'cache' ? 'cached clip' : m.lastPath === 'local' ? 'device voice' : m.lastPath === 'remote' ? 'Gemini clip' : 'silent timing';
      setVoiceNote(m.lastTapToStartMs != null ? `Start delay: ${m.lastTapToStartMs} ms (${pathLabel}). Cached clips start almost at once; the first play uses your device voice.` : null);
    } finally {
      setTestingVoice(false);
      void loadStatus();
    }
  };

  const configuredKeys = getKey('gemini') || getKey('groq');

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-page">
      <header className="safe-top glass sticky top-0 z-10 border-b-2 border-line">
        <div className="mx-auto flex w-full max-w-md items-center gap-3 px-4 py-3">
          <button
            type="button"
            aria-label="Back"
            onClick={() => {
              feedback.tap();
              onClose();
            }}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-line bg-surface text-muted transition-transform active:translate-y-[1px] active:scale-95"
          >
            <ArrowLeft size={20} strokeWidth={3} />
          </button>
          <div>
            <h1 className="text-xl font-black leading-tight text-ink">Settings</h1>
            <p className="text-[11px] font-bold text-muted">Your keys, voice and playback options.</p>
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-md space-y-3 px-4 pb-16 pt-4">
        {/* Works without keys */}
        <section className="rounded-3xl border-2 border-line bg-surface p-4">
          <h2 className="flex items-center gap-1.5 text-base font-black text-ink">
            <ShieldCheck size={17} className="text-duolingo" /> Keys are optional
          </h2>
          <p className="mt-1 text-xs font-bold text-muted">
            A fresh install has no keys. The app still works without them: Days 1–5 are pre-written, Days 6–90 fall back to offline lesson
            kits, writing uses a local checker, and pronunciation uses your device voice or an offline audio pack.
          </p>
          <p className="mt-2 rounded-2xl bg-surface2 px-3 py-2 text-[11px] font-bold text-muted">
            <span className="font-black text-ink">Feature order:</span> AI text uses Gemini first, then Groq. Lessons: pre-written (Days
            1–5) → AI (if a key is set) → offline kit. Speaking practice: device voice or cached clip first → Gemini TTS in the background.
            Speech recognition: Groq Whisper → browser recognition → type your answer.
          </p>
        </section>

        <ProviderCard provider="gemini" refreshSignal={keysVersion} onChanged={onKeysChanged} />
        <ProviderCard provider="groq" refreshSignal={keysVersion} onChanged={onKeysChanged} />

        {/* Storage policy */}
        <section className="rounded-3xl border-2 border-line bg-surface p-4">
          <h2 className="text-base font-black text-ink">How keys are stored</h2>
          <button
            type="button"
            role="switch"
            aria-checked={remember}
            onClick={() => toggleRemember(!remember)}
            className="mt-3 flex w-full items-center justify-between gap-3 rounded-2xl border-2 border-line bg-surface2 px-3 py-3 text-left"
          >
            <span>
              <span className="block text-sm font-extrabold text-ink">Remember keys on this device</span>
              <span className="mt-0.5 block text-[11px] font-bold text-muted">
                {remember ? 'On: keys stay after you close the app.' : 'Off: keys are kept for this session only and are cleared when the app closes.'}
              </span>
            </span>
            <span className={`relative h-7 w-12 shrink-0 rounded-full border-2 transition-colors ${remember ? 'border-brandOrangeDark bg-brandOrange' : 'border-line bg-surface'}`}>
              <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${remember ? 'left-[22px]' : 'left-0.5'}`} />
            </span>
          </button>
          <p className="mt-2 text-[10px] font-bold text-muted">
            On the web, any key used by browser JavaScript can be read by the device owner, browser extensions, or injected scripts.
            Keeping a key on the device is convenient but less private than typing it each session. The app never puts a key in a URL,
            export, backup, log or lesson record.
          </p>
          {configuredKeys ? (
            confirmForget ? (
              <div className="mt-3 flex flex-wrap gap-2">
                <ChunkyButton size="sm" color="red" icon={<Trash2 size={13} />} onClick={onForgetAll}>
                  Yes, forget both keys
                </ChunkyButton>
                <ChunkyButton size="sm" color="white" onClick={() => setConfirmForget(false)}>
                  Cancel
                </ChunkyButton>
              </div>
            ) : (
              <div className="mt-3">
                <ChunkyButton size="sm" color="white" icon={<Trash2 size={13} />} onClick={() => setConfirmForget(true)}>
                  Forget keys on this device
                </ChunkyButton>
              </div>
            )
          ) : null}
          {!hasAnyKey() && <p className="mt-2 text-[11px] font-bold text-muted">No keys are stored right now.</p>}
        </section>

        {/* TTS status and voice */}
        <section className="rounded-3xl border-2 border-line bg-surface p-4">
          <h2 className="flex items-center gap-1.5 text-base font-black text-ink">
            <Volume2 size={17} className="text-brandPurple" /> Pronunciation & voice
          </h2>
          <p className="mt-1 text-[11px] font-bold text-muted">
            Basic Dutch pronunciation never needs a key. Playback starts with cached audio or your device voice; a Gemini TTS clip
            ({DEFAULT_TTS_MODEL}) is made in the background and used on the next play.
          </p>
          <div className="mt-3 space-y-1.5 text-[11px] font-bold">
            <p className="flex items-start gap-1.5 rounded-xl bg-surface2 px-3 py-2 text-ink">
              <Ear size={14} className="mt-0.5 shrink-0 text-brandPurple" />
              <span>
                <span className="font-black">Device voice: </span>
                {tts
                  ? tts.nativePlatform
                    ? tts.nativeDutchAvailable === false
                      ? 'No Dutch text-to-speech voice found. Install a Dutch voice in Android settings, or add a Gemini key.'
                      : 'Android text-to-speech (nl-NL) is available.'
                    : tts.browserVoice
                      ? `Browser Dutch voice: ${tts.browserVoice}`
                      : 'No Dutch browser voice found. Add a Gemini key for remote audio, or use the offline audio pack.'
                  : 'Checking…'}
              </span>
            </p>
            <p className="flex items-start gap-1.5 rounded-xl bg-surface2 px-3 py-2 text-ink">
              <Server size={14} className="mt-0.5 shrink-0 text-brandPurple" />
              <span>
                <span className="font-black">Gemini TTS: </span>
                {tts
                  ? tts.geminiKeyConfigured
                    ? tts.geminiCoolingDown
                      ? 'Paused after a quota or key refusal. Device voice is used; Gemini is tried again later.'
                      : 'On. Clips are cached, so a replay is instant.'
                    : 'Off (no Gemini key). Your device voice is used.'
                  : 'Checking…'}
              </span>
            </p>
            <p className="rounded-xl bg-surface2 px-3 py-2 text-muted">
              Cached Gemini clips: <span className="font-black text-ink">{tts?.cachedClips ?? 0}</span> • Imported offline pack clips:{' '}
              <span className="font-black text-ink">{tts?.packClips ?? 0}</span>
            </p>
          </div>

          <p className="mt-3 text-[11px] font-black uppercase tracking-wide text-muted">Gemini voice for new clips</p>
          <div className="mt-1.5 grid grid-cols-3 gap-2">
            {(
              [
                { id: 'auto', label: `Auto (${TTS_VOICES.A})` },
                { id: 'A', label: `${TTS_VOICES.A} (narrator)` },
                { id: 'B', label: `${TTS_VOICES.B} (second)` },
              ] as const
            ).map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => updateSettings({ ttsVoice: v.id })}
                className={`rounded-2xl border-2 px-2 py-2 text-[11px] font-black ${
                  settings.ttsVoice === v.id ? 'border-brandPurple bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-purple-100' : 'border-line bg-surface2 text-muted'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
          <p className="mt-1 text-[10px] font-bold text-muted">
            Dialogues always use the second voice for speaker B. Device voices differ per phone and computer and sound different from
            Gemini. Existing cached clips keep the voice they were made with.
          </p>

          <div className="mt-3">
            <ChunkyButton size="md" color="purple" icon={<Volume2 size={15} />} disabled={testingVoice} onClick={() => void testVoice()}>
              {testingVoice ? 'Playing…' : 'Test: hear a Dutch phrase'}
            </ChunkyButton>
            <p className="mt-1 text-center text-[11px] font-bold text-muted">“{TEST_PHRASE}”</p>
            {voiceNote && <p className="mt-1 text-center text-[11px] font-bold text-brandSky">{voiceNote}</p>}
          </div>
        </section>

        {/* General */}
        <section className="rounded-3xl border-2 border-line bg-surface p-4">
          <h2 className="text-base font-black text-ink">General</h2>
          <div className="mt-2 flex items-center justify-between rounded-2xl border-2 border-line bg-surface2 px-3 py-2">
            <span className="flex items-center gap-1.5 text-sm font-extrabold text-ink">
              <Volume2 size={16} className="text-brandSky" /> Sound effects
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={settings.sound}
              aria-label="Sound effects"
              onClick={() => updateSettings({ sound: !settings.sound })}
              className={`relative h-7 w-12 rounded-full border-2 transition-colors ${settings.sound ? 'border-duolingoDark bg-duolingo' : 'border-line bg-surface'}`}
            >
              <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${settings.sound ? 'left-[22px]' : 'left-0.5'}`} />
            </button>
          </div>
          <p className="mt-2 text-[10px] font-bold text-muted">
            Themes, lesson cache and the offline audio pack (edge-tts) are in Insights. Errors from providers never show your key.
          </p>
        </section>
      </div>
    </div>
  );
}
