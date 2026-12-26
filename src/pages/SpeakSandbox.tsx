import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Bookmark, BookmarkPlus, BookOpen, MessageCircle, Mic, Send, Trash2, Volume2 } from 'lucide-react';
import { db } from '../db/dexie';
import { getDay } from '../curriculum/curriculum90';
import { roleplayReply } from '../ai/providers';
import { cancelSpeech, listenOnceBrowser, normalizeText, speakDutch } from '../ai/speech';
import { useApp } from '../state/AppContext';
import type { ChatTurn, PhraseRow } from '../types';
import { useVoiceInput } from '../components/session/useVoiceInput';
import { feedback } from '../engines/feedback';
import { ChunkyButton } from '../components/ui/ChunkyButton';
import { formatNumber, relativeDay } from '../utils/date';

interface Persona {
  id: string;
  name: string;
  setting: string;
  opening: { nl: string; en: string };
  turns: { nl: string; en: string }[];
}

const PERSONAS: Persona[] = [
  {
    id: 'barista',
    name: 'Barista Noor',
    setting: 'In a busy café in Utrecht. You are ordering a drink.',
    opening: { nl: 'Hoi! Wat mag ik voor je inschenken vandaag?', en: 'Hi! What can I pour for you today?' },
    turns: [
      { nl: 'Wil je er ook iets lekkers bij? We hebben verse appeltaart.', en: 'Would you like something tasty with it? We have fresh apple pie.' },
      { nl: 'Kom je hier vaak? Ik zie je volgens mij voor het eerst.', en: 'Do you come here often? I think I am seeing you for the first time.' },
      { nl: 'Sorry, de keuken gaat over tien minuten dicht. Wil je nog iets bestellen?', en: 'Sorry, the kitchen closes in ten minutes. Do you want to order anything else?' },
      { nl: 'Lekker, ik breng het zo naar je tafel. Eet smakelijk!', en: 'Great, I will bring it to your table. Enjoy your meal!' },
    ],
  },
  {
    id: 'buurvrouw',
    name: 'Neighbour Anne',
    setting: 'On the street in front of your house. Your neighbour saw you walking.',
    opening: { nl: 'Hé buur! Ik zie je eindelijk weer. Hoe gaat het met je?', en: 'Hey neighbour! I finally see you again. How are you doing?' },
    turns: [
      { nl: 'Wat fijn om te horen. Ben je al gewend aan de buurt?', en: 'Good to hear. Are you used to the neighbourhood yet?' },
      { nl: 'Zeg, zaterdag hebben we een straatfeest. Kom je ook gezellig langs?', en: 'Say, on Saturday we have a street party. Will you come by?' },
      { nl: 'Neem gerust iemand mee. Hoe meer zielen, hoe meer vreugd!', en: 'Feel free to bring someone. The more the merrier!' },
      { nl: 'Nou, tot zaterdag dan! Groetjes aan je familie.', en: 'Well, see you on Saturday then! Say hi to your family.' },
    ],
  },
  {
    id: 'huisarts',
    name: 'Doctor De Vries',
    setting: "In the doctor's office. You are there with a complaint.",
    opening: { nl: 'Goedemorgen, kom erin. Wat zijn uw klachten?', en: 'Good morning, come in. What are your symptoms?' },
    turns: [
      { nl: 'Sinds wanneer heeft u daar last van?', en: 'Since when have you been suffering from that?' },
      { nl: 'Heeft u ook koorts of hoofdpijn?', en: 'Do you also have a fever or a headache?' },
      { nl: 'Ik raad u aan om veel water te drinken en uit te rusten. Kunt u dat?', en: 'I advise you to drink a lot of water and rest. Can you do that?' },
      { nl: 'Komt u over een paar dagen terug als het niet beter gaat. Sterkte!', en: 'Come back in a few days if it does not improve. Feel better!' },
    ],
  },
  {
    id: 'collega',
    name: 'Colleague Tom',
    setting: 'At the coffee machine in the office. Your colleague Tom starts a chat.',
    opening: { nl: 'Hé, jij bent er ook vroeg bij vandaag! Alles goed?', en: 'Hey, you are early today too! Everything okay?' },
    turns: [
      { nl: 'Drukke dag zeker? Wat staat er op je planning?', en: 'Busy day for sure? What is on your schedule?' },
      { nl: 'Zullen we samen een koffiepauze nemen om tien uur?', en: 'Shall we take a coffee break together at ten?' },
      { nl: 'Trouwens, heb je het nieuwe project al gezien?', en: 'By the way, have you seen the new project yet?' },
      { nl: 'Top, dan zie ik je zo bij de vergadering. Succes!', en: 'Great, see you at the meeting soon. Good luck!' },
    ],
  },
];

const SOURCES = ['Bluey', 'Brugklas', 'De Luizenmoeder', 'Podcast', 'Conversation', 'Other'];

/** Old rows may still store the Dutch source names. */
function sourceLabel(source: string): string {
  if (source === 'Gesprek') return 'Conversation';
  if (source === 'Andere') return 'Other';
  return source;
}

interface Bubble {
  role: 'user' | 'assistant';
  nl: string;
  en?: string;
  tipEn?: string;
}

interface Draft {
  nl: string;
  en: string;
  source: string;
  note: string;
}

export function SpeakSandbox() {
  const { profile, savePhrase, refresh } = useApp();
  const [tab, setTab] = useState<'chat' | 'log'>('chat');
  const [personaId, setPersonaId] = useState<string>(PERSONAS[0].id);
  const persona = useMemo(() => PERSONAS.find((p) => p.id === personaId) ?? PERSONAS[0], [personaId]);

  const [bubbles, setBubbles] = useState<Bubble[]>([{ role: 'assistant', nl: PERSONAS[0].opening.nl, en: PERSONAS[0].opening.en }]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [openEn, setOpenEn] = useState<Record<number, boolean>>({});
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const voice = useVoiceInput();
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // phrase log
  const [phrases, setPhrases] = useState<PhraseRow[]>([]);
  const [filterSource, setFilterSource] = useState('All');
  const [newPhrase, setNewPhrase] = useState({ nl: '', en: '', source: SOURCES[0], note: '' });

  const day = Math.min(90, Math.max(1, profile.completedDays + 1));

  const loadPhrases = useCallback(async () => {
    try {
      const rows = await db.phraseLog.orderBy('createdAt').reverse().toArray();
      setPhrases(rows);
    } catch (e) {
      console.error(e);
    }
  }, []);

  useEffect(() => {
    void loadPhrases();
  }, [loadPhrases]);

  useEffect(() => {
    void speakDutch(persona.opening.nl, { rate: 0.92 });
    return () => cancelSpeech();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [personaId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [bubbles, sending]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const switchPersona = (id: string) => {
    if (id !== personaId) {
      feedback.unlock();
      feedback.tap();
    }
    cancelSpeech();
    const p = PERSONAS.find((x) => x.id === id) ?? PERSONAS[0];
    setPersonaId(id);
    setBubbles([{ role: 'assistant', nl: p.opening.nl, en: p.opening.en }]);
    setOpenEn({});
    setInput('');
    setError(null);
    setDraft(null);
  };

  const send = async (raw?: string) => {
    const text = (raw ?? input).trim();
    if (!text || sending) return;
    setInput('');
    setError(null);
    const userBubble: Bubble = { role: 'user', nl: text };
    setBubbles((b) => [...b, userBubble]);
    setSending(true);
    const history: ChatTurn[] = [...bubbles.map((b) => ({ role: b.role, content: b.nl })), { role: 'user', content: text }];
    try {
      const reply = await roleplayReply({
        plan: getDay(day),
        persona: persona.name,
        personaEn: persona.name,
        setting: persona.setting,
        mission: [],
        missionDone: [],
        history,
        fallbackTurns: persona.turns,
      });
      const assistantIdx = bubbles.length + 1;
      setOpenEn((o) => ({ ...o, [assistantIdx]: false }));
      const replyBubble: Bubble = { role: 'assistant', nl: reply.reply, en: reply.translation, tipEn: reply.tipEn ?? reply.tipAr };
      setBubbles((b) => [...b, replyBubble]);
      void speakDutch(reply.reply, { rate: 0.92 });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The AI did not reply. Try again.');
    } finally {
      setSending(false);
    }
  };

  const onMic = async () => {
    if (voice.mode === 'none' || sending) return;
    if (voice.mode === 'groq') {
      if (voice.recording) {
        const text = await voice.stop();
        if (text) setInput((prev) => (prev ? `${prev} ${text}` : text));
      } else {
        await voice.start();
      }
      return;
    }
    try {
      const text = await listenOnceBrowser('nl-NL');
      if (text) setInput((prev) => (prev ? `${prev} ${text}` : text));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Speech recognition failed.');
    }
  };

  const saveDraft = async () => {
    if (!draft || !draft.nl.trim()) return;
    if (normalizeText(draft.nl) && !normalizeText(draft.en)) {
      // English is optional; keep as is.
    }
    await savePhrase({ nl: draft.nl, en: draft.en || '—', source: draft.source, note: draft.note || undefined });
    feedback.coin();
    setDraft(null);
    setToast('Saved to your phrase log');
    await loadPhrases();
    await refresh();
  };

  const addManualPhrase = async () => {
    if (!newPhrase.nl.trim()) return;
    await savePhrase({
      nl: newPhrase.nl,
      en: newPhrase.en || '—',
      source: newPhrase.source,
      note: newPhrase.note || undefined,
    });
    feedback.coin();
    setNewPhrase({ nl: '', en: '', source: newPhrase.source, note: '' });
    setToast('Sentence added to your log');
    await loadPhrases();
    await refresh();
  };

  const deletePhrase = async (id?: number) => {
    if (id === undefined) return;
    feedback.tap();
    await db.phraseLog.delete(id);
    await loadPhrases();
    await refresh();
  };

  const filtered = filterSource === 'All' ? phrases : phrases.filter((p) => sourceLabel(p.source) === filterSource);
  const sourceCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of phrases) {
      const key = sourceLabel(p.source);
      m.set(key, (m.get(key) ?? 0) + 1);
    }
    return m;
  }, [phrases]);

  return (
    <div className="mx-auto w-full max-w-md px-4 pb-28 pt-4">
      <div className="flex items-center gap-2">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brandSky/15 text-brandSky">
          <Mic size={22} />
        </span>
        <div>
          <h1 className="text-2xl font-black leading-tight text-ink">Speak sandbox</h1>
          <p className="text-xs font-bold text-muted">Talk freely in Dutch with an AI persona + your immersion phrase log.</p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => {
            feedback.tap();
            setTab('chat');
          }}
          className={`press3d flex items-center justify-center gap-1.5 rounded-2xl border-2 px-3 py-2 text-sm font-black ${tab === 'chat' ? 'border-brandSkyDark bg-brandSky text-white' : 'border-line bg-surface text-muted'}`}
        >
          <MessageCircle size={16} /> Chat
        </button>
        <button
          type="button"
          onClick={() => {
            feedback.tap();
            setTab('log');
            void loadPhrases();
          }}
          className={`press3d flex items-center justify-center gap-1.5 rounded-2xl border-2 px-3 py-2 text-sm font-black ${tab === 'log' ? 'border-brandPurpleDark bg-brandPurple text-white' : 'border-line bg-surface text-muted'}`}
        >
          <BookOpen size={16} /> Phrase log
          <span className={`rounded-full px-1.5 text-[10px] ${tab === 'log' ? 'bg-white/25' : 'bg-surface2'}`}>{phrases.length}</span>
        </button>
      </div>

      {/* ---------------- CHAT ---------------- */}
      {tab === 'chat' && (
        <div className="mt-3 space-y-3">
          {/* persona chips */}
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {PERSONAS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => switchPersona(p.id)}
                className={`shrink-0 rounded-full border-2 px-3 py-1.5 text-xs font-extrabold ${personaId === p.id ? 'border-brandSky bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-100' : 'border-line bg-surface text-muted'}`}
              >
                {p.name}
              </button>
            ))}
          </div>
          <p className="rounded-2xl bg-surface2 px-3 py-2 text-xs font-bold text-muted">
            <span className="font-black text-ink">{persona.name}:</span> {persona.setting}
          </p>

          {/* save draft panel */}
          {draft && (
            <div className="rounded-3xl border-2 border-brandPurple/60 bg-purple-50 p-3 dark:bg-purple-500/15">
              <p className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wide text-brandPurple">
                <BookmarkPlus size={14} /> Save sentence to your log
              </p>
              <input
                value={draft.nl}
                onChange={(e) => setDraft({ ...draft, nl: e.target.value })}
                placeholder="Dutch sentence"
                className="mt-2 w-full rounded-xl border-2 border-line bg-surface px-3 py-2 text-sm font-bold text-ink outline-none focus:border-brandPurple"
              />
              <input
                value={draft.en}
                onChange={(e) => setDraft({ ...draft, en: e.target.value })}
                placeholder="English translation (optional)"
                className="mt-1.5 w-full rounded-xl border-2 border-line bg-surface px-3 py-2 text-sm font-bold text-ink outline-none focus:border-brandPurple"
              />
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                <select
                  value={draft.source}
                  onChange={(e) => setDraft({ ...draft, source: e.target.value })}
                  className="rounded-xl border-2 border-line bg-surface px-2 py-2 text-sm font-bold text-ink outline-none"
                >
                  {SOURCES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <input
                  value={draft.note}
                  onChange={(e) => setDraft({ ...draft, note: e.target.value })}
                  placeholder="Note (optional)"
                  className="rounded-xl border-2 border-line bg-surface px-2 py-2 text-sm font-bold text-ink outline-none focus:border-brandPurple"
                />
              </div>
              <div className="mt-2 flex gap-2">
                <ChunkyButton size="sm" color="purple" onClick={() => void saveDraft()}>
                  Save
                </ChunkyButton>
                <ChunkyButton size="sm" color="white" onClick={() => setDraft(null)}>
                  Cancel
                </ChunkyButton>
              </div>
            </div>
          )}

          {/* chat bubbles */}
          <div ref={scrollRef} className="max-h-[44vh] space-y-2.5 overflow-y-auto rounded-3xl border-2 border-line bg-surface p-3">
            {bubbles.map((b, i) => {
              if (b.role === 'user') {
                return (
                  <motion.div key={i} initial={{ opacity: 0, y: 8, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 26 }} className="flex items-end justify-end gap-1.5">
                    <button
                      type="button"
                      aria-label="Save sentence"
                      onClick={() => setDraft({ nl: b.nl, en: '', source: SOURCES[0], note: '' })}
                      className="rounded-full p-1 text-muted hover:text-brandPurple"
                    >
                      <Bookmark size={14} />
                    </button>
                    <div className="max-w-[82%] rounded-2xl rounded-br-md bg-brandSky px-3 py-2 text-[15px] font-bold text-white">{b.nl}</div>
                  </motion.div>
                );
              }
              return (
                <motion.div key={i} initial={{ opacity: 0, y: 8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 26 }} className="flex justify-start">
                  <div className="max-w-[92%] rounded-2xl rounded-bl-md border-2 border-line bg-surface2 px-3 py-2">
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-full bg-brandOrange px-1.5 py-0.5 text-[9px] font-black uppercase text-white">{persona.name.split(' ')[0]}</span>
                      <button type="button" aria-label="Read aloud" onClick={() => void speakDutch(b.nl, { rate: 0.9 })} className="rounded-full p-0.5 text-muted hover:text-brandSky">
                        <Volume2 size={14} />
                      </button>
                      {b.en && (
                        <button
                          type="button"
                          onClick={() => setOpenEn((o) => ({ ...o, [i]: !o[i] }))}
                          className={`rounded-md px-1.5 py-0.5 text-[10px] font-black ${openEn[i] ? 'bg-brandSky text-white' : 'bg-surface text-muted'}`}
                        >
                          EN
                        </button>
                      )}
                      <button
                        type="button"
                        aria-label="Save sentence"
                        onClick={() => setDraft({ nl: b.nl, en: b.en ?? '', source: SOURCES[0], note: '' })}
                        className="ml-auto rounded-full p-1 text-muted hover:text-brandPurple"
                      >
                        <Bookmark size={14} />
                      </button>
                    </div>
                    <p className="mt-1 text-[15px] font-bold leading-snug text-ink">{b.nl}</p>
                    {b.en && openEn[i] && <p className="mt-1 text-xs font-bold text-muted">{b.en}</p>}
                    {b.tipEn && (
                      <p className="mt-1.5 rounded-lg bg-amber-50 px-2 py-1 text-xs font-bold text-amber-900 dark:bg-amber-500/15 dark:text-amber-100">
                        {b.tipEn}
                      </p>
                    )}
                  </div>
                </motion.div>
              );
            })}
            {sending && (
              <div className="flex justify-start">
                <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border-2 border-line bg-surface2 px-3 py-2 text-sm font-bold text-muted">
                  <span>{persona.name} is typing</span>
                  <span className="inline-flex gap-0.5">
                    {[0, 1, 2].map((d) => (
                      <span key={d} className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted" style={{ animationDelay: `${d * 120}ms` }} />
                    ))}
                  </span>
                </div>
              </div>
            )}
          </div>

          {error && <p className="rounded-xl bg-rose-100 px-3 py-2 text-xs font-bold text-rose-800 dark:bg-rose-500/20 dark:text-rose-100">{error}</p>}
          {voice.error && <p className="rounded-xl bg-rose-100 px-3 py-2 text-xs font-bold text-rose-800 dark:bg-rose-500/20 dark:text-rose-100">{voice.error}</p>}

          <div className="rounded-3xl border-2 border-line bg-surface p-3">
            <div className="flex items-end gap-2">
              {voice.mode !== 'none' && (
                <button
                  type="button"
                  onClick={() => void onMic()}
                  disabled={voice.busy || sending}
                  className={`press3d relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 text-white disabled:opacity-50 ${
                    voice.recording ? 'border-brandRedDark bg-brandRed' : 'border-brandPurpleDark bg-brandPurple'
                  }`}
                  aria-label={voice.recording ? 'Stop recording' : 'Speak'}
                >
                  {voice.recording && <span className="pointer-events-none absolute inset-0 animate-ping rounded-2xl border-2 border-brandRed" />}
                  <Mic size={20} />
                </button>
              )}
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') void send();
                }}
                disabled={sending}
                placeholder="Type or speak your Dutch answer…"
                className="min-w-0 flex-1 rounded-2xl border-2 border-line bg-surface2 px-3 py-3 text-[15px] font-bold text-ink outline-none placeholder:text-muted focus:border-brandSky disabled:opacity-60"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
              />
              <button
                type="button"
                onClick={() => void send()}
                disabled={!input.trim() || sending}
                className="press3d flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-duolingoDark bg-duolingo text-white disabled:opacity-50"
                aria-label="Send"
              >
                <Send size={20} />
              </button>
            </div>
            <p className="mt-2 text-center text-[11px] font-bold text-muted">
              {voice.recording
                ? 'Recording… tap the mic again to stop.'
                : voice.mode === 'groq'
                  ? 'Tap the mic, say your sentence in Dutch, and tap again to stop.'
                  : voice.mode === 'browser'
                    ? 'Tap the mic and say your sentence in Dutch.'
                    : 'No microphone available. Type your answer below.'}
            </p>
          </div>
        </div>
      )}

      {/* ---------------- PHRASE LOG ---------------- */}
      {tab === 'log' && (
        <div className="mt-3 space-y-3">
          <div className="rounded-3xl border-2 border-line bg-surface p-4">
            <p className="flex items-center gap-1.5 text-sm font-black text-ink">
              <BookmarkPlus size={16} className="text-brandPurple" /> Save a new sentence
            </p>
            <p className="mt-0.5 text-[11px] font-bold text-muted">From series like Bluey, Brugklas or De Luizenmoeder, or from your own conversations.</p>
            <input
              value={newPhrase.nl}
              onChange={(e) => setNewPhrase({ ...newPhrase, nl: e.target.value })}
              placeholder="Dutch sentence, e.g. 'Dat is toch wel ff wennen, zeg maar.'"
              className="mt-2 w-full rounded-xl border-2 border-line bg-surface2 px-3 py-2 text-sm font-bold text-ink outline-none focus:border-brandPurple"
            />
            <input
              value={newPhrase.en}
              onChange={(e) => setNewPhrase({ ...newPhrase, en: e.target.value })}
              placeholder="English translation"
              className="mt-1.5 w-full rounded-xl border-2 border-line bg-surface2 px-3 py-2 text-sm font-bold text-ink outline-none focus:border-brandPurple"
            />
            <div className="mt-1.5 grid grid-cols-2 gap-1.5">
              <select
                value={newPhrase.source}
                onChange={(e) => setNewPhrase({ ...newPhrase, source: e.target.value })}
                className="rounded-xl border-2 border-line bg-surface2 px-2 py-2 text-sm font-bold text-ink outline-none"
                aria-label="Source"
              >
                {SOURCES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <input
                value={newPhrase.note}
                onChange={(e) => setNewPhrase({ ...newPhrase, note: e.target.value })}
                placeholder="Note, e.g. 'Bluey S2E4'"
                className="rounded-xl border-2 border-line bg-surface2 px-2 py-2 text-sm font-bold text-ink outline-none focus:border-brandPurple"
              />
            </div>
            <div className="mt-2">
              <ChunkyButton full size="md" color="purple" icon={<BookmarkPlus size={16} />} disabled={!newPhrase.nl.trim()} onClick={() => void addManualPhrase()}>
                Save sentence
              </ChunkyButton>
            </div>
          </div>

          {/* filters */}
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
            {['All', ...SOURCES].map((s) => {
              const count = s === 'All' ? phrases.length : sourceCounts.get(s) ?? 0;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => setFilterSource(s)}
                  className={`shrink-0 rounded-full border-2 px-2.5 py-1 text-[11px] font-extrabold ${filterSource === s ? 'border-brandPurple bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-purple-100' : 'border-line bg-surface text-muted'}`}
                >
                  {s} {count > 0 && <span className="opacity-70">({count})</span>}
                </button>
              );
            })}
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-3xl border-2 border-dashed border-line bg-surface px-4 py-8 text-center">
              <BookOpen size={30} className="mx-auto text-muted" />
              <p className="mt-2 text-sm font-black text-ink">No sentences saved yet</p>
              <p className="mt-1 text-xs font-bold text-muted">
                Hear a nice sentence in Bluey, Brugklas or De Luizenmoeder? Save it here and practise it later in the speaking session.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {filtered.map((p) => (
                <div key={p.id} className="rounded-2xl border-2 border-line bg-surface p-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[15px] font-black leading-snug text-ink">{p.nl}</p>
                    <div className="flex shrink-0 gap-1">
                      <button type="button" aria-label="Read aloud" onClick={() => void speakDutch(p.nl, { rate: 0.9 })} className="rounded-lg border-2 border-line bg-surface2 p-1.5 text-brandSky">
                        <Volume2 size={14} />
                      </button>
                      <button type="button" aria-label="Delete sentence" onClick={() => void deletePhrase(p.id)} className="rounded-lg border-2 border-line bg-surface2 p-1.5 text-brandRed">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  {p.en && p.en !== '—' && <p className="mt-0.5 text-xs font-bold text-muted">{p.en}</p>}
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-brandPurple/15 px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-brandPurple">{sourceLabel(p.source)}</span>
                    {p.note && <span className="text-[11px] font-bold text-muted">📝 {p.note}</span>}
                    <span className="ml-auto text-[10px] font-bold text-muted">{relativeDay(p.createdAt)}</span>
                  </div>
                </div>
              ))}
              <p className="text-center text-[11px] font-bold text-muted">{formatNumber(phrases.length)} sentences in your personal immersion log.</p>
            </div>
          )}
        </div>
      )}

      {toast && (
        <div className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4">
          <div role="status" className="animate-pop rounded-2xl border-2 border-line bg-ink px-4 py-2 text-sm font-extrabold text-page shadow-lg">{toast}</div>
        </div>
      )}
    </div>
  );
}
