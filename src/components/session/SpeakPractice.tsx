import { useEffect, useState } from 'react';
import { Check, Mic, RotateCcw, Square, Volume2 } from 'lucide-react';
import { compareSpoken, speakDutch, cancelSpeech } from '../../ai/speech';
import { feedback } from '../../engines/feedback';
import type { SessionApi } from './types';
import { useVoiceInput } from './useVoiceInput';
import { ChunkyButton } from '../ui/ChunkyButton';

interface SpeakPracticeProps {
  target: string;
  translation?: string;
  focus?: string;
  audioKey?: string;
  api: SessionApi;
  onDone: () => void;
  /** Show self-rating buttons (Goed / Nog niet) instead of a plain Volgende button. */
  selfRate?: boolean;
  doneLabel?: string;
  sampleAnswer?: string;
  /** Text used to score what the learner said. Defaults to `target` (use the sample answer for cue-based recall). */
  compareTarget?: string;
}

/** Listen -> speak -> compare (Groq Whisper / SpeechRecognition / manual typing). Low-pressure by design. */
export function SpeakPractice({ target, translation, focus, audioKey, api, onDone, selfRate = false, doneLabel = 'Next', sampleAnswer, compareTarget }: SpeakPracticeProps) {
  const voice = useVoiceInput();
  const [heard, setHeard] = useState<string | null>(null);
  const [manual, setManual] = useState('');
  const [result, setResult] = useState<ReturnType<typeof compareSpoken> | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [rating, setRating] = useState(false);
  const [listening, setListening] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const comparison = compareTarget ?? target;

  useEffect(() => {
    setHeard(null);
    setManual('');
    setResult(null);
    setAttempt(0);
    cancelSpeech();
  }, [target]);

  // In browser mode, useVoiceInput.start() resolves the transcript internally; we capture it via a small listener loop.
  // Simpler: for browser mode we call listenOnceBrowser ourselves on stop via the hook's start() above,
  // so here we only auto-play once when browser listening finishes with text placed in `manual` by the user.
  const playTarget = () => {
    void speakDutch(target, { audioKey, rate: 0.85 });
  };

  const handleHeard = (text: string) => {
    const h = text.trim();
    if (!h) return;
    setHeard(h);
    setMicError(null);
    const res = compareSpoken(comparison, h);
    setResult(res);
    setAttempt((a) => a + 1);
    const pct = Math.round(res.score * 100);
    if (pct >= 80) feedback.coin();
    else if (pct >= 50) feedback.select();
  };

  const onMic = async () => {
    if (voice.mode === 'none' || listening) return;
    if (voice.recording) {
      if (voice.mode === 'groq') {
        const text = await voice.stop();
        if (text) handleHeard(text);
      }
      return;
    }
    if (voice.mode === 'browser') {
      // Live browser recognition: show a listening state and surface errors (no silent failure).
      setMicError(null);
      setResult(null);
      setListening(true);
      try {
        const { listenOnceBrowser } = await import('../../ai/speech');
        const text = await listenOnceBrowser('nl-NL', 8000);
        if (text) handleHeard(text);
        else setMicError('Nothing heard. Try again or type your sentence below.');
      } catch (e) {
        setMicError(e instanceof Error ? e.message : 'Speech recognition failed. Type your sentence below.');
      } finally {
        setListening(false);
      }
      return;
    }
    await voice.start();
  };

  const checkManual = () => {
    if (!manual.trim()) return;
    handleHeard(manual);
  };

  const retry = () => {
    feedback.tap();
    setHeard(null);
    setResult(null);
    setAttempt((a) => a + 1);
  };

  const ratingBusy = async (good: boolean) => {
    if (rating) return;
    setRating(true);
    cancelSpeech();
    if (good) {
      await api.correct(undefined, 12);
    } else {
      await api.wrong({ title: 'Almost!', message: 'Say the sentence out loud again.', correction: sampleAnswer ?? target });
    }
    setRating(false);
    onDone();
  };

  const scorePct = result ? Math.round(result.score * 100) : 0;

  return (
    <div className="space-y-3">
      {/* target sentence */}
      <div className="rounded-3xl border-2 border-line bg-surface p-4 text-center">
        {focus && <span className="mb-1 inline-block rounded-full bg-brandPurple/15 px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wide text-brandPurple">focus: {focus}</span>}
        <p className="text-xl font-black leading-snug text-ink">{target}</p>
        {translation && <p className="mt-1 text-xs font-bold text-muted">{translation}</p>}
        <div className="mt-3 flex justify-center gap-2">
          <ChunkyButton size="sm" color="sky" icon={<Volume2 size={15} />} onClick={playTarget}>
            Listen
          </ChunkyButton>
        </div>
      </div>

      {/* voice capture */}
      <div className="rounded-3xl border-2 border-line bg-surface p-4">
        {voice.mode !== 'none' ? (
          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => void onMic()}
              disabled={voice.busy || listening}
              className={`press3d relative inline-flex h-16 w-16 items-center justify-center rounded-full border-2 text-white disabled:opacity-60 ${
                voice.recording || listening ? 'border-brandRedDark bg-brandRed' : 'border-brandPurpleDark bg-brandPurple'
              }`}
              aria-label={voice.recording ? 'Stop recording' : 'Speak'}
            >
              {(voice.recording || listening) && (
                <>
                  <span className="pointer-events-none absolute inset-0 animate-ping rounded-full border-2 border-brandRed" />
                  <span className="pointer-events-none absolute -inset-2 animate-pulse rounded-full border-2 border-brandRed/40" />
                </>
              )}
              {voice.recording ? <Square size={24} /> : <Mic size={26} />}
            </button>
            <p className="text-xs font-bold text-muted">
              {listening || voice.busy
                ? 'Listening…'
                : voice.recording
                  ? 'Recording… tap to stop.'
                  : voice.mode === 'groq'
                    ? 'Tap the mic, repeat the sentence, and tap again to stop.'
                    : 'Tap the mic and repeat the sentence.'}
            </p>
            {(micError || voice.error) && <p className="text-center text-xs font-bold text-brandRed">{micError || voice.error}</p>}
            <p className="text-center text-[11px] font-bold text-muted">
              {voice.mode === 'groq' ? 'Speech recognition: Groq Whisper (nl)' : 'Speech recognition: browser (nl-NL)'}
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <p className="text-center text-xs font-bold text-muted">
              No microphone speech recognition available. Type below what you would say (or say it out loud and then tap Check).
            </p>
          </div>
        )}

        {/* manual typing fallback is always available */}
        {!heard && (
          <div className="mt-3">
            <div className="flex gap-2">
              <input
                value={manual}
                onChange={(e) => setManual(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') checkManual();
                }}
                placeholder={voice.mode === 'none' ? 'Type your sentence…' : 'Or type your sentence here…'}
                className="min-w-0 flex-1 rounded-2xl border-2 border-line bg-surface2 px-3 py-2 text-base font-bold text-ink outline-none placeholder:text-muted focus:border-brandSky"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
              />
              <ChunkyButton color="purple" size="md" onClick={checkManual} disabled={!manual.trim()}>
                Check
              </ChunkyButton>
            </div>
          </div>
        )}

        {heard && result && (
          <div className="mt-3">
            <p className="mb-1 text-[11px] font-black uppercase tracking-wide text-muted">You said</p>
            <p className="rounded-2xl bg-surface2 px-3 py-2 text-base font-bold text-ink">{heard}</p>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              {result.words.map((w, i) => (
                <span key={i} className={`rounded-lg px-2 py-1 text-sm font-extrabold ${w.ok ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/25 dark:text-emerald-100' : 'bg-rose-100 text-rose-700 line-through dark:bg-rose-500/25 dark:text-rose-100'}`}>
                  {w.word}
                </span>
              ))}
            </div>
            <p className={`mt-2 text-sm font-black ${scorePct >= 80 ? 'text-duolingo' : scorePct >= 50 ? 'text-brandOrange' : 'text-brandRed'}`}>
              {scorePct >= 90 ? `Top! ${scorePct}% recognised` : scorePct >= 60 ? `Nice work: ${scorePct}% recognised` : `Keep practising: ${scorePct}% recognised`}
            </p>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface2">
              <div
                className={`h-full rounded-full transition-all duration-500 ${scorePct >= 80 ? 'bg-duolingo' : scorePct >= 50 ? 'bg-brandOrange' : 'bg-brandRed'}`}
                style={{ width: `${scorePct}%` }}
              />
            </div>
            {result.words.some((w) => !w.ok) && (
              <p className="mt-1 text-xs font-bold text-muted">
                Tricky words: {result.words.filter((w) => !w.ok).map((w) => w.word).join(', ')}
              </p>
            )}
            <div className="mt-3 flex gap-2">
              <ChunkyButton color="white" size="md" icon={<RotateCcw size={15} />} onClick={retry}>
                Retry
              </ChunkyButton>
              {selfRate ? (
                <>
                  <ChunkyButton color="green" size="md" className="flex-1" onClick={() => void ratingBusy(true)} disabled={rating}>
                    Good
                  </ChunkyButton>
                  <ChunkyButton color="white" size="md" className="flex-1" onClick={() => void ratingBusy(false)} disabled={rating}>
                    Not yet
                  </ChunkyButton>
                </>
              ) : (
                <ChunkyButton
                  color="green"
                  size="md"
                  className="flex-1"
                  icon={<Check size={16} />}
                  onClick={() => {
                    if (scorePct >= 50) {
                      void api.correct(scorePct >= 80 ? 'Great repetition!' : 'Good try!', 5).then(onDone);
                    } else {
                      onDone();
                    }
                  }}
                >
                  Next
                </ChunkyButton>
              )}
            </div>
          </div>
        )}

        {!heard && attempt > 0 && (
          <div className="mt-3 flex justify-center">
            <button type="button" onClick={onDone} className="text-xs font-bold text-muted underline">
              Skip (optional)
            </button>
          </div>
        )}
      </div>

      {heard && sampleAnswer && selfRate && (
        <div className="rounded-2xl border-2 border-dashed border-line bg-surface2 px-3 py-2">
          <p className="text-[11px] font-black uppercase tracking-wide text-muted">Sample answer</p>
          <p className="text-sm font-extrabold text-ink">{sampleAnswer}</p>
        </div>
      )}

      {!heard && (
        <div className="text-center">
          <button type="button" onClick={onDone} className="text-xs font-bold text-muted underline">
            {doneLabel === 'Next' ? 'Skip' : doneLabel}
          </button>
        </div>
      )}
    </div>
  );
}
