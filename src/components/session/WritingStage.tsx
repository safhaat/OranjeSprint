import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Lightbulb, PenLine, Sparkles, Wand2 } from 'lucide-react';
import type { LessonAst, WritingGrade } from '../../types';
import { getDay } from '../../curriculum/curriculum90';
import { gradeWriting } from '../../ai/providers';
import { answersMatch } from '../../ai/speech';
import { sameWordBag } from '../../ai/offline';
import { feedback } from '../../engines/feedback';
import type { SessionApi } from './types';
import { ChunkyButton } from '../ui/ChunkyButton';
import { WordTile3D } from '../ui/WordTile3D';
import { DiffWriter } from '../games/DiffWriter';

interface WritingStageProps {
  lesson: LessonAst;
  day: number;
  api: SessionApi;
  onComplete: () => void;
}

type TrItem = { promptEn: string; promptAr: string; answer: string; alt?: string[] };

const QUICK_CHARS = ['ë', 'ï', 'é', 'è', 'ö', 'ü', "'t", "'s", 'ij', 'ei', 'oo', 'ee', 'uu', 'oe', 'ui', 'eu', 'ch'];

const nrm = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim();

// Error categories shown after free writing (word order, conjugation, article, spelling, vocabulary, naturalness).
const TAG_META: Record<string, { label: string; category: string }> = {
  v2_order: { label: 'V2 word order', category: 'word order' },
  bijzin: { label: 'subordinate clause', category: 'word order' },
  dt_spelling: { label: '-t / dt spelling', category: 'conjugation' },
  zijn_hebben: { label: 'zijn / hebben', category: 'conjugation' },
  perfectum: { label: 'perfect tense', category: 'conjugation' },
  modaal: { label: 'modal verb', category: 'conjugation' },
  scheidbaar: { label: 'separable verb', category: 'conjugation' },
  de_het: { label: 'de / het', category: 'article' },
  spelling: { label: 'spelling', category: 'spelling' },
  woordkeuze: { label: 'word choice', category: 'vocabulary' },
  adjectief: { label: 'adjective', category: 'grammar' },
  niet_geen: { label: 'niet / geen', category: 'grammar' },
  overig: { label: 'other', category: 'naturalness' },
};

export function WritingStage({ lesson, day, api, onComplete }: WritingStageProps) {
  const plan = useMemo(() => getDay(day), [day]);
  const { surgery, translations, freeWrite } = lesson.writing;

  const [step, setStep] = useState<'surgery' | 'translate' | 'free' | 'result'>('surgery');
  const [tokens] = useState(() => surgery.brokenTokens.map((text, i) => ({ id: i, text })));
  const [answer, setAnswer] = useState<number[]>([]);
  const [surgStatus, setSurgStatus] = useState<'idle' | 'wrong' | 'correct'>('idle');
  const [showHint, setShowHint] = useState(false);
  const [busy, setBusy] = useState(false);
  const [surgeryTries, setSurgeryTries] = useState(0);
  const [surgeryPending, setSurgeryPending] = useState(false);

  const [trItems, setTrItems] = useState<{ item: TrItem; tries: number }[]>(() =>
    (translations.length ? translations : [{ promptEn: 'Write one sentence about yourself.', promptAr: 'Write a sentence about yourself.', answer: 'Ik ben een student.' }]).map((item) => ({ item, tries: 0 })),
  );
  const [trIdx, setTrIdx] = useState(0);
  const [trInput, setTrInput] = useState('');
  const extraRef = useRef<{ item: TrItem; tries: number }[]>([]);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [freeText, setFreeText] = useState('');
  const [grading, setGrading] = useState(false);
  const [grade, setGrade] = useState<WritingGrade | null>(null);
  const [showSample, setShowSample] = useState(false);

  useEffect(() => {
    const map = { surgery: 0, translate: 0.33, free: 0.66, result: 1 } as const;
    const total = Math.max(1, trItems.length);
    const trProgress = 0.33 + (0.33 * Math.min(trIdx, total)) / total;
    api.setFraction(step === 'surgery' ? 0.05 : step === 'translate' ? trProgress : map[step]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, trIdx, trItems.length]);

  // ----- Stage A: syntax surgery -----
  const checkSurgery = async () => {
    if (busy || answer.length !== tokens.length) return;
    const candidate = nrm(answer.map((i) => tokens[i].text).join(' '));
    const correct = nrm(surgery.correctOrder.join(' '));
    setBusy(true);
    if (candidate === correct) {
      setSurgStatus('correct');
      await api.correct(`Perfect: ${surgery.correctOrder.join(' ')}`, 10);
      setBusy(false);
      // On a retry after the translations, continue to free writing; otherwise start the translations.
      setStep(trIdx >= trItems.length ? 'free' : 'translate');
    } else {
      setSurgStatus('wrong');
      const requeue = surgeryTries === 0 && trIdx < trItems.length;
      if (requeue) {
        setSurgeryTries(1);
        setSurgeryPending(true);
      }
      await api.wrong({
        title: 'Almost!',
        message: requeue
          ? `${surgery.hint} This sentence comes back at the end of the translations.`
          : surgery.hint,
        correction: surgery.correctOrder.join(' '),
      });
      setAnswer([]);
      setShowHint(false);
      setSurgStatus('idle');
      setBusy(false);
      setStep(trIdx >= trItems.length ? 'free' : 'translate');
    }
  };

  // ----- Stage B: micro translation with re-queue loop -----
  const currentTr = trItems[trIdx]?.item;

  const advanceTr = (requeue?: { item: TrItem; tries: number }) => {
    if (requeue) extraRef.current.push(requeue);
    const next = trIdx + 1;
    if (next < trItems.length) {
      setTrIdx(next);
      setTrInput('');
    } else if (extraRef.current.length) {
      const merged = [...trItems, ...extraRef.current];
      extraRef.current = [];
      setTrItems(merged);
      setTrIdx(next);
      setTrInput('');
    } else if (surgeryPending) {
      // The missed word-order sentence comes back after all translations.
      setSurgeryPending(false);
      setAnswer([]);
      setShowHint(false);
      setSurgStatus('idle');
      setStep('surgery');
    } else {
      setStep('free');
    }
  };

  const checkTranslation = async () => {
    if (!currentTr || busy || !trInput.trim()) return;
    const current = trItems[trIdx];
    const candidates = [current.item.answer, ...(current.item.alt ?? [])];
    setBusy(true);
    // Offline: accept any listed answer, minor typos, and the same words in another valid order.
    let ok = candidates.some((c) => answersMatch(trInput, c) || sameWordBag(trInput, c));
    let acceptedText = current.item.answer;
    // The AI grader may accept another valid Dutch formulation; keys are mandatory, so this always runs.
    // gradeWriting rejects empty or contradictory corrections.
    if (!ok) {
      try {
        const g = await gradeWriting(plan, `Translate this sentence into Dutch: "${current.item.promptEn}"`, trInput, candidates.join(' / '));
        const corrected = g.corrected.trim();
        if (corrected && g.errorTags.length === 0) {
          ok = true;
          acceptedText = corrected;
        }
      } catch {
        /* provider problem: the sample check above still decides */
      }
    }
    if (ok) {
      await api.correct(`Good: ${acceptedText}`, 10);
      setBusy(false);
      advanceTr();
    } else {
      await api.recordError({
        tag: 'schrijven',
        prompt: current.item.promptEn,
        userAnswer: trInput,
        correction: current.item.answer,
        day,
      });
      const requeue = current.tries < 2 ? { item: current.item, tries: current.tries + 1 } : undefined;
      await api.wrong({
        title: 'Almost!',
        message: requeue
          ? 'Check the verb form (stem + t), the word order (verb in position 2) and de/het. This sentence comes back later.'
          : 'Compare your sentence with the sample. Check the verb form, the word order and de/het.',
        correction: current.item.answer,
      });
      setBusy(false);
      advanceTr(requeue);
    }
  };

  const insertChar = (ch: string) => {
    feedback.tap();
    const el = inputRef.current;
    const start = el?.selectionStart ?? trInput.length;
    const end = el?.selectionEnd ?? trInput.length;
    const next = trInput.slice(0, start) + ch + trInput.slice(end);
    setTrInput(next);
    window.requestAnimationFrame(() => {
      const pos = start + ch.length;
      el?.focus();
      try {
        el?.setSelectionRange(pos, pos);
      } catch {
        /* ignore */
      }
    });
  };

  // ----- Stage C: guided free-write + inline diff -----
  const sentenceCount = freeText
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.split(/\s+/).length > 1).length;
  const canCheckFree = sentenceCount >= freeWrite.minSentences && freeText.trim().length > 8 && !grading;

  const checkFreeWrite = async () => {
    if (!canCheckFree) return;
    setGrading(true);
    try {
      const g = await gradeWriting(plan, freeWrite.promptEn, freeText, freeWrite.sample);
      setGrade(g);
      for (const tag of g.errorTags) {
        await api.recordError({
          tag,
          prompt: `Free writing task day ${day}: ${freeWrite.promptEn}`,
          userAnswer: freeText,
          correction: g.corrected,
          day,
        });
      }
      await api.correct(g.feedback || 'Well written!', 15);
      setStep('result');
    } catch (e) {
      console.error(e);
      await api.wrong({
        title: 'Could not check that',
        message: e instanceof Error ? e.message : 'The checker did not answer. Try again in a moment.',
        correction: freeWrite.sample || 'Keep practising short sentences.',
      });
    } finally {
      setGrading(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs font-black uppercase tracking-wide text-muted">
        <span className="inline-flex items-center gap-1.5 text-brandPurple">
          <PenLine size={14} /> Writing Lab
        </span>
        <span>
          {step === 'surgery'
            ? surgeryTries > 0
              ? 'A • Word order • retry'
              : 'A • Word order'
            : step === 'translate'
              ? `B • Translate ${Math.min(trIdx + 1, trItems.length)}/${trItems.length}`
              : step === 'free'
                ? 'C • Free writing task'
                : 'Done'}
        </span>
      </div>

      {/* A: syntax surgery */}
      {step === 'surgery' && (
        <div className="animate-slide-up rounded-3xl border-2 border-line bg-surface p-4">
          <p className="text-[11px] font-black uppercase tracking-wide text-muted">Put the sentence in the right order</p>
          <p className="mt-1 text-base font-extrabold text-ink">“{surgery.translation}”</p>
          <div className={`mt-3 flex min-h-[62px] flex-wrap content-start items-center gap-1.5 rounded-2xl border-2 border-dashed px-2.5 py-2 ${surgStatus === 'wrong' ? 'border-brandRed bg-rose-50 dark:bg-rose-500/15' : 'border-line bg-surface'}`}>
            {answer.length === 0 && <span className="px-1 text-sm font-bold text-muted">Tap the words below…</span>}
            {answer.map((ti, pos) => (
              <WordTile3D key={`${ti}-${pos}`} size="md" state="selected" disabled={busy} onClick={() => setAnswer((a) => a.filter((_, p) => p !== pos))}>
                {tokens[ti].text}
              </WordTile3D>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {tokens
              .filter((t) => !answer.includes(t.id))
              .map((t) => (
                <WordTile3D key={t.id} size="md" disabled={busy} onClick={() => setAnswer((a) => [...a, t.id])}>
                  {t.text}
                </WordTile3D>
              ))}
          </div>
          {showHint && <p className="mt-2 rounded-xl bg-amber-100 px-3 py-2 text-sm font-bold text-amber-900 dark:bg-amber-500/20 dark:text-amber-100">💡 {surgery.hint}</p>}
          <div className="mt-3 flex gap-2">
            <ChunkyButton color="white" size="md" icon={<Lightbulb size={15} />} onClick={() => setShowHint((s) => !s)}>
              Hint
            </ChunkyButton>
            <ChunkyButton color="green" size="md" className="flex-1" disabled={answer.length !== tokens.length || busy} onClick={() => void checkSurgery()}>
              Check
            </ChunkyButton>
          </div>
        </div>
      )}

      {/* B: micro translations */}
      {step === 'translate' && currentTr && (
        <div key={trIdx} className="animate-slide-up rounded-3xl border-2 border-line bg-surface p-4">
          <p className="text-[11px] font-black uppercase tracking-wide text-muted">Translate into Dutch</p>
          <p className="mt-1 text-lg font-black text-ink">{currentTr.promptEn}</p>
          <input
            ref={inputRef}
            value={trInput}
            onChange={(e) => setTrInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') void checkTranslation();
            }}
            placeholder="Type your Dutch sentence…"
            className="mt-3 w-full rounded-2xl border-2 border-line bg-surface2 px-3 py-3 text-base font-bold text-ink outline-none placeholder:text-muted focus:border-brandPurple"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
          />
          <div className="no-scrollbar mt-2 flex gap-1.5 overflow-x-auto pb-1">
            {QUICK_CHARS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => insertChar(c)}
                className="shrink-0 rounded-lg border-2 border-line bg-surface2 px-2.5 py-1 text-sm font-extrabold text-ink active:translate-y-[1px] active:bg-line"
              >
                {c}
              </button>
            ))}
          </div>
          <div className="mt-3">
            <ChunkyButton full size="lg" color="green" disabled={!trInput.trim() || busy} onClick={() => void checkTranslation()}>
              Check
            </ChunkyButton>
          </div>
        </div>
      )}

      {/* C: free write */}
      {step === 'free' && (
        <div className="animate-slide-up rounded-3xl border-2 border-line bg-surface p-4">
          <p className="text-[11px] font-black uppercase tracking-wide text-muted">Free writing task</p>
          <p className="mt-1 text-base font-extrabold text-ink">{freeWrite.promptEn}</p>
          <textarea
            value={freeText}
            onChange={(e) => setFreeText(e.target.value)}
            rows={5}
            placeholder="Write your sentences here…"
            className="mt-3 w-full resize-y rounded-2xl border-2 border-line bg-surface2 px-3 py-3 text-base font-bold leading-relaxed text-ink outline-none placeholder:text-muted focus:border-brandPurple"
            autoCapitalize="sentences"
            autoCorrect="off"
            spellCheck={false}
          />
          <div className="mt-1 flex items-center justify-between text-[11px] font-bold text-muted">
            <span>
              {sentenceCount}/{freeWrite.minSentences} sentences
            </span>
            <span>{freeText.trim().split(/\s+/).filter(Boolean).length} words</span>
          </div>
          <div className="mt-3 flex gap-2">
            <ChunkyButton color="white" size="md" onClick={() => setShowSample((s) => !s)}>
              {showSample ? 'Hide sample' : 'Sample'}
            </ChunkyButton>
            <ChunkyButton color="green" size="md" className="flex-1" icon={<Wand2 size={16} />} disabled={!canCheckFree} onClick={() => void checkFreeWrite()}>
              {grading ? 'Checking…' : 'Check with AI'}
            </ChunkyButton>
          </div>
          {showSample && (
            <div className="mt-3 rounded-2xl border-2 border-dashed border-line bg-surface2 px-3 py-2">
              <p className="text-[11px] font-black uppercase tracking-wide text-muted">Sample answer</p>
              <p className="text-sm font-bold text-ink">{freeWrite.sample}</p>
            </div>
          )}
          {!canCheckFree && !grading && (
            <p className="mt-2 text-center text-[11px] font-bold text-muted">Write at least {freeWrite.minSentences} full sentences to check them.</p>
          )}
        </div>
      )}

      {/* result with inline diff */}
      {step === 'result' && grade && (
        <div className="animate-slide-up rounded-3xl border-2 border-line bg-surface p-4">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={20} className="text-duolingo" />
            <p className="text-base font-black text-ink">Your text, checked</p>
          </div>
          <div className="mt-3 rounded-2xl border-2 border-line bg-surface2 px-3 py-3">
            <p className="mb-1 text-[11px] font-black uppercase tracking-wide text-muted">Your text</p>
            <p className="text-base font-bold leading-relaxed text-ink">{freeText}</p>
            <p className="mb-1 mt-3 text-[11px] font-black uppercase tracking-wide text-muted">Correction (red = wrong, green = right)</p>
            <DiffWriter diff={grade.diff} corrected={grade.corrected} />
          </div>
          {grade.translation && (
            <p className="mt-2 text-xs font-bold text-muted">
              <span className="rounded bg-brandSky px-1 text-[10px] font-black text-white">EN</span> {grade.translation}
            </p>
          )}
          {grade.errorTags.length > 0 ? (
            <div className="mt-3">
              <p className="text-[11px] font-black uppercase tracking-wide text-muted">Correction types → practised again tomorrow in your FSRS</p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {grade.errorTags.map((t) => {
                  const meta = TAG_META[t] ?? { label: t, category: 'grammar' };
                  return (
                    <span key={t} className="rounded-full border-2 border-rose-300 bg-rose-50 px-2.5 py-0.5 text-xs font-extrabold text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/20 dark:text-rose-100">
                      {meta.label} · {meta.category}
                    </span>
                  );
                })}
              </div>
              <p className="mt-1 text-[10px] font-bold text-muted">Use the red/green correction above to see exactly what changed. A different but correct wording is not an error.</p>
            </div>
          ) : (
            <p className="mt-2 text-xs font-bold text-muted">No error tags — your text is correct. Different valid wordings are accepted.</p>
          )}
          <p className="mt-3 flex items-start gap-1.5 text-sm font-bold text-ink/90">
            <Sparkles size={15} className="mt-0.5 shrink-0 text-brandPurple" />
            {grade.feedback}
          </p>
          <div className="mt-4">
            <ChunkyButton full size="lg" color="green" icon={<ArrowRight size={18} />} onClick={onComplete}>
              Continue to the speaking boss
            </ChunkyButton>
          </div>
        </div>
      )}
    </div>
  );
}
