import { useEffect, useRef, useState } from 'react';
import { Mic, Play, Square, Volume2 } from 'lucide-react';
import { speakWord } from '../../ai/speech';
import { feedback } from '../../engines/feedback';

interface RecordCompareProps {
  /** Two words (or sentences) to compare, e.g. a minimal pair. */
  words: string[];
  label?: string;
}

/**
 * Low-pressure speaking step for the daily pronunciation card: hear the word,
 * record yourself, then play both back to compare. No key and no recognition needed.
 */
export function RecordCompare({ words, label = 'Record and compare' }: RecordCompareProps) {
  const [supported, setSupported] = useState(true);
  const [recording, setRecording] = useState(false);
  const [clipUrl, setClipUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const recRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const urlRef = useRef<string | null>(null);
  const wordsKey = words.join('|');

  useEffect(() => {
    setSupported(
      typeof window !== 'undefined' &&
        typeof MediaRecorder !== 'undefined' &&
        Boolean(navigator.mediaDevices?.getUserMedia),
    );
    return () => {
      recRef.current?.stop();
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    };
  }, []);

  useEffect(() => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
    setClipUrl(null);
    setError(null);
  }, [wordsKey]);

  const start = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (e) => {
        if (e.data.size) chunksRef.current.push(e.data);
      };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || 'audio/webm' });
        if (blob.size > 0) {
          if (urlRef.current) URL.revokeObjectURL(urlRef.current);
          const url = URL.createObjectURL(blob);
          urlRef.current = url;
          setClipUrl(url);
        }
      };
      recRef.current = rec;
      rec.start();
      setRecording(true);
      feedback.tap();
    } catch {
      setError('No microphone access. Allow it in the browser, or just say the words out loud.');
    }
  };

  const stop = () => {
    recRef.current?.stop();
    recRef.current = null;
    setRecording(false);
  };

  const playMine = () => {
    if (!clipUrl || typeof Audio === 'undefined') return;
    const el = new Audio(clipUrl);
    void el.play().catch(() => setError('Could not play the recording.'));
  };

  if (!supported) {
    return (
      <p className="text-center text-[11px] font-bold text-muted">
        Say both words out loud and compare them with the audio. Recording is not available in this browser.
      </p>
    );
  }

  return (
    <div className="rounded-2xl border-2 border-dashed border-line bg-surface2 px-3 py-2">
      <p className="text-center text-[11px] font-black uppercase tracking-wide text-muted">{label}</p>
      <div className="mt-1.5 flex flex-wrap items-center justify-center gap-2">
        {words.map((word) => (
          <button
            key={word}
            type="button"
            onClick={() => speakWord(word)}
            className="inline-flex items-center gap-1 rounded-full border-2 border-line bg-surface px-2.5 py-1 text-xs font-extrabold text-brandSky active:scale-95"
          >
            <Volume2 size={13} /> {word}
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
        {recording ? (
          <button
            type="button"
            onClick={stop}
            className="press3d inline-flex items-center gap-1.5 rounded-2xl border-2 border-brandRedDark bg-brandRed px-3 py-1.5 text-xs font-black text-white"
          >
            <Square size={13} /> Stop
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void start()}
            className="press3d inline-flex items-center gap-1.5 rounded-2xl border-2 border-brandPurpleDark bg-brandPurple px-3 py-1.5 text-xs font-black text-white"
          >
            <Mic size={13} /> Record yourself
          </button>
        )}
        {clipUrl && !recording && (
          <button
            type="button"
            onClick={playMine}
            className="press3d inline-flex items-center gap-1.5 rounded-2xl border-2 border-line bg-surface px-3 py-1.5 text-xs font-black text-ink"
          >
            <Play size={13} /> Hear your recording
          </button>
        )}
      </div>
      <p className="mt-1.5 text-center text-[11px] font-bold text-muted">
        {error ?? 'Say both words, then listen and copy the rhythm and lip shape.'}
      </p>
    </div>
  );
}
