/**
 * The walking days behind you, one row each (BRDC-STATS-002, Infinite 2026-12-27: *"Tehdään
 * välitilastot päivien väliin. Montako oot käynyt, päässyt läpi, mitä oot saanut?"*). A row is
 * written when a walk ends, from the walk's own journal; a walk gone on with writes the same
 * row again. The journal keeps only its newest cards, so the rows are what the totals add up.
 *
 * Pure.
 */
import { taleCard, xpInAll } from '@es3/core';
import type { Adventurer, TaleState } from '@es3/core';
import type { JournalEntry } from './journal.js';

export interface DayRow {
  /** The tale it counts: `day:…`. */
  id: string;
  chapter?: number;
  /** Cards met, of any kind. */
  cards: number;
  /** Cards that asked for dice and settled, and how many of them were passed. */
  tests: number;
  passed: number;
  monsters: number;
  beaten: number;
  /** Landmarks and marked places stood at. */
  places: number;
  /** Not known for days before the rows were kept. */
  acts?: number;
  xp?: number;
  kept: string[];
}

const taleOf = (key: string): string => key.slice(0, key.lastIndexOf(':'));
export const dayOf = (r: Pick<DayRow, 'id'>): string => r.id.slice(0, 10);

/** Count a day's cards. A find, a rest and an interlude have no dice: met, not passed. */
export function countCards(entries: readonly JournalEntry[]): Pick<DayRow, 'cards' | 'tests' | 'passed' | 'monsters' | 'beaten' | 'places'> {
  const n = { cards: entries.length, tests: 0, passed: 0, monsters: 0, beaten: 0, places: 0 };
  for (const e of entries) {
    const kind = taleCard(e.cardId)?.kind;
    const rest = e.cardId.startsWith('place-');
    if (rest || e.cardId.startsWith('anchor-')) n.places += 1;
    if (!e.result || rest || kind === 'find' || kind === 'interlude') continue;
    n.tests += 1;
    if (e.result === 'pass' || e.result === 'beaten') n.passed += 1;
    if (kind !== 'monster') continue;
    n.monsters += 1;
    if (e.result === 'beaten') n.beaten += 1;
  }
  return n;
}

/** A walk has ended: its day's row, new or written again. `a` is the walker after the ending. */
export function dayEnded(days: readonly DayRow[], journal: readonly JournalEntry[], tale: TaleState, a: Adventurer): DayRow[] {
  const night = a.lastNight;
  const row: DayRow = {
    id: tale.id, ...(tale.chapter ? { chapter: tale.chapter } : {}), ...countCards(journal.filter((e) => taleOf(e.key) === tale.id)),
    acts: tale.actsDone, xp: night?.xp ?? 0, kept: [...(night?.kept ?? [])],
  };
  return [...days.filter((d) => d.id !== tale.id), row];
}

/**
 * The rows of a story begun before they were kept, from its journal: a day and a chapter are
 * one row. The last night's own ledger is known too. `open`: the tale still being walked.
 */
export function daysFrom(journal: readonly JournalEntry[], a: Adventurer | null, open: string | undefined): DayRow[] {
  if (!a) return [];
  const groups: { id: string; chapter: number | undefined; entries: JournalEntry[] }[] = [];
  for (const e of journal) {
    const id = taleOf(e.key);
    if (id === open || id.slice(0, 10) < (a.born ?? '')) continue;
    const last = groups[groups.length - 1];
    if (last && last.id.slice(0, 10) === id.slice(0, 10) && last.chapter === e.chapter) {
      last.entries.push(e);
      last.id = id;
    } else groups.push({ id, chapter: e.chapter, entries: [e] });
  }
  const night = a.lastNight;
  return groups.map((g, i) => {
    const known = i === groups.length - 1 && night?.day === g.id.slice(0, 10) ? night : undefined;
    return {
      id: g.id, ...(g.chapter ? { chapter: g.chapter } : {}), ...countCards(g.entries),
      ...(known ? { acts: known.acts, xp: known.xp } : {}),
      kept: known ? [...known.kept] : g.entries.flatMap((e) => (e.gained && e.gained !== 'mind' ? [e.gained] : [])),
    };
  });
}

/** One line of the page: the last day's figure and the whole story's. */
export interface DayLine { label: string; day: string; all: string }

const of = (n: number, m: number): string => (m ? `${n}/${m}` : '–');

/** The page's lines. What has never come up is left out. */
export function dayLines(days: readonly DayRow[], a: Adventurer): DayLine[] {
  const last = days[days.length - 1];
  if (!last) return [];
  const sum = (k: 'cards' | 'tests' | 'passed' | 'monsters' | 'beaten' | 'places') => days.reduce((n, d) => n + d[k], 0);
  const kept = days.reduce((n, d) => n + d.kept.length, 0);
  return [
    { label: 'Cards met', day: String(last.cards), all: String(sum('cards')) },
    { label: 'Tests passed', day: of(last.passed, last.tests), all: of(sum('passed'), sum('tests')) },
    ...(sum('monsters') ? [{ label: 'Monsters beaten', day: of(last.beaten, last.monsters), all: of(sum('beaten'), sum('monsters')) }] : []),
    ...(sum('places') ? [{ label: 'Places visited', day: String(last.places), all: String(sum('places')) }] : []),
    { label: 'Acts finished', day: String(last.acts ?? '–'), all: String(a.acts ?? 0) },
    { label: 'Cards kept', day: String(last.kept.length), all: String(kept) },
    { label: 'Experience', day: last.xp === undefined ? '–' : `+${last.xp}`, all: String(xpInAll(a)) },
  ];
}
