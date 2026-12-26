import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Lightbulb, PenLine, Sparkles, Wand2 } from 'lucide-react';
import type { LessonAst, WritingGrade } from '../../types';
import { getDay } from '../../curriculum/curriculum90';
import { gradeWriting } from '../../ai/providers';
import { answersMatch } from '../../ai/speech';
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

export function WritingStage({ lesson, day, api, onComplete }: WritingStageProps) {
  const plan = useMemo(() => getDay(day), [day]);
  const { surgery, translations, freeWrite } = lesson.writing;

  const [step, setStep] = useState<'surgery' | 'translate' | 'free' | 'result'>('surgery');
  const [tokens] = useState(() => surgery.brokenTokens.map((text, i) => ({ id: i, text })));
  const [answer, setAnswer] = useState<number[]>([]);
  const [surgStatus, setSurgStatus] = useState<'idle' | 'wrong' | 'correct'>('idle');
  const [showHint, setShowHint] = useState(false);
  const [busy, setBusy] = useState(false);

  const [trItems, setTrItems] = useState<{ item: TrItem; tries: number }[]>(() =>
    (translations.length ? translations : [{ promptEn: 'Write one sentence about yourself.', promptAr: 'اكتب جملة عن نفسك.', answer: 'Ik ben een student.' }]).map((item) => ({ item, tries: 0 })),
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
      setStep('translate');
    } else {
      setSurgStatus('wrong');
      await api.wrong({ title: 'Bijna!', message: surgery.hint, correction: surgery.correctOrder.join(' ') });
      setSurgStatus('idle');
      setAnswer([]);
      setBusy(false);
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
    } else {
      setStep('free');
    }
  };

  const checkTranslation = async () => {
    if (!currentTr || busy || !trInput.trim()) return;
    const current = trItems[trIdx];
    const candidates = [current.item.answer, ...(current.item.alt ?? [])];
    const ok = candidates.some((c) => answersMatch(trInput, c));
    setBusy(true);
    if (ok) {
      await api.correct(`Goed: ${current.item.answer}`, 10);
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
        title: 'Bijna!',
        message: requeue ? 'Deze zin komt straks terug.' : 'Vergelijk jouw zin met het antwoord.',
        correction: current.item.answer,
      });
      setBusy(false);
      advanceTr(requeue);
    }
  };

  const insertChar = (ch: string) => {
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
          prompt: `Vrije schrijfopdracht dag ${day}: ${freeWrite.promptEn}`,
          userAnswer: freeText,
          correction: g.corrected,
          day,
        });
      }
      await api.correct(g.feedback || 'Goed geschreven!', 15);
      setStep('result');
    } catch (e) {
      console.error(e);
      await api.wrong({ title: 'Bijna!', message: 'Nakijken lukte niet. Probeer het nog eens.', correction: freeWrite.sample || 'Blijf oefenen met korte zinnen.' });
    } finally {
      setGrading(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs font-black uppercase tracking-wide text-muted">
        <span className="inline-flex items-center gap-1.5 text-brandPurple">
          <PenLine size={14} /> Schrijflab
        </span>
        <span>
          {step === 'surgery' ? 'A • Woordvolgorde' : step === 'translate' ? `B • Vertalen ${Math.min(trIdx + 1, trItems.length)}/${trItems.length}` : step === 'free' ? 'C • Vrije schrijfopdracht' : 'Klaar'}
        </span>
      </div>

      {/* A: syntax surgery */}
      {step === 'surgery' && (
        <div className="rounded-3xl border-2 border-line bg-surface p-4">
          <p className="text-[11px] font-black uppercase tracking-wide text-muted">Zet de zin in de goede volgorde</p>
          <p className="mt-1 text-base font-extrabold text-ink">“{surgery.translation}”</p>
          <div className={`mt-3 flex min-h-[62px] flex-wrap content-start items-center gap-1.5 rounded-2xl border-2 border-dashed px-2.5 py-2 ${surgStatus === 'wrong' ? 'border-brandRed bg-rose-50 dark:bg-rose-500/15' : 'border-line bg-surface'}`}>
            {answer.length === 0 && <span className="px-1 text-sm font-bold text-muted">Tik op de woorden hieronder…</span>}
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
              Controleer
            </ChunkyButton>
          </div>
        </div>
      )}

      {/* B: micro translations */}
      {step === 'translate' && currentTr && (
        <div className="rounded-3xl border-2 border-line bg-surface p-4">
          <p className="text-[11px] font-black uppercase tracking-wide text-muted">Vertaal naar het Nederlands</p>
          <p className="mt-1 text-lg font-black text-ink">{currentTr.promptEn}</p>
          {currentTr.promptAr && (
            <p dir="rtl" className="mt-1 text-right text-sm font-bold text-muted">
              {currentTr.promptAr}
            </p>
          )}
          <input
            ref={inputRef}
            value={trInput}
            onChange={(e) => setTrInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') void checkTranslation();
            }}
            placeholder="Typ je Nederlandse zin…"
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
              Controleer
            </ChunkyButton>
          </div>
        </div>
      )}

      {/* C: free write */}
      {step === 'free' && (
        <div className="rounded-3xl border-2 border-line bg-surface p-4">
          <p className="text-[11px] font-black uppercase tracking-wide text-muted">Vrije schrijfopdracht</p>
          <p className="mt-1 text-base font-extrabold text-ink">{freeWrite.promptEn}</p>
          {freeWrite.promptAr && (
            <p dir="rtl" className="mt-1 text-right text-sm font-bold text-muted">
              {freeWrite.promptAr}
            </p>
          )}
          <textarea
            value={freeText}
            onChange={(e) => setFreeText(e.target.value)}
            rows={5}
            placeholder="Schrijf hier je zinnen…"
            className="mt-3 w-full resize-y rounded-2xl border-2 border-line bg-surface2 px-3 py-3 text-base font-bold leading-relaxed text-ink outline-none placeholder:text-muted focus:border-brandPurple"
            autoCapitalize="sentences"
            autoCorrect="off"
            spellCheck={false}
          />
          <div className="mt-1 flex items-center justify-between text-[11px] font-bold text-muted">
            <span>
              {sentenceCount}/{freeWrite.minSentences} zinnen
            </span>
            <span>{freeText.trim().split(/\s+/).filter(Boolean).length} woorden</span>
          </div>
          <div className="mt-3 flex gap-2">
            <ChunkyButton color="white" size="md" onClick={() => setShowSample((s) => !s)}>
              {showSample ? 'Verberg voorbeeld' : 'Voorbeeld'}
            </ChunkyButton>
            <ChunkyButton color="green" size="md" className="flex-1" icon={<Wand2 size={16} />} disabled={!canCheckFree} onClick={() => void checkFreeWrite()}>
              {grading ? 'Nakijken…' : 'Controleer met AI'}
            </ChunkyButton>
          </div>
          {showSample && (
            <div className="mt-3 rounded-2xl border-2 border-dashed border-line bg-surface2 px-3 py-2">
              <p className="text-[11px] font-black uppercase tracking-wide text-muted">Voorbeeldantwoord</p>
              <p className="text-sm font-bold text-ink">{freeWrite.sample}</p>
            </div>
          )}
          {!canCheckFree && !grading && (
            <p className="mt-2 text-center text-[11px] font-bold text-muted">Schrijf minstens {freeWrite.minSentences} volledige zinnen om te kunnen nakijken.</p>
          )}
        </div>
      )}

      {/* result with inline diff */}
      {step === 'result' && grade && (
        <div className="rounded-3xl border-2 border-line bg-surface p-4">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={20} className="text-duolingo" />
            <p className="text-base font-black text-ink">Jouw tekst, nagekeken</p>
          </div>
          <div className="mt-3 rounded-2xl border-2 border-line bg-surface2 px-3 py-3">
            <p className="mb-1 text-[11px] font-black uppercase tracking-wide text-muted">Jouw tekst</p>
            <p className="text-base font-bold leading-relaxed text-ink">{freeText}</p>
            <p className="mb-1 mt-3 text-[11px] font-black uppercase tracking-wide text-muted">Correctie (rood = fout, groen = goed)</p>
            <DiffWriter diff={grade.diff} corrected={grade.corrected} />
          </div>
          {grade.translation && (
            <p className="mt-2 text-xs font-bold text-muted">
              <span className="rounded bg-brandSky px-1 text-[10px] font-black text-white">EN</span> {grade.translation}
            </p>
          )}
          {grade.errorTags.length > 0 ? (
            <div className="mt-3">
              <p className="text-[11px] font-black uppercase tracking-wide text-muted">Focustags → komen morgen terug in je FSRS</p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {grade.errorTags.map((t) => (
                  <span key={t} className="rounded-full border-2 border-rose-300 bg-rose-50 px-2.5 py-0.5 text-xs font-extrabold text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/20 dark:text-rose-100">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <p className="mt-2 text-xs font-bold text-muted">
              {grade.offline
                ? 'Geen automatische fout gevonden. Lees je zin nog eens na op woordvolgorde en werkwoorden.'
                : 'Geen foutentags — sterk geschreven!'}
            </p>
          )}
          <p className="mt-3 flex items-start gap-1.5 text-sm font-bold text-ink/90">
            <Sparkles size={15} className="mt-0.5 shrink-0 text-brandPurple" />
            {grade.feedback}
          </p>
          <div className="mt-4">
            <ChunkyButton full size="lg" color="green" icon={<ArrowRight size={18} />} onClick={onComplete}>
              Verder naar de spreek-boss
            </ChunkyButton>
          </div>
        </div>
      )}
    </div>
  );
}
