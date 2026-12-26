// 7-day edge-tts audio pack: request builder + JSON pack importer into IndexedDB.
import { z } from 'zod';
import { db } from '../db/dexie';
import { getDay } from '../curriculum/curriculum90';
import { LEMMAS } from '../curriculum/seedLemmas';
import type { AudioRow } from '../types';
import { generateLesson } from './providers';

export const audioKey = {
  read: (day: number) => `d${day}:read`,
  listen: (day: number, i: number) => `d${day}:listen:${i}`,
  dictation: (day: number) => `d${day}:dict`,
  shadow: (day: number, i: number) => `d${day}:shadow:${i}`,
  conceptBase: (day: number, i: number) => `d${day}:concept:${i}:base`,
  conceptInv: (day: number, i: number) => `d${day}:concept:${i}:inv`,
  example: (day: number, i: number) => `d${day}:example:${i}`,
  word: (nl: string) => `word:${nl.toLowerCase()}`,
};

export interface AudioRequestItem {
  key: string;
  text: string;
  voice: 'A' | 'B';
}

export interface AudioRequest {
  version: 1;
  createdAt: string;
  startDay: number;
  days: number[];
  voices: { A: string; B: string };
  items: AudioRequestItem[];
}

/** Build the JSON request that pc-helper/sync.py turns into mp3 + VTT word timings. */
export async function buildAudioRequest(startDay: number, count = 7): Promise<AudioRequest> {
  const days: number[] = [];
  const items: AudioRequestItem[] = [];
  const seen = new Set<string>();
  const add = (key: string, text: string, voice: 'A' | 'B' = 'A') => {
    const clean = (text ?? '').trim();
    if (!clean || seen.has(key)) return;
    seen.add(key);
    items.push({ key, text: clean, voice });
  };

  for (let d = startDay; d < Math.min(90, startDay + count - 1) + 1; d++) {
    days.push(d);
    const { lesson } = await generateLesson(d);
    add(audioKey.read(d), lesson.reading.text);
    lesson.listening.script.forEach((line, i) => add(audioKey.listen(d, i), line.text, line.speaker === 'B' ? 'B' : 'A'));
    add(audioKey.dictation(d), lesson.listening.dictation.audioText);
    lesson.speaking.shadowing.slice(0, 5).forEach((s, i) => add(audioKey.shadow(d, i), s.text));
    lesson.concepts.forEach((c, i) => {
      const w = c.visualWidget;
      if (w.type === 'animated_swap_sentence') {
        const base = [...w.baseTokens].sort((a, b) => (a.slot ?? 0) - (b.slot ?? 0)).map((t) => t.text).join(' ');
        const byId = new Map(w.baseTokens.map((t) => [t.id, t.text]));
        const inv = w.invertedOrder.map((id) => byId.get(id) ?? '').join(' ');
        add(audioKey.conceptBase(d, i), base);
        add(audioKey.conceptInv(d, i), inv);
      } else if (w.type === 'token_sentence') {
        add(audioKey.example(d, i), w.tokens.map((t) => t.text).join(' '));
      } else if (w.type === 'formula_pills') {
        add(audioKey.example(d, i), w.example);
      } else if (w.type === 'mouth_shape') {
        add(audioKey.example(d, i), w.example);
      } else if (w.type === 'contrast_card' && w.rows[0]) {
        add(audioKey.example(d, i), w.rows[0].right);
      }
    });
    for (const lemma of LEMMAS.filter((l) => l.day === d)) {
      add(audioKey.word(lemma.nl), `${lemma.article ? lemma.article + ' ' : ''}${lemma.nl}`);
    }
  }

  return {
    version: 1,
    createdAt: new Date().toISOString(),
    startDay,
    days,
    voices: { A: 'nl-NL-ColetteNeural', B: 'nl-NL-MaartenNeural' },
    items,
  };
}

const packItemSchema = z.object({
  key: z.string().min(1),
  text: z.string().optional().default(''),
  voice: z.string().optional(),
  audioBase64: z.string().min(4),
  mime: z.string().optional(),
  words: z
    .array(z.object({ word: z.string(), start: z.coerce.number(), end: z.coerce.number() }))
    .optional()
    .default([]),
  vtt: z.string().optional(),
});

const packSchema = z.object({
  version: z.coerce.number().optional(),
  items: z.array(packItemSchema).min(1),
});

export type AudioPack = z.infer<typeof packSchema>;

function base64ToBlob(base64: string, mime: string): Blob {
  const clean = base64.replace(/^data:[^;]+;base64,/, '').replace(/\s+/g, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime || 'audio/mpeg' });
}

/** Import an edge-tts pack JSON (audio base64 + word timings) into IndexedDB. */
export async function importAudioPackJson(raw: string): Promise<{ imported: number; skipped: number }> {
  const parsed = packSchema.parse(JSON.parse(raw));
  const rows: AudioRow[] = [];
  let skipped = 0;
  const now = Date.now();
  for (const item of parsed.items) {
    try {
      const mime = item.mime || 'audio/mpeg';
      const blob = base64ToBlob(item.audioBase64, mime);
      if (blob.size < 100) {
        skipped++;
        continue;
      }
      rows.push({
        key: item.key,
        text: item.text ?? '',
        blob,
        mime,
        voice: item.voice,
        words: item.words ?? [],
        vtt: item.vtt,
        createdAt: now,
      });
    } catch {
      skipped++;
    }
  }
  if (rows.length) await db.audioBlobs.bulkPut(rows);
  return { imported: rows.length, skipped };
}

export async function audioPackStats(): Promise<{ count: number; bytes: number; newest: number | null }> {
  const rows = await db.audioBlobs.toArray();
  const bytes = rows.reduce((sum, r) => sum + (r.blob?.size ?? 0), 0);
  return { count: rows.length, bytes, newest: rows.length ? Math.max(...rows.map((r) => r.createdAt)) : null };
}

export async function clearAudioPack(): Promise<void> {
  await db.audioBlobs.clear();
}
