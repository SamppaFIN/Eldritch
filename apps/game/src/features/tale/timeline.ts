/**
 * The Journal's memory (Infinite 2026-12-11, from the *Muisti* demo: *"tuo muisti versio olisi
 * kiva ehkä journalissa näyttää aikajanan tapahtumista"*). Time is depth: the newest card is
 * near, the walks before it lie further down the tunnel. This file is the tunnel's index —
 * the days to jump to, and a question asked in your own words ("what did I meet on Tuesday?",
 * "the Envoy", "failed") turned into the card it means.
 */
import { taleCard } from '@es3/core';
import { localDay } from './taleStore.js';
import { kindWord, resultWord, type JournalEntry } from './journal.js';

/** One stop in the tunnel: a journal entry, newest first. */
export interface Moment {
  entry: JournalEntry;
  title: string;
  kind: string;
  result: string;
  day: string;
}

/** The newest this many lie in the tunnel; the Journal's list keeps the rest. */
export const TUNNEL_MAX = 120;

export function momentsOf(journal: readonly JournalEntry[]): Moment[] {
  return [...journal].reverse().slice(0, TUNNEL_MAX).map((entry) => ({
    entry,
    title: taleCard(entry.cardId)?.title ?? entry.cardId,
    kind: kindWord(entry.cardId),
    result: resultWord(entry),
    day: localDay(entry.time),
  }));
}

/** "Today", "Yesterday", "Tue 8 Dec". */
export function dayLabel(day: string, now: number): string {
  if (day === localDay(now)) return 'Today';
  if (day === localDay(now - 86_400_000)) return 'Yesterday';
  return new Date(`${day}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
}

/** Where each day begins in the tunnel, for the timeline's stops. */
export function dayStops(moments: readonly Moment[], now: number): { index: number; label: string }[] {
  const stops: { index: number; label: string }[] = [];
  moments.forEach((m, i) => {
    if (i === 0 || moments[i - 1]!.day !== m.day) stops.push({ index: i, label: dayLabel(m.day, now) });
  });
  return stops;
}

const WEEKDAYS: readonly (readonly string[])[] = [
  ['sunday', 'sun', 'sunnuntai', 'su'], ['monday', 'mon', 'maanantai', 'ma'], ['tuesday', 'tue', 'tiistai', 'ti'],
  ['wednesday', 'wed', 'keskiviikko', 'ke'], ['thursday', 'thu', 'torstai', 'to'], ['friday', 'fri', 'perjantai', 'pe'],
  ['saturday', 'sat', 'lauantai', 'la'],
];

/** Words a result answers to, in English and Finnish. */
const RESULT_WORDS: Readonly<Record<string, readonly string[]>> = {
  Passed: ['pass', 'passed', 'won', 'onnistu', 'voit'],
  Failed: ['fail', 'failed', 'miss', 'lost', 'epäonnistu', 'hävi'],
  Beaten: ['beat', 'beaten', 'kill', 'kaatu', 'voit'],
  'Still standing': ['standing', 'lost', 'hävi'],
  'Got away': ['fled', 'away', 'escape', 'pakeni', 'pako'],
  Found: ['found', 'find', 'löy'],
  Rested: ['rest', 'shrine', 'lepo'],
};

const KIND_WORDS: Readonly<Record<string, readonly string[]>> = {
  Monster: ['monster', 'fight', 'hirviö', 'taistel'],
  Horror: ['horror', 'fear', 'kauhu'],
  Scene: ['scene', 'kohtaus'],
  Find: ['find', 'item', 'löytö'],
  Window: ['window', 'gate', 'ikkuna', 'portti'],
  Landmark: ['landmark', 'maamerkki'],
  Place: ['place', 'paikka'],
};

const STOP = new Set(['what', 'did', 'i', 'the', 'a', 'on', 'in', 'at', 'when', 'was', 'mitä', 'missä', 'milloin', 'oli', 'kohtasin', 'meet', 'met']);

/**
 * The card a question means, or -1. Each word scores where it fits: the card's title, its
 * kind, how it went, its day ("tuesday", "yesterday", "tiistaina") or its chapter. The
 * newest wins a tie, as memory does.
 */
export function recall(moments: readonly Moment[], question: string, now: number): number {
  const words = question.toLowerCase().replace(/[^a-zåäö0-9\s]/g, ' ').split(/\s+/).filter((w) => w && !STOP.has(w));
  if (!words.length) return -1;
  const fits = (w: string, keys: readonly string[]) => keys.some((k) => (k.length <= 2 ? w === k : w.startsWith(k) || (w.length >= 4 && k.startsWith(w))));
  let best = -1;
  let top = 0;
  moments.forEach((m, i) => {
    const title = m.title.toLowerCase().split(/[^a-zåäö0-9]+/).filter((t) => t.length > 2 && !STOP.has(t));
    const weekday = WEEKDAYS[new Date(`${m.day}T12:00:00`).getDay()]!;
    const day = m.day === localDay(now) ? ['today', 'tänään', 'tonight', 'illalla'] : m.day === localDay(now - 86_400_000) ? ['yesterday', 'eilen'] : [];
    let score = 0;
    for (const w of words) {
      if (title.some((t) => t.startsWith(w) || (w.length >= 4 && w.startsWith(t)))) score += 2;
      if (fits(w, KIND_WORDS[m.kind] ?? [])) score += 1;
      if (fits(w, RESULT_WORDS[m.result] ?? [])) score += 1;
      if (fits(w, weekday) || fits(w, day)) score += 1;
      if (m.entry.chapter && w === String(m.entry.chapter)) score += 1;
    }
    if (score > top) {
      top = score;
      best = i;
    }
  });
  return best;
}
