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
  /** The way taken and the test's difficulty: what a try-again rolls (`retry.ts`). */
  way?: number;
  diff?: number;
  /** Tried again from the map or the Journal: how that went. Once a card. */
  retried?: 'pass' | 'fail' | 'replay';
  /** A two-beat card: how each roll went and the second beat's way (BRDC-JOURNAL-004). */
  then?: { first: boolean; second: boolean; way: number; beat?: number };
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
  // A find or a place settles as it is dealt: note how, or it stays "Unresolved" (play-test v0.25.0).
  return [...noteResult([...journal, entry], tale)].slice(-JOURNAL_MAX);
}

const firstSentence = (s: string): string => (s.match(/^.*?[.!?…](\s|$)/)?.[0] ?? s).trim();

/** How a settled card came out, in the journal's words. */
export function resultOf(tale: TaleState): JournalResult | null {
  const p = tale.current;
  if (!p || p.phase !== 'result') return null;
  if (p.fight) return p.pass ? 'beaten' : p.message?.startsWith('You get away') ? 'escaped' : 'standing';
  // A monster's last round settles without its fight on the table: still a monster's word.
  if (taleCard(p.cardId)?.kind === 'monster') return p.pass ? 'beaten' : 'standing';
  return p.pass ? 'pass' : 'fail';
}

/** Note the outcome of the card on the table, if it has settled. */
export function noteResult(journal: readonly JournalEntry[], tale: TaleState | null): readonly JournalEntry[] {
  const p = tale?.current;
  const result = tale ? resultOf(tale) : null;
  if (!tale || !p || !result) return journal;
  // A card played again from the Journal settles its own entry, not the walk's latest.
  const key = p.replayOf ?? `${tale.id}:${tale.encounters}`;
  const i = journal.findIndex((e) => e.key === key);
  if (i < 0) return journal;
  const gained = tale.offer?.gained ?? p.gained;
  const line = p.message ? firstSentence(p.message) : '';
  const old = journal[i]!;
  const then = p.first && p.thenIndex !== undefined ? { first: p.first.pass, second: (p.successes ?? 0) >= (p.need ?? 1), way: p.thenIndex, ...(p.first.beat !== undefined ? { beat: p.first.beat } : {}) } : undefined;
  if (old.result === result && old.line === line && old.gained === gained && old.then?.way === then?.way) return journal;
  const next = [...journal];
  const how = { ...(p.optionIndex !== undefined ? { way: p.optionIndex } : {}), diff: p.diff };
  next[i] = { ...old, ...how, result, ...(line ? { line } : {}), ...(gained ? { gained } : {}), ...(then ? { then } : {}) };
  return next;
}

/** A card can be tried again when it was failed on this walk and not tried since. */
export const retryable = (e: JournalEntry, tale: TaleState | null): boolean =>
  !!tale && e.key.startsWith(`${tale.id}:`) && e.result === 'fail' && !e.retried && e.way !== undefined;

/** Note a try-again: a pass turns the entry to passed, with the card's own words. */
export function noteRetry(journal: readonly JournalEntry[], key: string, pass: boolean, line: string, gained?: string): JournalEntry[] {
  return journal.map((e) =>
    e.key !== key ? e : { ...e, retried: pass ? 'pass' : 'fail', ...(pass ? { result: 'pass' as const, line: firstSentence(line) } : {}), ...(gained ? { gained } : {}) },
  );
}

/** A failed card of this walk, not yet tried or played again, can be played again whole for steps. */
export const replayable = (e: JournalEntry, tale: TaleState | null): boolean =>
  !!tale && e.key.startsWith(`${tale.id}:`) && (e.result === 'fail' || e.result === 'standing') && !e.retried;

/** Mark an entry as played again: its result is the replay's, when it settles. */
export const noteReplay = (journal: readonly JournalEntry[], key: string): JournalEntry[] =>
  journal.map((e) => (e.key === key ? { ...e, retried: 'replay' as const } : e));

/** Ask the tale layer to open a past card (from a map marker or a Journal row). */
export const OPEN_PAST = 'es3:journal-open';
/**
 * Where an opened past card goes back to (Sammon takomo 9, BRDC-JOURNAL-001): a card opened
 * from the Journal returns to it, and one opened from the Memory to the same moment in the
 * tunnel. A map marker passes nothing, and the card returns to the map.
 */
export interface PastReturn { memoryAt: number | null }
let back: PastReturn | null = null;
let resume: number | null = null;
/** On close: true when the card should return to the Journal (and the Memory, if it came from there). */
export const closePast = (): boolean => {
  const r = back;
  back = null;
  if (r && r.memoryAt !== null) resume = r.memoryAt;
  return r !== null;
};
/** The Memory's moment to reopen at; read on mount, then cleared (`clearResume`). */
export const peekResume = (): number | null => resume;
export const clearResume = (): void => {
  resume = null;
};
export const openPast = (key: string, from?: PastReturn): void => {
  back = from ?? null;
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent<string>(OPEN_PAST, { detail: key }));
};


const KIND_WORD: Readonly<Record<string, string>> = { scene: 'Scene', horror: 'Horror', find: 'Find', gate: 'Window', monster: 'Monster', interlude: 'Interlude' };

/** What the card is, as the card itself says it: a landmark is no scene, a place no find. */
export function kindWord(cardId: string): string {
  if (cardId.startsWith('anchor-')) return 'Landmark';
  if (cardId.startsWith('place-')) return 'Place';
  return KIND_WORD[taleCard(cardId)?.kind ?? ''] ?? 'Card';
}

/** How it came out, in the card's own terms: a find is found, a place rested at. */
export function resultWord(e: Pick<JournalEntry, 'cardId' | 'result'>): string {
  if (!e.result) return 'Unresolved';
  if (e.result === 'pass' && e.cardId.startsWith('place-')) return 'Rested';
  if (e.result === 'pass' && taleCard(e.cardId)?.kind === 'find') return 'Found';
  if (e.result === 'pass' && taleCard(e.cardId)?.kind === 'interlude') return 'Met';
  return RESULT_WORD[e.result];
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
      result: resultWord(e), tone: e.result ? TONE[e.result] : 'open', when: `${day} ${time}`,
    }];
  });
}
