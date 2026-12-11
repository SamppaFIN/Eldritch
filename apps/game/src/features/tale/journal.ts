/**
 * The walk's journal (Infinite 2026-12-11: *"lisätään historiaan myös tapa millä näkee menneet
 * kohtaamiset ja niiden tulokset … kartalle jää merkki kohtaamisesta"*). Every card dealt is
 * noted where and when it came; when it settles, its outcome is noted beside it. The
 * Journal view lists them, and the map keeps a marker with the card's picture at each.
 */
import type { LatLng, TaleState } from '@es3/core';
import { taleCard } from '@es3/core';
import { artFor } from './cardArt.js';
import { localDay } from './taleStore.js';
import type { JournalMark } from './useJournalMarks.js';

export type JournalResult = 'pass' | 'fail' | 'beaten' | 'escaped' | 'standing';

export interface JournalEntry {
  /** `${tale id}:${card number}`: one entry a card, a press deeper updates it. */
  key: string;
  cardId: string;
  at: LatLng | null;
  /** When the card came (game clock, ms since epoch). */
  time: number;
  /** The tale's chapter, for the list's grouping. */
  chapter?: number;
  result?: JournalResult;
  /** The outcome's first sentence. */
  line?: string;
  /** The card kept, if any. */
  gained?: string;
}

/** Enough for a season of evening walks; the oldest go first. */
export const JOURNAL_MAX = 300;

/** Note a card just dealt. */
export function noteDraw(journal: readonly JournalEntry[], tale: TaleState | null, at: LatLng | null, time: number): JournalEntry[] {
  const cur = tale?.current;
  if (!tale || !cur) return [...journal];
  const key = `${tale.id}:${tale.encounters}`;
  if (journal.some((e) => e.key === key)) return [...journal];
  const entry: JournalEntry = { key, cardId: cur.cardId, at, time, ...(tale.chapter ? { chapter: tale.chapter } : {}) };
  return [...journal, entry].slice(-JOURNAL_MAX);
}

const firstSentence = (s: string): string => (s.match(/^.*?[.!?…](\s|$)/)?.[0] ?? s).trim();

/** How a settled card came out, in the journal's words. */
export function resultOf(tale: TaleState): JournalResult | null {
  const p = tale.current;
  if (!p || p.phase !== 'result') return null;
  if (p.fight) return p.pass ? 'beaten' : p.message?.startsWith('You get away') ? 'escaped' : 'standing';
  return p.pass ? 'pass' : 'fail';
}

/** Note the outcome of the card on the table, if it has settled. */
export function noteResult(journal: readonly JournalEntry[], tale: TaleState | null): readonly JournalEntry[] {
  const p = tale?.current;
  const result = tale ? resultOf(tale) : null;
  if (!tale || !p || !result) return journal;
  const key = `${tale.id}:${tale.encounters}`;
  const i = journal.findIndex((e) => e.key === key);
  if (i < 0) return journal;
  const gained = tale.offer?.gained ?? p.gained;
  const line = p.message ? firstSentence(p.message) : '';
  const old = journal[i]!;
  if (old.result === result && old.line === line && old.gained === gained) return journal;
  const next = [...journal];
  next[i] = { ...old, result, ...(line ? { line } : {}), ...(gained ? { gained } : {}) };
  return next;
}


export const RESULT_WORD: Readonly<Record<JournalResult, string>> = { pass: 'Passed', fail: 'Failed', beaten: 'Beaten', escaped: 'Got away', standing: 'Still standing' };
const TONE: Readonly<Record<JournalResult, JournalMark['tone']>> = { pass: 'good', beaten: 'good', fail: 'bad', standing: 'bad', escaped: 'away' };

/** The journal as map markers: those with a place, with their picture and how they went. */
export function marksOf(journal: readonly JournalEntry[], now: number): JournalMark[] {
  const today = localDay(now);
  return journal.flatMap((e) => {
    if (!e.at) return [];
    const card = taleCard(e.cardId);
    const d = new Date(e.time);
    const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    const day = localDay(e.time) === today ? 'Today' : d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    return [{
      key: e.key, at: e.at, art: artFor(e.cardId, card?.kind ?? 'scene'), title: card?.title ?? e.cardId,
      result: e.result ? RESULT_WORD[e.result] : 'Unresolved', tone: e.result ? TONE[e.result] : 'open', when: `${day} ${time}`,
    }];
  });
}
