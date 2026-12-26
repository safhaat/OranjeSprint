import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, CheckCircle2, Ear, Headphones, PenLine, Volume2, X } from 'lucide-react';
import type { LessonAst, ReadingVocab } from '../../types';
import { answersMatch, cancelSpeech, speakDutch, speakWord } from '../../ai/speech';
import { LEMMA_BY_ID } from '../../curriculum/seedLemmas';
import { audioKey } from '../../ai/audioPack';
import { englishHint } from '../../utils/text';
import type { SessionApi } from './types';
import { ChunkyButton } from '../ui/ChunkyButton';
import { WordTile3D } from '../ui/WordTile3D';
import { KaraokeReader } from '../ast/KaraokeReader';

type Step =
  | { kind: 'listen' }
  | { kind: 'gist' }
  | { kind: 'dictation' }
  | { kind: 'pairs'; pairIndex: number; target: 'a' | 'b' }
  | { kind: 'read' }
  | { kind: 'evidence' }
  | { kind: 'cloze'; index: number };

interface InputStageProps {
  lesson: LessonAst;
  day: number;
  api: SessionApi;
  onComplete: () => void;
}

const cleanWord = (w: string) => w.toLowerCase().replace(/^[^a-zà-öø-ÿ0-9']+|[^a-zà-öø-ÿ0-9']+$/gi, '');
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

interface WordInfo {
  nl: string;
  en?: string;
  ar?: string;
  article?: 'de' | 'het' | null;
}

function lookupWord(raw: string, vocab: ReadingVocab[]): WordInfo {
  const w = cleanWord(raw);
  const v = vocab.find((x) => cleanWord(x.nl) === w);
  if (v) return { nl: v.nl, en: v.en, ar: v.ar, article: v.article ?? null };
  const l = LEMMA_BY_ID[w];
  if (l) return { nl: l.nl, en: l.en, ar: l.ar, article: l.article ?? null };
  for (const suf of ['en', 't', 'de', 's', 'e']) {
    if (w.length > suf.length + 2 && w.endsWith(suf)) {
      const stem = w.slice(0, -suf.length);
      const hit = LEMMA_BY_ID[stem] ?? LEMMA_BY_ID[stem + 'e'] ?? LEMMA_BY_ID[stem + 'en'];
      if (hit) return { nl: hit.nl, en: hit.en, ar: hit.ar, article: hit.article ?? null };
    }
  }
  return { nl: raw.replace(/[.,!?;:"'()]/g, '') };
}

export function InputStage({ lesson, day, api, onComplete }: InputStageProps) {
  const steps = useMemo<Step[]>(() => {
    const list: Step[] = [{ kind: 'listen' }, { kind: 'gist' }, { kind: 'dictation' }];
    lesson.listening.minimalPairs.slice(0, 2).forEach((_, pairIndex) => {
      list.push({ kind: 'pairs', pairIndex, target: Math.random() < 0.5 ? 'a' : 'b' });
    });
    list.push({ kind: 'read' }, { kind: 'evidence' });
    lesson.reading.checks.forEach((_, index) => list.push({ kind: 'cloze', index }));
    return list;
  }, [lesson]);

  const [stepIdx, setStepIdx] = useState(0);
  const step = steps[Math.min(stepIdx, steps.length - 1)];

  // step-local state
  const [popover, setPopover] = useState<WordInfo | null>(null);
  const [gistWrong, setGistWrong] = useState<number | null>(null);
  const [dict, setDict] = useState('');
  const [dictWrongCount, setDictWrongCount] = useState(0);
  const [evidenceWrong, setEvidenceWrong] = useState<string | null>(null);
  const [clozeWrong, setClozeWrong] = useState<string | null>(null);
  const [pairPicked, setPairPicked] = useState<'a' | 'b' | null>(null);
  const [busy, setBusy] = useState(false);
  const dictInputRef = useRef<HTMLInputElement | null>(null);

  const sentences = useMemo(() => splitSentences(lesson.reading.text), [lesson.reading.text]);
  const vocab = lesson.reading.vocab;

  useEffect(() => {
    api.setFraction(steps.length ? stepIdx / steps.length : 1);
    cancelSpeech();
    setPopover(null);
    setGistWrong(null);
    setDict('');
    setDictWrongCount(0);
    setEvidenceWrong(null);
    setClozeWrong(null);
    setPairPicked(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepIdx]);

  useEffect(() => () => cancelSpeech(), []);

  const gotoNext = () => {
    if (stepIdx + 1 >= steps.length) {
      api.setFraction(1);
      onComplete();
    } else {
      setStepIdx(stepIdx + 1);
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
      const tries = dictWrongCount + 1;
      setDictWrongCount(tries);
      if (tries === 1) {
        await api.recordError({
          tag: 'luisteren',
          prompt: `Dictation: ${lesson.listening.dictation.hint}`,
          userAnswer: dict,
          correction: lesson.listening.dictation.audioText,
          day,
        });
      }
      setBusy(false);
      await api.wrong({
        title: 'Almost!',
        message: tries >= 2 ? 'Tip: listen at 0.75x and watch the word order.' : 'Listen to the sentence again and try again.',
        correction: lesson.listening.dictation.audioText,
      });
      setDict('');
      window.setTimeout(() => dictInputRef.current?.focus(), 100);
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
      setGistWrong(i);
      await api.wrong({ title: 'Almost!', message: 'Listen again without the text. What is the conversation about?', correction: `The right answer is: ${q.options[q.answerIndex]}` });
      setGistWrong(null);
      setBusy(false);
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
      await api.wrong({ title: 'Almost!', message: 'Listen carefully to the vowel again.', correction: `You heard "${target}" (${step.target === 'a' ? pair.enA : pair.enB})` });
      setBusy(false);
      setPairPicked(null);
    }
  };

  const tapEvidence = async (sentence: string) => {
    if (busy) return;
    const answer = lesson.reading.gistQuestion.answer;
    const a = norm(sentence);
    const b = norm(answer);
    // Accept the sentence when it contains the answer, or shares most of its content words.
    const keyWords = b.split(' ').filter((w) => w.length > 2);
    const aWords = new Set(a.split(' '));
    const overlap = keyWords.length ? keyWords.filter((w) => aWords.has(w)).length / keyWords.length : 0;
    const ok = a.length > 8 && (a.includes(b) || b.includes(a) || overlap >= 0.6);
    setBusy(true);
    if (ok) {
      await api.correct('Exactly! That is the evidence.', 10);
      setBusy(false);
      gotoNext();
    } else {
      setEvidenceWrong(sentence);
      await api.wrong({ title: 'Almost!', message: 'That sentence does not prove the answer.', correction: 'Find the sentence with the key words from the question.' });
      setBusy(false);
      setEvidenceWrong(null);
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
      setClozeWrong(option);
      await api.wrong({ title: 'Almost!', message: 'Look at the meaning and the word order.', correction: `The right word is: ${check.answer}` });
      setClozeWrong(null);
      setBusy(false);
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
        <span>{stepIdx + 1} / {steps.length}</span>
      </div>

      {/* STEP: blind listening + karaoke */}
      {step.kind === 'listen' && (
        <div>
          <KaraokeReader
            lines={lesson.listening.script.map((l, i) => ({ speaker: l.speaker, text: l.text, translation: l.translation, audioKey: audioKey.listen(day, i) }))}
            vocab={vocab}
            blindDefault
          />
          <div className="mt-3">
            <ChunkyButton full size="lg" color="green" onClick={gotoNext}>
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
                {englishHint(popover.ar) && <p className="text-xs font-bold text-ink/70">{englishHint(popover.ar)}</p>}
                {!popover.en && !popover.ar && <p className="text-xs font-bold text-muted">Not in the word list. Listen and guess from the context.</p>}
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
            <ChunkyButton full size="lg" color="green" onClick={gotoNext}>
              Continue to the question
            </ChunkyButton>
          </div>
        </div>
      )}

      {/* STEP: evidence highlight */}
      {step.kind === 'evidence' && (
        <div className="rounded-3xl border-2 border-line bg-surface p-4">
          <p className="text-[11px] font-black uppercase tracking-wide text-brandOrange">Find the evidence</p>
          <p className="mt-1 text-lg font-black text-ink">{lesson.reading.gistQuestion.question}</p>
          <p className="mt-1 text-xs font-bold text-muted">Tap the sentence from the text that proves the answer.</p>
          <div className="mt-3 space-y-2">
            {sentences.map((s, i) => (
              <button
                key={i}
                type="button"
                disabled={busy}
                onClick={() => void tapEvidence(s)}
                className={`block w-full rounded-2xl border-2 px-3 py-2.5 text-left text-[15px] font-bold transition-all active:scale-[0.99] ${
                  evidenceWrong === s ? 'animate-shake border-brandRed bg-rose-50 text-rose-800 dark:bg-rose-500/15 dark:text-rose-100' : 'border-line bg-surface2 text-ink hover:border-brandOrange'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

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
