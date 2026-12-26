# OranjeSprint — Personal Dutch B1+ PWA Architecture & 90-Day Curriculum
**Profile:** Single-User Personal App | **Target:** Standard Dutch (`nl-NL`) A0 → B1+ in 90 Days (1 hr/day)  
**Learner Advantage:** Native Egyptian Arabic (`ar-EG`) + C1 English (`en`)  
**Platform:** React + Vite + Tailwind CSS (Installable Offline-First Phone PWA)  
**Design Language:** Tactile Duolingo-Style Gamified UI | **Budget:** **0 EGP** (Zero payment methods / 100% Free-Tier & Local)

---

## 1. Psychological & Cognitive Optimization Engine

Every screen, animation, and prompt is engineered around proven second-language acquisition and behavioral psychology:

### 1.1 Behavioral Psychology (Consistency Over 90 Days)
* **Anti-Burnout "No-Zero-Day" Rescue:** On exhausted/busy days, a 1-tap **"5-Minute Streak Rescue"** runs 10 FSRS cards + 1 mini-dialogue so the 90-day chain never breaks.
* **Smart "Mistake Queue" (No Paywall Heart Lockouts):** Instead of locking you out after 5 mistakes, wrong answers drop your combo multiplier and silently push a variation of that card to the end of the lesson—you *must* fix mistakes to finish, without interrupting your study hour.
* **Variable Dopamine & Pitch-Scaled Feedback:** Correct streaks (`2x, 3x, 5x, 10x`) scale Web Audio API chime playback upward by semitones, trigger progressive vibration on Android, and fire `canvas-confetti` + floating `+XP` pops.
* **Peak-End Rule & Progress Transparency:** Every 60-minute session ends with a Boss Victory screen + live metric: *"You now recognize X% of everyday spoken Dutch."*

### 1.2 Cognitive Load & Memory Science
* **Strict 1-Concept-Per-Screen Rule:** One focal concept per card—zero scrolling walls of notes.
* **Audio-First Recall ("Desirable Difficulty"):** Flashcards and listening drills play Dutch audio **0.6 seconds before** text fades in, training your ear instead of letting you lean on reading.
* **Progressive Scaffolding & Fading:**
  1. *First exposure:* Full color highlights (`[de]` Blue, `[het]` Orange, `[V2]` Emerald) + curved SVG arcs + Arabic/English hint.
  2. *Mid-lesson:* Color highlights stay; hints hide unless tapped.
  3. *Daily Boss:* Raw uncolored Dutch—forcing real-world parsing.
* **Dual-Coding Mnemonics:** High-friction words (`de/het` exceptions, false friends) attach both a **color/icon badge** and an **Egyptian Arabic / English memory hook**.

### 1.3 Lowering the Speaking Affective Filter
* **Whisper-to-Boss Ramp:** Before unscripted AI speaking, every session begins with 5 low-pressure **Echo Shadowing** reps to warm up your jaw and tongue for Dutch vowels (`ui`, `eu`, `uu`).

---

## 2. Duolingo-Style Visual Design System & Tactile PWA Feel

Built with **Tailwind CSS** + **Motion (`motion/react`)** to look, sound, and feel like a native mobile Duolingo experience inside a full-screen installed PWA (`display: "standalone"`):

### 2.1 Color Palette & Typography
* **Font:** `Nunito` (`700`, `800`, `900` weights for chunky rounded headers & buttons; `600` for crisp Dutch sentences), cached locally via `vite-plugin-pwa`.
* **Light & Dark Slate Modes:**
  * **Mastery Green:** `#58CC02` (3D lip: `#46A302`)
  * **Dutch Streak Oranje:** `#FF9600` (3D lip: `#CC7800`)
  * **Sky Blue (`de`-woorden & Info):** `#1CB0F6` (3D lip: `#1899D6`)
  * **Warm Amber (`het`-woorden):** `#FF9600` (3D lip: `#E07B00`)
  * **Royal Purple (Separable Verbs / B1 Nuance):** `#CE82FF` (3D lip: `#A55EEA`)
  * **Error Coral Red:** `#FF4B4B` (3D lip: `#EA2B2B`)
  * **Surfaces:** `#FFFFFF` / `#F7F7F7` (Light) | `#131F24` / `#202F36` (Dark)

### 2.2 Signature Tactile 3D Components
* **`<ChunkyButton />` & `<WordTile3D />`:** Pure Tailwind 3D press physics (`rounded-2xl border-2 border-b-[5px] active:border-b-0 active:translate-y-[4px] transition-all duration-75`) paired with preloaded `<5ms` Web Audio `tap.wav` + `navigator.vibrate(12)` (on supported Android devices).
* **Winding S-Curve Skill Path (Home View):**
  * Sticky **Phase Header Banner** pinned at top (*"FASE 2 • A2: VERLEDEN TIJD & BIJZINNEN"*).
  * Circular 3D lesson nodes snaking down a mobile-width S-curve (`Day 1` → `Day 90`), glowing progress ring on today's node, a bouncing **"START"** tooltip pill, and **Gold Treasure Chests** on Milestone Boss days (15, 35, 65, 90).
* **Lesson Runner Chrome:**
  * **Top Bar:** `[✕]` + **Liquid Green Progress Bar** (spring width + white top highlight gloss) + **Combo Flame (`🔥 x4`)**.
  * **Slide-Up Feedback Drawer (`motion/react`):** Springs up from the bottom edge:
    * *Correct:* Soft Green (`#D7FFB8`) + bold *"Lekker bezig!"* + full-width Green 3D **`DOORGAAN`** button.
    * *Incorrect:* Soft Pink (`#FFDFE0`) + calm *"Bijna! Let op V2:"* + highlighted correction + full-width Red 3D **`BEGREPEN`** button.

---

## 3. Anti-Wall-of-Text Guardrails (Visual-First AST)

The app **physically blocks walls of text** via Zod schema validation and dedicated visual React components:

### 3.1 Hard Formatting Rules (Zod Enforced)
1. **Max Prose Cap:** Any explanation string (`ruleMicroText`, `tipText`) is strictly capped at **`<= 180 characters` (max 2 short sentences)**. Over-length LLM outputs are rejected/trimmed automatically.
2. **Mandatory Visual Widget:** Every concept screen pairs text with at least one visual block:
   * **`[Formula Pill]`** (`[Tijd] + [Werkwoord #2] + [Onderwerp] + [Rest]`)
   * **`[Animated Token Sentence]`** with DOM `getBoundingClientRect()` measured `<svg>` Bézier arcs
   * **`[2-Column Contrast Card]`** (`❌ Fout` vs `✅ Goed` or `Want (SVO)` vs `Omdat (Verb-End)`)
   * **`[Mouth & Tongue SVG]`** for vowel lip-rounding (`ui`, `eu`, `uu` vs `oe`)
3. **App-Wide Visual Highlight Legend:**
   * **Blue `[de]`** | **Orange `[het]`** | **Emerald `Underline` = V2 Verb** | **Purple `Arc` = Split Prefix / Verb Cluster** | **Rose `[Bracket]` = Subordinate Clause** | **Teal `Pill` = `er` / Modal Particles (`wel, toch, even`)**.

### 3.2 Sample Visual Card AST (Zero Prose Wall)
```json
{
  "screenType": "visual_concept_card",
  "badge": "WOORDVOLGORDE",
  "headline": "De V2-Magneet",
  "ruleMicroText": "Het vervoegde werkwoord staat ALTIJD op plek #2. Schuift tijd naar #1? Dan springt het onderwerp naar #3.",
  "ruleEnHint": "Verb stays locked in slot #2—subject swaps behind it.",
  "visualWidget": {
    "type": "animated_swap_sentence",
    "baseTokens": [
      { "id": "1", "text": "Ik", "slot": 1, "role": "subject" },
      { "id": "2", "text": "drink", "slot": 2, "role": "verb_v2", "color": "emerald", "locked": true },
      { "id": "3", "text": "vandaag", "slot": 3, "role": "time", "color": "sky" },
      { "id": "4", "text": "koffie.", "slot": 4, "role": "object" }
    ],
    "invertedOrder": ["3", "2", "1", "4"],
    "audioBaseKey": "d10_v2_a",
    "audioInvertedKey": "d10_v2_b"
  }
}
```

---

## 4. Zero-Cost Tech Stack (`0 EGP`, Phone-Installable PWA)

### Frontend PWA (React + Vite + Tailwind)
* **Core:** **React 19 + TypeScript + Vite** + **Tailwind CSS**.
* **PWA & Offline Caching:** **`vite-plugin-pwa`** (Workbox service worker caches UI shell, `Nunito` fonts, CC0 `.wav` SFX, and pre-fetched audio clips).
  * *Phone Installation:* Deploy static `dist/` for **0 EGP** on **Cloudflare Pages / Vercel / GitHub Pages** (`https://` required for PWA install + phone mic access) → **"Add to Home Screen"** on Android Chrome or iOS Safari.
* **Local Database & SRS:** **`Dexie.js` (IndexedDB)** for offline lesson cache, audio blobs, error log, and **`ts-fsrs`** for FSRS v4.5 spaced repetition.
* **Animations & UI:** `motion` (`motion/react`), `lucide-react`, `canvas-confetti`, inline `<svg>` grammar arcs & mouth diagrams.
* **Audio & Recording:** **Web Audio API** (preloaded zero-latency SFX buffer pool) + **Web `MediaRecorder` API** (16kHz audio capture).

### 0 EGP AI, TTS & STT Providers (No Payment Method Needed)
| Function | Primary (Free Tier, No Card) | Offline / Local Fallback (`0 EGP`) |
| :--- | :--- | :--- |
| **Lesson AST & Writing Diffs** | **Google AI Studio** (`Gemini` Free Tier — JSON schema mode) | **Groq Free Tier** (`qwen3.8-27b` / `gpt-oss-120b`) or PC `Ollama` |
| **Speaking Roleplay Chat** | **Groq Free Tier** (instant response turns) | Google AI Studio Free Tier |
| **Dutch STT (`nl-NL`)** | **Groq Free Tier `whisper-large-v3-turbo`** (`language="nl"`, up to 2 hrs/day free) | Browser `SpeechRecognition` (`nl-NL` on Chrome/Android) |
| **Standard Dutch TTS (`nl-NL`)** | **PC Pre-Sync Audio Pack via `edge-tts`** (`nl-NL-ColetteNeural`, `nl-NL-MaartenNeural` + `.vtt` word timings cached into phone IndexedDB) | Browser `window.speechSynthesis` (`nl-NL` OS voice) for dynamic/un-cached turns |

> **How Phone PWA + Free `edge-tts` Work Together Cleanly:**  
> Since browsers cannot run `edge-tts` natively inside a static phone page, a tiny 120-line Python script (`pc-helper/sync.py`) on your laptop generates a 7-day pack of `.mp3` + `.vtt` word-timestamp files using `edge-tts` (`nl-NL`), which you import/sync to your phone PWA over home Wi-Fi (or Tailscale HTTPS / static bundle) into **IndexedDB**. That gives you studio-quality neural Dutch + karaoke sync **completely offline on your phone**, while dynamic AI replies use browser `nl-NL` speech or on-demand Tailscale HTTPS!

---

## 5. Dedicated Lesson Architectures for Each of the 4 Skills

### 5.1 Reading Lessons (Comprehension, Scanning & Syntax Parsing)
1. **Scaffolded Mini-Story / Real-World Artifact:** Simulated Dutch WhatsApp chats, NS train delay alerts, Marktplaats listings, or NOS Makkelijke Taal articles using **85% known IndexedDB words + 15% new targets**.
2. **Tap-to-Peek Popovers:** Translations stay hidden until tapped (`[de/het] + lemma + Arabic/English clue + word audio`).
3. **Active Reading Checks:** *Evidence Highlight* (tap the exact Dutch sentence proving the answer) + *Connector Cloze* (drag `omdat`, `maar`, `hoewel` into paragraph gaps).

### 5.2 Writing Lessons (Active Recall, Syntax Surgery & Polish)
1. **Stage A — Syntax Surgery:** Tap/move 3D word tiles to repair broken Dutch word order (*"Ik heb gisteren gekocht een boek"* → move `gekocht` to end).
2. **Stage B — Micro-Translation Sprint:** Translate short EN/AR-anchored prompts into Dutch (quick-tap `ë`, `ï`, `'t`, `ij` bar above mobile keyboard).
3. **Stage C — Guided Free-Write + Inline Diff:** Write 2–5 sentences. Gemini/Groq returns inline diff pills (`red strikethrough` vs `green fix`) + error tags (`v2_order`, `de_het`, `dt_spelling`) that auto-queue tomorrow's FSRS drills.

### 5.3 Listening Lessons (Ear Calibration & Fast-Speech Decoding)
1. **Stage A — Phoneme Sniper (Days 1–30):** Minimal-pair ear drills (`muur/moer`, `huis/muis`, `uur/oor`, `rijst/reist`) with animated Mouth-Shape SVGs.
2. **Stage B — Blind-First Dialogue:** Hear a 2-speaker `edge-tts` dialogue **with zero text** at `1.0x`, answer 1 gist question, then unlock **Karaoke Sync Mode** (`0.85x` / `1.0x`).
3. **Stage C — Contraction & Dictation Decoder:** Hear casual spoken Dutch (*"'k heb 't effe gedaan"*, *"Wat dacht je d'rvan?"*) and type what you hear; fuzzy matcher forgives punctuation while catching real grammar/vowel misses.

### 5.4 Speaking Lessons (Muscle Memory, Fluency & AI Roleplay)
1. **Stage A — Echo Shadowing:** Listen → record (`MediaRecorder`) mimicking exact rhythm → Groq Whisper checks match and highlights tripped vowels/words.
2. **Stage B — 3-Second Auto-Recall Prompt:** Visual scenario cue + 3-second countdown forces instant spoken Dutch without reading.
3. **Stage C — Boss Dialogue Arena:** 6–10 turn voice conversation with an AI persona (barista, landlord, *huisarts*, coworker). Complete the **3-Mission Checklist** at the top (`☑ Use 'zou'`, `☑ Use inversion`, `☐ Ask follow-up`) to defeat the day's boss.

---

## 6. Hyper-Optimized 90-Day Curriculum & Vocabulary Math

### 6.1 Vocabulary Targets & FSRS Pacing Guardrail
* **Total Target:** **~2,300–2,500 active core lemmas** drilled in FSRS (**~3,000–3,200 total recognized words** including Dutch compounds & your daily 1-hour show immersion).
* **Daily New-Word Cap:** Days 1–5 allow **40–50 cognates/day** (near-zero memory friction via C1 English); Days 6–90 cap new non-cognate FSRS introductions at **20–25 words/day** so daily FSRS reviews stay cleanly inside **10 minutes (~60–80 reviews/day)**.

### 6.2 Your Linguistic Shortcut Matrix
* **Arabic (`ar-EG`) Bridges:** `g`/`ch` = **غ / خ**; crisp vowel glottal stops (`همزة`); tapped `r` = **ر**.
* **C1 English Cognate Rules:** `th→d` (*think/denken*), `d→t` (*bread/brood*), `y/i→ij` (*time/tijd*), `oa/ea→oo/ee` (*boat/boot, sea/zee*)—unlocking ~350–400 words in Week 1.
* **Targeted Danger Traps:** `ui`/`eu`/`uu`/`oe` lip-rounding, strict V2 inversion, verb-final `omdat/dat/als`, `de/het` + `-e` adjective inflection, and English false friends (*slim, winkel, bellen, eventueel*).

### 6.3 4-Phase Roadmap (A0 → B1+)
* **Phase 1 — Phonetic Lock & Core Engine (Days 1–15 | A0 → A1 | ~450–500 words):**
  * Days 1–3: Sound Code (`ui, eu, uu/oe, ij/ei, g/ch`) + Cognate Explosion + `zijn`/`hebben`.
  * Days 4–6: Pronouns (`jij/je, wij/we`) + Present Tense (`-t` rules) + SVO & Questions.
  * Days 7–9: `de` vs `het` Rules (`-je` = `het`, plurals = `de`) + Numbers, Time, Money.
  * Days 10–12: **V2 Inversion Law** (Time-Manner-Place) + `niet` vs `geen`.
  * Days 13–15: Modals (*kunnen, moeten, willen, mogen, zullen*) + Verb-Final Infinitive. **Day 15 Chest Boss.**
* **Phase 2 — Past Narratives & Real Syntax (Days 16–35 | A1 → A2 | ~1,000 cumulative words):**
  * Days 16–19: **Separable Verbs** (*opbellen, thuiskomen, afspreken*) + split-arc visuals.
  * Days 20–24: **Het Perfectum** (`hebben` vs `zijn` + `'t ex-kofschip` + top 40 irregulars).
  * Days 25–28: **Het Imperfectum** (*was, had, ging, kon, moest, zou*) & storytelling.
  * Days 29–32: **Subordinate Clauses (`bijzin`)** (`want` SVO vs `omdat/dat/als/terwijl` verb-kick).
  * Days 33–35: Adjectives (`-e` vs bare with `een + het`) + Comparatives. **Day 35 Chest Boss.**
* **Phase 3 — The B1 Structural Leap (Days 36–65 | A2 → B1 | ~1,750–1,800 cumulative words):**
  * Days 36–41: **The `er` Matrix** (Existential, Locative, Quantitative, Prepositional *erover/eraan*).
  * Days 42–46: **Relative Clauses** (*die / dat / wat / waar+prep*).
  * Days 47–51: **Passive Voice** (*worden* process vs *zijn* state).
  * Days 52–56: **`te` + Infinitive & `om ... te`** + Continuous posture verbs (*zitten/staan/liggen te*).
  * Days 57–61: **`zou/zouden` Politeness & Hypotheticals** + Reflexives (*zich voelen, zich vergissen*).
  * Days 62–65: Housing, Work, Healthcare & Dutch Directness. **Day 65 Chest Boss (A2→B1 Mock).**
* **Phase 4 — B1+ Speed, Particles & Fluency (Days 66–90 | B1 → B1+ | ~2,300–2,500 active / ~3,000+ recognized):**
  * Days 66–71: **Modal Particles** (*wel, toch, eens, maar, even, hoor, eigenlijk, gewoon*).
  * Days 72–76: **Double Infinitives & Verb Clusters** (*"Ik had het moeten zeggen"*).
  * Days 77–81: **Fast-Speech Contractions** (*'t, d'r, 's, effe, zeg maar*) + Show Shadowing Sync.
  * Days 82–86: **Argumentation & Register** (*desondanks, bovendien, tenzij*, formal `u` vs `je`, opinion essays).
  * Days 87–90: **NT2 Staatsexamen I (B1+) Gauntlet** (Day 87 Reading, Day 88 Listening, Day 89 Writing, Day 90 Unscripted 20-Min Oral Debate).

---

## 7. Daily 60-Minute Session Loop

| Time | Stage | PWA Interactive Flow |
| :--- | :--- | :--- |
| **00–10m** | **1. FSRS Blitz** | Audio-first flashcards + 45s `de`/`het` swipe rush + Phoneme Sniper (`ts-fsrs`). |
| **10–20m** | **2. Visual Spotlight** | 3–5 atomic AST cards (`<= 180 chars` prose) + interactive V2 swap sandbox. |
| **20–35m** | **3. Input (Read + Listen)** | Blind listen (`1.0x`) → Karaoke sync story (`85%` known words) → 3 evidence-tap questions. |
| **35–45m** | **4. Writing Lab** | 3D tile Syntax Surgery → Micro-translation → Free-write with inline green/red diff pills. |
| **45–60m** | **5. Speaking Boss** | 5 Echo Shadowing reps → 3s Recall Triggers → 3-Mission Voice Boss + `canvas-confetti` win! |

---

## 8. High-Level Architecture & Repo Structure

```text
+-------------------------------------------------------------------+
|             PHONE / LAPTOP PWA (React + Vite + Tailwind)          |
|  Duolingo S-Path, 3D Tailwind Buttons, Liquid Bar, Slide Drawers  |
|  +-----------------+ +------------------+ +--------------------+  |
|  | AST Visual Card | | 4-Skill Runners  | | WebAudioFeedback   |  |
|  | (<=180ch Zod,   | | (Read / Write /  | | (Preloaded CC0 SFX |  |
|  |  DOM+SVG Arcs)  | |  Listen / Speak) | | + Pitch + Vibrate) |  |
|  +--------+--------+ +--------+---------+ +---------+----------+  |
|           |                   |                     |             |
|  +--------v-------------------v---------------------v----------+  |
|  |  Dexie.js (IndexedDB: 90-Day Map, ts-fsrs, Audio Blobs)     |  |
|  |  + Workbox Service Worker (Offline App Shell + Assets)      |  |
|  +--------+-----------------------------------------+----------+  |
+-----------|-----------------------------------------|-------------+
            | Direct HTTPS (0 EGP No-Card APIs)       | PC Batch Sync (Wi-Fi)
            v                                         v
+-----------------------+                 +-------------------------+
| Google AI Studio Free |                 | pc-helper/sync.py (0EGP)|
| + Groq Free Tier      |                 | - edge-tts (nl-NL + VTT)|
|   (AST + Whisper STT) |                 | - Exports 7-Day Audio   |
+-----------------------+                 +-------------------------+
```

```text
oranjesprint/
├── index.html                      # PWA Manifest meta, Nunito font, Mobile Viewport lock
├── vite.config.ts                  # Vite + Tailwind + vite-plugin-pwa (Offline Workbox)
├── public/
│   ├── sfx/                        # CC0 Low-Latency UI Sound Effects (.wav)
│   └── icons/                      # PWA Home Screen App Icons (192x192, 512x512)
├── src/
│   ├── pages/
│   │   ├── HomePath.tsx            # Winding Duolingo S-Path + Phase Banners + Chests
│   │   ├── DailySession.tsx        # 5-Stage Runner (Liquid Progress + Slide Feedback)
│   │   ├── Arcade.tsx              # De/Het Rush, Verb Magnet, Phoneme Sniper
│   │   ├── SpeakSandbox.tsx        # Free AI Voice Chat + Show Phrase Log
│   │   └── Insights.tsx            # Known Word Count, CEFR Radar, Error Log, Settings
│   ├── curriculum/
│   │   └── curriculum90.ts         # Deterministic 90-Day Skill Graph + Cognate Seed
│   ├── ai/
│   │   ├── validator.ts            # Zod Anti-Wall-of-Text Enforcer (maxChars <= 180)
│   │   ├── providers.ts            # Gemini Free -> Groq Free Client (Keys in localStorage)
│   │   ├── prompts.ts              # Egyptian Arabic + C1 English Tuned Generators
│   │   └── speech.ts               # MediaRecorder + Groq Whisper + IndexedDB Audio / WebSpeech
│   ├── components/
│   │   ├── ui/                     # ChunkyButton3D, LiquidProgressBar, FeedbackDrawer
│   │   ├── ast/                    # VisualConceptCard, SvgArcOverlay, KaraokeReader
│   │   └── games/                  # SyntaxSurgery, DeHetRush, PhonemeSniper, DiffWriter
│   ├── db/
│   │   ├── dexie.ts                # IndexedDB Schema (Days, Lemmas, FSRS, AudioBlobs, Bugs)
│   │   └── seed.ts                 # Initial Top 400 Cognates & 90-Day Blueprint
│   └── engines/
│       ├── fsrsEngine.ts           # ts-fsrs Wrapper + Mistake Re-Queue Loop + 25/Day Cap
│       └── feedback.ts             # Web Audio API Pitch-Scaled SFX + Vibrate + Confetti
└── pc-helper/
    └── sync.py                     # 0-EGP edge-tts (nl-NL) + VTT 7-Day Audio Pack Generator
```