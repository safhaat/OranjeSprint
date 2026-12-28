import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, CheckCircle2, Ear, Headphones, PenLine, Volume2, X } from 'lucide-react';
import type { LessonAst } from '../../types';
import { answersMatch, cancelSpeech, prefetchSpeech, speakDutch, speakWord } from '../../ai/speech';
import { cleanWord, lookupWord, type WordInfo } from '../../curriculum/wordLookup';
import { audioKey } from '../../ai/audioPack';
import { Gloss } from '../ui/Gloss';
import type { SessionApi } from './types';
import { ChunkyButton } from '../ui/ChunkyButton';
import { WordTile3D } from '../ui/WordTile3D';
import { KaraokeReader } from '../ast/KaraokeReader';

type Step = (
  | { kind: 'listen' }
  | { kind: 'gist' }
  | { kind: 'dictation' }
  | { kind: 'pairs'; pairIndex: number; target: 'a' | 'b' }
  | { kind: 'read' }
  | { kind: 'evidence' }
  | { kind: 'cloze'; index: number }
) & { tries?: number };

interface InputStageProps {
  lesson: LessonAst;
  day: number;
  api: SessionApi;
  onComplete: () => void;
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-zà-öø-ÿ0-9\s]/gi, ' ').replace(/\s+/g, ' ').trim();

function splitSentences(text: string): string[] {
  const out: string[] = [];
  const re = /[^.!?]+[.!?]+["'”’)]?/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const s = m[0].trim();
    if (s) out.push(s);
  }
  if (!out.length && text.trim()) out.push(text.trim());
  return out;
}

function buildSteps(lesson: LessonAst): Step[] {
  const list: Step[] = [{ kind: 'listen' }, { kind: 'gist' }, { kind: 'dictation' }];
  lesson.listening.minimalPairs.slice(0, 2).forEach((_, pairIndex) => {
    list.push({ kind: 'pairs', pairIndex, target: Math.random() < 0.5 ? 'a' : 'b' });
  });
  list.push({ kind: 'read' }, { kind: 'evidence' });
  lesson.reading.checks.forEach((_, index) => list.push({ kind: 'cloze', index }));
  return list;
}

export function InputStage({ lesson, day, api, onComplete }: InputStageProps) {
  const [queue, setQueue] = useState<Step[]>(() => buildSteps(lesson));
  const extraRef = useRef<Step[]>([]);
  const [stepIdx, setStepIdx] = useState(0);
  const step = queue[Math.min(stepIdx, queue.length - 1)];

  // step-local state
  const [popover, setPopover] = useState<WordInfo | null>(null);
  const [gistWrong, setGistWrong] = useState<number | null>(null);
  const [dict, setDict] = useState('');
  const [evidenceWrong, setEvidenceWrong] = useState<string | null>(null);
  const [evidenceFound, setEvidenceFound] = useState<boolean[]>([]);
  const [heardOnce, setHeardOnce] = useState(false);
  const [clozeWrong, setClozeWrong] = useState<string | null>(null);
  const [pairPicked, setPairPicked] = useState<'a' | 'b' | null>(null);
  const [busy, setBusy] = useState(false);
  const dictInputRef = useRef<HTMLInputElement | null>(null);

  const sentences = useMemo(() => splitSentences(lesson.reading.text), [lesson.reading.text]);
  const answerSentences = useMemo(() => splitSentences(lesson.reading.gistQuestion.answer), [lesson.reading.gistQuestion.answer]);
  const vocab = lesson.reading.vocab;

  // Prefetch the audio that this step is likely to play next (no-op without a Gemini key or on a cache hit).
  useEffect(() => {
    if (step.kind === 'listen') {
      lesson.listening.script.slice(0, 2).forEach((l) => prefetchSpeech(l.text, l.speaker === 'B' ? 'B' : 'A'));
    } else if (step.kind === 'gist') {
      prefetchSpeech(lesson.listening.script.map((l) => l.text).join(' '));
    } else if (step.kind === 'dictation') {
      prefetchSpeech(lesson.listening.dictation.audioText);
    } else if (step.kind === 'pairs') {
      const pair = lesson.listening.minimalPairs[step.pairIndex];
      if (pair) prefetchSpeech([pair.a, pair.b]);
    } else if (step.kind === 'read') {
      const first = splitSentences(lesson.reading.text)[0];
      if (first) prefetchSpeech(first);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepIdx]);

  useEffect(() => {
    api.setFraction(queue.length ? Math.min(1, stepIdx / queue.length) : 1);
    cancelSpeech();
    setPopover(null);
    setGistWrong(null);
    setDict('');
    setEvidenceWrong(null);
    setEvidenceFound(answerSentences.map(() => false));
    setClozeWrong(null);
    setPairPicked(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepIdx, answerSentences.length]);

  useEffect(() => () => cancelSpeech(), []);

  /** Wrong answers are queued to the end of the lesson instead of repeating at once. */
  const requeueFor = (s: Step): Step | undefined => ((s.tries ?? 0) < 2 ? { ...s, tries: (s.tries ?? 0) + 1 } : undefined);

  const gotoNext = (requeue?: Step) => {
    if (requeue) extraRef.current.push(requeue);
    const next = stepIdx + 1;
    if (next < queue.length) {
      setStepIdx(next);
    } else if (extraRef.current.length) {
      const merged = [...queue, ...extraRef.current];
      extraRef.current = [];
      setQueue(merged);
      setStepIdx(next);
    } else {
      api.setFraction(1);
      onComplete();
    }
  };

  const playDictation = () => {
    void speakDutch(lesson.listening.dictation.audioText, { audioKey: audioKey.dictation(day), rate: 0.8 });
  };

  const checkDictation = async () => {
    if (busy || !dict.trim()) return;
    setBusy(true);
    if (answersMatch(dict, lesson.listening.dictation.audioText)) {
      await api.correct(`Well heard: ${lesson.listening.dictation.audioText}`, 10);
      setBusy(false);
      gotoNext();
    } else {
      if ((step.tries ?? 0) === 0) {
        await api.recordError({
          tag: 'luisteren',
          prompt: `Dictation: ${lesson.listening.dictation.hint}`,
          userAnswer: dict,
          correction: lesson.listening.dictation.audioText,
          day,
        });
      }
      const requeue = requeueFor(step);
      await api.wrong({
        title: 'Almost!',
        message: requeue
          ? 'Some words are not right yet. Compare the spelling and word order; this dictation comes back at the end of the lesson.'
          : `Compare your spelling with the audio word by word at 0.75x. The sentence has ${lesson.listening.dictation.audioText.split(/\s+/).length} words.`,
        correction: lesson.listening.dictation.audioText,
      });
      setBusy(false);
      gotoNext(requeue);
    }
  };

  const pickGist = async (i: number) => {
    if (busy) return;
    const q = lesson.listening.gistQuestion;
    setBusy(true);
    if (i === q.answerIndex) {
      await api.correct(q.translation ? `Good! ${q.translation}` : 'Well understood!', 10);
      setBusy(false);
      gotoNext();
    } else {
      const requeue = requeueFor(step);
      setGistWrong(i);
      await api.wrong({
        title: 'Almost!',
        message: requeue
          ? `That option does not match what the speakers say. Question: ${q.question} This question comes back at the end of the lesson.`
          : `That option does not match what the speakers say. Question: ${q.question} Listen to the lines again without the text.`,
        correction: `The right answer is: ${q.options[q.answerIndex]}`,
      });
      setGistWrong(null);
      setBusy(false);
      gotoNext(requeue);
    }
  };

  const pickPair = async (side: 'a' | 'b') => {
    if (step.kind !== 'pairs' || busy || pairPicked) return;
    const pair = lesson.listening.minimalPairs[step.pairIndex];
    if (!pair) return;
    const target = step.target === 'a' ? pair.a : pair.b;
    setPairPicked(side);
    setBusy(true);
    if (side === step.target) {
      await api.correct(`Yes! "${target}" (${step.target === 'a' ? pair.enA : pair.enB})`, 10);
      setBusy(false);
      gotoNext();
    } else {
      const requeue = requeueFor(step);
      await api.wrong({
        title: 'Almost!',
        message: requeue
          ? `You picked "${side === 'a' ? pair.a : pair.b}", but the audio said "${target}". This pair comes back at the end of the lesson.`
          : `You picked "${side === 'a' ? pair.a : pair.b}", but the audio said "${target}". Play it again and listen to the vowel in the middle.`,
        correction: `You heard "${target}" (${step.target === 'a' ? pair.enA : pair.enB})`,
      });
      setBusy(false);
      setPairPicked(null);
      gotoNext(requeue);
    }
  };

  /** True when `sentence` matches one of the complete answer sentences (a full answer key may need several). */
  const sentenceAnswers = (sentence: string, key: string): boolean => {
    const a = norm(sentence);
    const b = norm(key);
    if (a.length <= 8) return false;
    const keyWords = b.split(' ').filter((w) => w.length > 2);
    const aWords = new Set(a.split(' '));
    const overlap = keyWords.length ? keyWords.filter((w) => aWords.has(w)).length / keyWords.length : 0;
    return a.includes(b) || b.includes(a) || overlap >= 0.6;
  };

  const tapEvidence = async (sentence: string) => {
    if (busy) return;
    const keys = answerSentences.length ? answerSentences : [lesson.reading.gistQuestion.answer];
    const keyIdx = keys.findIndex((k) => sentenceAnswers(sentence, k));
    setBusy(true);
    if (keyIdx >= 0) {
      const nextFound = evidenceFound.map((f, i) => f || i === keyIdx);
      setEvidenceFound(nextFound);
      if (nextFound.every(Boolean)) {
        await api.correct(keys.length > 1 ? 'Exactly! That is the complete evidence.' : 'Exactly! That is the evidence.', 10);
        setBusy(false);
        gotoNext();
      } else {
        // Partial answer: keep the tile green and ask for the remaining sentence(s).
        setBusy(false);
        setEvidenceWrong(null);
      }
    } else {
      const requeue = requeueFor(step);
      setEvidenceWrong(sentence);
      await api.wrong({
        title: 'Almost!',
        message: requeue
          ? 'That sentence does not answer the question. This question comes back at the end of the lesson.'
          : 'That sentence does not answer the question. Look for the words in the question that come back in the text.',
        correction: `Find the sentence that proves: ${lesson.reading.gistQuestion.question}`,
      });
      setBusy(false);
      setEvidenceWrong(null);
      gotoNext(requeue);
    }
  };

  const pickCloze = async (option: string) => {
    if (step.kind !== 'cloze' || busy) return;
    const check = lesson.reading.checks[step.index];
    setBusy(true);
    if (option.toLowerCase() === check.answer.toLowerCase()) {
      await api.correct(`${check.options.length > 2 ? 'Good choice!' : 'Good!'} ${check.options.length > 2 ? `"${option}" fits here.` : ''}`.trim(), 10);
      setBusy(false);
      gotoNext();
    } else {
      const requeue = requeueFor(step);
      setClozeWrong(option);
      await api.wrong({
        title: 'Almost!',
        message: requeue
          ? `Read the whole sentence: "${check.before} ___ ${check.after}". This question comes back at the end of the lesson.`
          : `Read the whole sentence: "${check.before} ___ ${check.after}". Which word fits the meaning and the grammar?`,
        correction: `The right word is "${check.answer}": ${check.before} ${check.answer} ${check.after}`,
      });
      setClozeWrong(null);
      setBusy(false);
      gotoNext(requeue);
    }
  };

  const stepBadge = (() => {
    switch (step.kind) {
      case 'listen':
      case 'gist':
        return { icon: <Headphones size={14} />, label: 'Listening • blind first' };
      case 'dictation':
        return { icon: <PenLine size={14} />, label: 'Listening • dictation' };
      case 'pairs':
        return { icon: <Ear size={14} />, label: 'Listening • sound pairs' };
      default:
        return { icon: <BookOpen size={14} />, label: 'Reading • understand' };
    }
  })();

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs font-black uppercase tracking-wide text-muted">
        <span className="inline-flex items-center gap-1.5 text-brandSky">{stepBadge.icon} {stepBadge.label}</span>
        <span>{stepIdx + 1} / {Math.max(queue.length, stepIdx + 1)}</span>
      </div>

      {/* STEP: blind listening + karaoke */}
      {step.kind === 'listen' && (
        <div>
          <KaraokeReader
            lines={lesson.listening.script.map((l, i) => ({ speaker: l.speaker, text: l.text, translation: l.translation, audioKey: audioKey.listen(day, i) }))}
            vocab={vocab}
            blindDefault
            lockTextUntilPlayed
            onPlayed={() => setHeardOnce(true)}
          />
          {!heardOnce && <p className="mt-2 text-center text-[11px] font-bold text-muted">Listen once first. The transcript opens after the first play.</p>}
          <div className="mt-3">
            <ChunkyButton full size="lg" color="green" onClick={() => gotoNext()}>
              Continue to the question
            </ChunkyButton>
          </div>
        </div>
      )}

      {/* STEP: gist question */}
      {step.kind === 'gist' && (
        <div className="rounded-3xl border-2 border-line bg-surface p-4">
          <p className="text-[11px] font-black uppercase tracking-wide text-muted">{lesson.listening.title}</p>
          <p className="mt-1 text-lg font-black text-ink">{lesson.listening.gistQuestion.question}</p>
          <div className="mt-3 space-y-2">
            {lesson.listening.gistQuestion.options.map((opt, i) => (
              <WordTile3D key={i} state={gistWrong === i ? 'wrong' : 'idle'} size="md" disabled={busy} onClick={() => void pickGist(i)} className="w-full !justify-start text-left normal-case">
                <span className="mr-2 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-surface2 text-xs font-black text-muted">{String.fromCharCode(65 + i)}</span>
                <span className="flex-1">{opt}</span>
              </WordTile3D>
            ))}
          </div>
          <button
            type="button"
            onClick={() => void speakDutch(lesson.listening.script.map((l) => l.text).join(' '), { rate: 0.9 })}
            className="mt-3 inline-flex items-center gap-1.5 rounded-full border-2 border-line bg-surface2 px-3 py-1.5 text-xs font-extrabold text-brandSky"
          >
            <Volume2 size={14} /> Listen again (no text)
          </button>
        </div>
      )}

      {/* STEP: dictation */}
      {step.kind === 'dictation' && (
        <div className="rounded-3xl border-2 border-line bg-surface p-4">
          <p className="text-[11px] font-black uppercase tracking-wide text-muted">Dictation • type what you hear</p>
          <p className="mt-1 text-sm font-bold text-ink">{lesson.listening.dictation.hint}</p>
          <div className="mt-3 flex items-center gap-2">
            <ChunkyButton size="md" color="sky" icon={<Volume2 size={16} />} onClick={playDictation}>
              Hear the sentence
            </ChunkyButton>
            <ChunkyButton size="md" color="white" onClick={() => void speakDutch(lesson.listening.dictation.audioText, { rate: 0.75 })}>
              0.75x
            </ChunkyButton>
          </div>
          <input
            ref={dictInputRef}
            value={dict}
            onChange={(e) => setDict(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') void checkDictation();
            }}
            placeholder="Type the sentence in Dutch…"
            className="mt-3 w-full rounded-2xl border-2 border-line bg-surface2 px-3 py-3 text-base font-bold text-ink outline-none placeholder:text-muted focus:border-brandSky"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
          />
          <div className="mt-3">
            <ChunkyButton full size="lg" color="green" disabled={!dict.trim() || busy} onClick={() => void checkDictation()}>
              Check
            </ChunkyButton>
          </div>
        </div>
      )}

      {/* STEP: minimal pair ear training */}
      {step.kind === 'pairs' && (() => {
        const pair = lesson.listening.minimalPairs[step.pairIndex];
        if (!pair) return null;
        const targetWord = step.target === 'a' ? pair.a : pair.b;
        return (
          <div className="rounded-3xl border-2 border-line bg-surface p-4 text-center">
            <p className="text-[11px] font-black uppercase tracking-wide text-muted">Sound pairs • which word do you hear?</p>
            <button
              type="button"
              onClick={() => void speakDutch(targetWord, { rate: 0.78 })}
              className="press3d mx-auto mt-3 flex h-16 w-16 items-center justify-center rounded-full border-2 border-brandSkyDark bg-brandSky text-white"
              aria-label="Play the word"
            >
              <Volume2 size={28} />
            </button>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {(['a', 'b'] as const).map((side) => (
                <WordTile3D
                  key={side}
                  size="lg"
                  disabled={busy || pairPicked !== null}
                  state={pairPicked === side ? (side === step.target ? 'correct' : 'wrong') : 'idle'}
                  onClick={() => void pickPair(side)}
                >
                  {side === 'a' ? pair.a : pair.b}
                </WordTile3D>
              ))}
            </div>
            <p className="mt-2 text-[11px] font-bold text-muted">Tap the speaker to listen (again).</p>
          </div>
        );
      })()}

      {/* STEP: reading with tap-to-peek */}
      {step.kind === 'read' && (
        <div className="rounded-3xl border-2 border-line bg-surface p-4">
          <p className="text-[11px] font-black uppercase tracking-wide text-brandOrange">Reading</p>
          <h3 className="mt-0.5 text-xl font-black text-ink">{lesson.reading.title}</h3>
          {popover && (
            <div className="mt-2 flex items-start gap-2 rounded-2xl border-2 border-brandOrange/50 bg-orange-50 px-3 py-2 dark:bg-orange-500/15">
              <div className="min-w-0 flex-1">
                <p className="font-black text-ink">
                  {popover.article ? <span className={popover.article === 'de' ? 'text-brandSky' : 'text-brandOrange'}>{popover.article} </span> : null}
                  {popover.nl}
                </p>
                {popover.en && <p className="text-xs font-bold text-ink/80">EN: {popover.en}</p>}
                <Gloss ar={popover.ar} pron={popover.pron} />
                {!popover.en && !popover.ar && <p className="text-xs font-bold text-muted">No translation available. Listen and guess from the context.</p>}
              </div>
              <button type="button" aria-label="Close" onClick={() => setPopover(null)} className="rounded-full p-1 text-muted hover:bg-line">
                <X size={14} />
              </button>
            </div>
          )}
          <p className="mt-3 text-[17px] font-bold leading-relaxed text-ink">
            {sentences.map((s, si) => (
              <span key={si}>
                {s.split(/\s+/).map((w, wi) => (
                  <button
                    key={wi}
                    type="button"
                    onClick={() => {
                      setPopover(lookupWord(w, vocab));
                      const cw = cleanWord(w);
                      if (cw) speakWord(cw);
                    }}
                    className="rounded-md px-0.5 transition-colors hover:bg-orange-100 dark:hover:bg-orange-500/20"
                  >
                    {w}
                  </button>
                ))}{' '}
              </span>
            ))}
          </p>
          <p className="mt-2 text-[11px] font-bold text-muted">Tap difficult words for the translation + audio.</p>
          <div className="mt-3">
            <ChunkyButton full size="lg" color="green" onClick={() => gotoNext()}>
              Continue to the question
            </ChunkyButton>
          </div>
        </div>
      )}

      {/* STEP: evidence highlight */}
      {step.kind === 'evidence' && (() => {
        const keys = answerSentences.length ? answerSentences : [lesson.reading.gistQuestion.answer];
        const foundCount = evidenceFound.filter(Boolean).length;
        return (
          <div className="rounded-3xl border-2 border-line bg-surface p-4">
            <p className="text-[11px] font-black uppercase tracking-wide text-brandOrange">Find the evidence</p>
            <p className="mt-1 text-lg font-black text-ink">{lesson.reading.gistQuestion.question}</p>
            <p className="mt-1 text-xs font-bold text-muted">
              {keys.length > 1
                ? `This answer needs ${keys.length} sentences. Tap every sentence from the text that proves it (${foundCount}/${keys.length} found).`
                : 'Tap the sentence from the text that proves the answer.'}
            </p>
            <div className="mt-3 space-y-2">
              {sentences.map((s, i) => {
                const found = keys.some((k, ki) => evidenceFound[ki] && sentenceAnswers(s, k));
                return (
                  <button
                    key={i}
                    type="button"
                    disabled={busy || found}
                    onClick={() => void tapEvidence(s)}
                    className={`block w-full rounded-2xl border-2 px-3 py-2.5 text-left text-[15px] font-bold transition-all active:scale-[0.99] ${
                      evidenceWrong === s
                        ? 'animate-shake border-brandRed bg-rose-50 text-rose-800 dark:bg-rose-500/15 dark:text-rose-100'
                        : found
                          ? 'border-emerald-400 bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-100'
                          : 'border-line bg-surface2 text-ink hover:border-brandOrange'
                    }`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* STEP: connector / word cloze */}
      {step.kind === 'cloze' && (() => {
        const check = lesson.reading.checks[step.index];
        if (!check) return null;
        return (
          <div className="rounded-3xl border-2 border-line bg-surface p-4">
            <p className="text-[11px] font-black uppercase tracking-wide text-brandOrange">Choose the right word</p>
            <p className="mt-2 text-lg font-bold leading-relaxed text-ink">
              {check.before}{' '}
              <span className={`inline-block min-w-[64px] rounded-xl border-2 border-dashed px-3 py-0.5 text-center font-black ${clozeWrong ? 'border-brandRed text-brandRed' : 'border-brandPurple text-brandPurple'}`}>
                {clozeWrong ?? '___'}
              </span>{' '}
              {check.after}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {check.options.map((opt) => (
                <WordTile3D key={opt} size="md" disabled={busy} onClick={() => void pickCloze(opt)}>
                  {opt}
                </WordTile3D>
              ))}
            </div>
          </div>
        );
      })()}

      <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-muted">
        <CheckCircle2 size={12} /> Tap words for an explanation. You can always listen again.
      </div>
    </div>
  );
}
