import { useEffect, useMemo, useRef, useState } from 'react';
import { Ear, Eye, EyeOff, Pause, Play, RotateCcw, Volume2, X } from 'lucide-react';
import type { ReadingVocab } from '../../types';
import { speakDutch, speakWord, cancelSpeech, prefetchSpeech } from '../../ai/speech';
import { LEMMA_BY_ID } from '../../curriculum/seedLemmas';
import { englishHint } from '../../utils/text';

export interface KaraokeLine {
  speaker?: string;
  text: string;
  translation?: string;
  audioKey?: string;
}

interface KaraokeReaderProps {
  lines: KaraokeLine[];
  vocab?: ReadingVocab[];
  /** Start with text hidden (blind-first listening). */
  blindDefault?: boolean;
  /** Show the "Blind / Toon tekst" toggle. */
  allowBlindToggle?: boolean;
  /** Hide the transcript and its toggle until the learner has played the audio once. */
  lockTextUntilPlayed?: boolean;
  /** Called when playback starts for the first time. */
  onPlayed?: () => void;
  onWordTap?: (word: string, lineIndex: number) => void;
  className?: string;
}

interface WordInfo {
  word: string;
  en?: string;
  ar?: string;
  article?: 'de' | 'het' | null;
  line: number;
}

const cleanWord = (w: string) => w.toLowerCase().replace(/^[^a-zà-öø-ÿ0-9']+|[^a-zà-öø-ÿ0-9']+$/gi, '');

export function KaraokeReader({ lines, vocab = [], blindDefault = false, allowBlindToggle = true, lockTextUntilPlayed = false, onPlayed, onWordTap, className = '' }: KaraokeReaderProps) {
  const [blind, setBlind] = useState(blindDefault);
  const [playedOnce, setPlayedOnce] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState<1 | 0.75>(1);
  const [activeLine, setActiveLine] = useState<number | null>(null);
  const [activeWord, setActiveWord] = useState<number>(-1);
  const [showTranslation, setShowTranslation] = useState(false);
  const [popover, setPopover] = useState<WordInfo | null>(null);
  const runRef = useRef(0);
  const rateRef = useRef(rate);
  rateRef.current = rate;

  const wordsByLine = useMemo(() => lines.map((l) => l.text.split(/\s+/).filter(Boolean)), [lines]);
  // Parents often rebuild the `lines` array on every render; key the reset on its content instead.
  const linesKey = lines.map((l) => `${l.speaker ?? ''}:${l.text}`).join('|');

  useEffect(() => {
    setBlind(blindDefault);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blindDefault, linesKey]);

  useEffect(() => {
    return () => {
      runRef.current++;
      cancelSpeech();
    };
  }, []);

  const speakLine = (text: string, key: string | undefined, run: number, voice: 'A' | 'B' = 'A'): Promise<void> =>
    new Promise((resolve) => {
      if (run !== runRef.current) {
        resolve();
        return;
      }
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        resolve();
      };
      // Safety timeout in case speech events never fire. Long while the first Gemini clip is loading.
      let safety = setTimeout(finish, 30000);
      const resetSafety = (ms: number) => {
        clearTimeout(safety);
        safety = setTimeout(finish, ms);
      };
      void speakDutch(text, {
        rate: rateRef.current,
        audioKey: key,
        voice,
        onStart: () => resetSafety(Math.max(6000, text.length * 140)),
        onWord: (i) => {
          if (run === runRef.current) setActiveWord(i);
        },
        onEnd: () => {
          clearTimeout(safety);
          finish();
        },
      }).catch(() => {
        clearTimeout(safety);
        finish();
      });
    });

  const playedRef = useRef(false);
  const markPlayed = () => {
    // Side effect stays outside the state updater (React can call updaters twice in dev).
    if (playedRef.current) return;
    playedRef.current = true;
    setPlayedOnce(true);
    onPlayed?.();
  };

  const playFrom = async (start: number) => {
    runRef.current++;
    const run = runRef.current;
    cancelSpeech();
    markPlayed();
    setPlaying(true);
    for (let i = start; i < lines.length; i++) {
      if (run !== runRef.current) return;
      setActiveLine(i);
      setActiveWord(-1);
      // Warm the next line while this one plays (no-op without a Gemini key or on a cache hit).
      const nextLine = lines[i + 1];
      if (nextLine) prefetchSpeech(nextLine.text, nextLine.speaker === 'B' ? 'B' : 'A');
      await speakLine(lines[i].text, lines[i].audioKey, run, lines[i].speaker === 'B' ? 'B' : 'A');
    }
    if (run === runRef.current) {
      setPlaying(false);
      setActiveLine(null);
      setActiveWord(-1);
    }
  };

  const stop = () => {
    runRef.current++;
    cancelSpeech();
    setPlaying(false);
    setActiveLine(null);
    setActiveWord(-1);
  };

  const playSingle = (i: number) => {
    runRef.current++;
    const run = runRef.current;
    cancelSpeech();
    markPlayed();
    setPlaying(false);
    setActiveLine(i);
    setActiveWord(-1);
    void speakLine(lines[i].text, lines[i].audioKey, run, lines[i].speaker === 'B' ? 'B' : 'A').then(() => {
      if (run === runRef.current) {
        setActiveLine(null);
        setActiveWord(-1);
      }
    });
  };

  const lookup = (raw: string, lineIndex: number): WordInfo => {
    const w = cleanWord(raw);
    const fromVocab = vocab.find((v) => cleanWord(v.nl) === w);
    if (fromVocab) return { word: raw.replace(/[.,!?;:"'()]/g, ''), en: fromVocab.en, ar: fromVocab.ar, article: fromVocab.article ?? null, line: lineIndex };
    const lemma = LEMMA_BY_ID[w];
    if (lemma) return { word: lemma.nl, en: lemma.en, ar: lemma.ar, article: lemma.article ?? null, line: lineIndex };
    // simple morphology: strip plural/verb endings and try again
    for (const suffix of ['en', 't', 'de', 's', 'e']) {
      if (w.length > suffix.length + 2 && w.endsWith(suffix)) {
        const stem = w.slice(0, -suffix.length);
        const hit = LEMMA_BY_ID[stem] ?? LEMMA_BY_ID[stem + 'e'] ?? LEMMA_BY_ID[stem + 'en'];
        if (hit) return { word: hit.nl, en: hit.en, ar: hit.ar, article: hit.article ?? null, line: lineIndex };
      }
    }
    return { word: raw.replace(/[.,!?;:"'()]/g, ''), line: lineIndex };
  };

  const tapWord = (raw: string, lineIndex: number, wordIndex: number) => {
    setPopover(lookup(raw, lineIndex));
    setActiveLine(lineIndex);
    setActiveWord(wordIndex);
    const w = cleanWord(raw);
    if (w) speakWord(w);
    onWordTap?.(w, lineIndex);
  };

  return (
    <div className={`rounded-3xl border-2 border-line bg-surface p-4 ${className}`}>
      {/* toolbar */}
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {playing ? (
          <button type="button" onClick={stop} className="press3d inline-flex items-center gap-1.5 rounded-xl border-2 border-brandOrangeDark bg-brandOrange px-3 py-1.5 text-xs font-black text-white">
            <Pause size={14} /> STOP
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void playFrom(activeLine ?? 0)}
            className="press3d inline-flex items-center gap-1.5 rounded-xl border-2 border-duolingoDark bg-duolingo px-3 py-1.5 text-xs font-black text-white"
          >
            {activeLine !== null ? <RotateCcw size={14} /> : <Play size={14} />} {activeLine !== null ? 'REPLAY' : 'LISTEN'}
          </button>
        )}
        <div className="inline-flex overflow-hidden rounded-xl border-2 border-line">
          {([0.75, 1] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRate(r)}
              className={`px-2.5 py-1.5 text-xs font-black ${rate === r ? 'bg-brandSky text-white' : 'bg-surface text-muted'}`}
            >
              {r === 1 ? '1.0x' : '0.75x'}
            </button>
          ))}
        </div>
        {allowBlindToggle && (!lockTextUntilPlayed || playedOnce) && (
          <button
            type="button"
            onClick={() => setBlind((b) => !b)}
            className={`inline-flex items-center gap-1 rounded-xl border-2 px-2.5 py-1.5 text-xs font-black ${
              blind ? 'border-brandPurple bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-purple-100' : 'border-line bg-surface text-muted'
            }`}
          >
            {blind ? <EyeOff size={14} /> : <Eye size={14} />}
            {blind ? 'BLIND' : 'TEXT'}
          </button>
        )}
        <button
          type="button"
          onClick={() => setShowTranslation((s) => !s)}
          className={`inline-flex items-center gap-1 rounded-xl border-2 px-2.5 py-1.5 text-xs font-black ${
            showTranslation ? 'border-brandSky bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-100' : 'border-line bg-surface text-muted'
          }`}
        >
          EN
        </button>
      </div>

      {/* popover */}
      {popover && (
        <div className="mb-3 flex items-start gap-2 rounded-2xl border-2 border-brandPurple/50 bg-purple-50 px-3 py-2 dark:bg-purple-500/15">
          <div className="min-w-0 flex-1">
            <p className="font-black text-ink">
              {popover.article ? (
                <span className={popover.article === 'de' ? 'text-brandSky' : 'text-brandOrange'}>{popover.article} </span>
              ) : null}
              {popover.word}
            </p>
            {popover.en && <p className="text-xs font-bold text-ink/80">EN: {popover.en}</p>}
            {englishHint(popover.ar) && <p className="text-xs font-bold text-ink/70">{englishHint(popover.ar)}</p>}
            {!popover.en && !popover.ar && <p className="text-xs font-bold text-muted">No translation in the word list yet. Tap and listen closely.</p>}
          </div>
          <button type="button" aria-label="Close" onClick={() => setPopover(null)} className="rounded-full p-1 text-muted hover:bg-line">
            <X size={14} />
          </button>
        </div>
      )}

      {/* lines */}
      {blind ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-line bg-surface2 px-4 py-7 text-center">
          <Ear size={34} className="text-brandPurple" />
          <p className="text-sm font-extrabold text-ink">Blind listening</p>
          <p className="max-w-xs text-xs font-bold text-muted">
            {lockTextUntilPlayed && !playedOnce
              ? 'Press LISTEN and listen once without text. The transcript opens after your first listen.'
              : 'Press LISTEN and listen first without text. How many words do you recognise? Then turn on the text.'}
          </p>
          {(!lockTextUntilPlayed || playedOnce) && (
            <button
              type="button"
              onClick={() => setBlind(false)}
              className="press3d inline-flex items-center gap-1.5 rounded-xl border-2 border-line bg-surface px-3 py-1.5 text-xs font-black text-ink"
            >
              <Eye size={14} /> SHOW TEXT
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-2.5">
          {lines.map((line, li) => {
            const isActive = activeLine === li;
            return (
              <div
                key={li}
                className={`rounded-2xl border-2 px-3 py-2.5 transition-colors ${
                  isActive ? 'border-brandSky bg-sky-50 dark:bg-sky-500/15' : 'border-line bg-surface2'
                }`}
              >
                <div className="mb-1 flex items-center justify-between gap-2">
                  {line.speaker ? (
                    <span className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-black text-white ${line.speaker === 'B' ? 'bg-brandOrange' : 'bg-brandSky'}`}>
                      {line.speaker}
                    </span>
                  ) : (
                    <span />
                  )}
                  <button
                    type="button"
                    aria-label="Read this sentence aloud"
                    onClick={() => playSingle(li)}
                    className="rounded-full p-1 text-muted hover:text-brandSky"
                  >
                    <Volume2 size={15} />
                  </button>
                </div>
                <p className="flex flex-wrap gap-x-1 gap-y-0.5 text-[17px] font-bold leading-relaxed text-ink">
                  {wordsByLine[li].map((w, wi) => {
                    const on = isActive && activeWord === wi;
                    return (
                      <button
                        key={wi}
                        type="button"
                        onClick={() => tapWord(w, li, wi)}
                        className={`rounded-md px-0.5 transition-all duration-150 ${on ? 'scale-110 bg-yellow-300 text-[#1f2a2e] shadow-sm' : 'hover:bg-line'}`}
                      >
                        {w}
                      </button>
                    );
                  })}
                </p>
                {showTranslation && line.translation && <p className="mt-1 text-xs font-bold text-muted">{line.translation}</p>}
              </div>
            );
          })}
          <p className="pt-1 text-center text-[11px] font-bold text-muted">Tap a word for the translation and audio.</p>
        </div>
      )}
    </div>
  );
}
