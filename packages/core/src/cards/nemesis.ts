/**
 * The campaign's last monster, and what the walker knows of it (Infinite 2026-12-11). One
 * nemesis a round of the campaign, the same from chapter 1 to 7, so it can be learned:
 * its name by chapter 2, its nature by chapter 4 or the first meeting, its numbers once
 * met, its end once beaten.
 */
import { BOSSES } from './bosses.js';
import { NEMESIS_LORE, type NemesisLore } from './content/nemeses.js';
import { chapterOf } from './story.js';
import { foeOf } from './ways.js';
import type { Adventurer, EncounterCard } from './types.js';

export { NEMESIS_LORE, WAKES_UNKNOWN, WAKE_STAKES, type NemesisLore } from './content/nemeses.js';

const hash = (s: string): number => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 17);

/** This round's last monster: fixed by who the walker is and which round it is. */
export function nemesisOf(a: Pick<Adventurer, 'born' | 'cls' | 'tales' | 'lastNight'>): EncounterCard {
  return BOSSES[hash(`${a.born}:${a.cls}:${chapterOf(a).cycle}`) % BOSSES.length]!;
}

/** 0 a rumour · 1 its name · 2 its nature · 3 its numbers · 4 its end. */
export type Known = 0 | 1 | 2 | 3 | 4;

export interface Nemesis {
  card: EncounterCard;
  lore: NemesisLore;
  known: Known;
  met: number;
  beaten: number;
  might: number;
  toughness: number;
  /** What unlocks the next layer, in a few words. */
  next: string | null;
}

export function nemesis(a: Adventurer): Nemesis {
  const card = nemesisOf(a);
  const b = a.bestiary?.[card.id] ?? { met: 0, beaten: 0 };
  const ch = chapterOf(a).n;
  const known: Known = b.beaten > 0 ? 4 : b.met > 0 ? 3 : ch >= 4 ? 2 : ch >= 2 ? 1 : 0;
  const next = known === 0 ? 'Its name, in chapter 2.' : known === 1 ? 'Its nature, in chapter 4 — or when you meet it.' : known === 2 ? 'Its numbers, when you meet it.' : known === 3 ? 'Its end, when you beat it.' : null;
  const foe = foeOf(card);
  return { card, lore: NEMESIS_LORE[card.id]!, known, met: b.met, beaten: b.beaten, might: foe.might, toughness: foe.toughness, next };
}

/** Note a meeting, or a win, in the walker's bestiary. */
export function noteNemesis(a: Adventurer, id: string, beaten: boolean): Adventurer {
  const b = a.bestiary?.[id] ?? { met: 0, beaten: 0 };
  return { ...a, bestiary: { ...(a.bestiary ?? {}), [id]: beaten ? { ...b, beaten: b.beaten + 1 } : { ...b, met: b.met + 1 } } };
}
