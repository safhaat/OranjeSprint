import { useCallback, useEffect, useRef, useState } from 'react';
import {
  getSttMode,
  listenOnceBrowser,
  startRecorder,
  transcribeGroq,
  type RecorderHandle,
} from '../../ai/speech';
import { hasGroqKey } from '../../ai/providers';
import { getGroqKey } from '../../state/keys';
import type { SttMode } from '../../types';

export interface VoiceInputApi {
  mode: SttMode;
  recording: boolean;
  busy: boolean;
  error: string | null;
  /** Start recording (Groq mode) or start live listening (browser mode). */
  start: () => Promise<void>;
  /** Stop recording and return the transcript (or null on failure / silence). */
  stop: () => Promise<string | null>;
  cancel: () => void;
}

function errText(e: unknown): string {
  if (e instanceof Error) {
    if (/NotAllowedError|Permission/i.test(e.name + e.message)) return 'No microphone permission. Allow the microphone in your browser.';
    return e.message;
  }
  return 'Recording failed.';
}

/** Mic input abstraction: Groq Whisper (MediaRecorder) -> browser SpeechRecognition -> manual typing. */
export function useVoiceInput(): VoiceInputApi {
  const [mode, setMode] = useState<SttMode>(() => getSttMode(hasGroqKey()));

  // A key can be added or removed in Settings while the app is open; re-check when the hook mounts or regains focus.
  useEffect(() => {
    const sync = () => setMode(getSttMode(hasGroqKey()));
    window.addEventListener('focus', sync);
    return () => window.removeEventListener('focus', sync);
  }, []);
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recRef = useRef<RecorderHandle | null>(null);
  const aliveRef = useRef(true);

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
      recRef.current?.cancel();
      recRef.current = null;
    };
  }, []);

  const start = useCallback(async () => {
    setError(null);
    if (mode === 'groq') {
      try {
        recRef.current = await startRecorder(12000);
        setRecording(true);
      } catch (e) {
        setError(errText(e));
      }
      return;
    }
    if (mode === 'browser') {
      setBusy(true);
      setRecording(true);
      try {
        const text = await listenOnceBrowser('nl-NL');
        if (aliveRef.current) setError(text ? null : 'Nothing heard. Try again.');
      } catch (e) {
        if (aliveRef.current) setError(errText(e));
      } finally {
        if (aliveRef.current) {
          setBusy(false);
          setRecording(false);
        }
      }
    }
  }, [mode]);

  const stop = useCallback(async (): Promise<string | null> => {
    if (mode === 'groq') {
      const rec = recRef.current;
      recRef.current = null;
      setRecording(false);
      if (!rec) return null;
      setBusy(true);
      setError(null);
      try {
        const blob = await rec.stop();
        if (!blob) {
          setError('No audio recorded.');
          return null;
        }
        const key = getGroqKey();
        if (!key) {
          setError('No Groq key set. Add one in Settings, or type your answer.');
          return null;
        }
        const text = await transcribeGroq(blob, key);
        if (!text) setError('Nothing recognised. Speak a little more clearly.');
        return text || null;
      } catch (e) {
        setError(errText(e));
        return null;
      } finally {
        if (aliveRef.current) setBusy(false);
      }
    }
    // browser mode: start() is already listening live and shows the transcript via start()
    setError('Speech recognition has already started.');
    return null;
  }, [mode]);

  const cancel = useCallback(() => {
    recRef.current?.cancel();
    recRef.current = null;
    setRecording(false);
    setBusy(false);
  }, []);

  return { mode, recording, busy, error, start, stop, cancel };
}
