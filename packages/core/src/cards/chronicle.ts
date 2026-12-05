/**
 * When an adventurer's story ends (SEASON4-RULES §4, BRDC-ADVENTURER-001): insanity 5 writes
 * them into the Chronicles, and the next adventurer inherits one of their items.
 *
 * The walk never stops for this. The story that ended is kept as one line; the item handed
 * on is the player's choice among what the adventurer carried.
 *
 * Pure.
 */
import { KEEP_CARDS } from './content/keep.js';
import type { Adventurer, Chronicle } from './types.js';

/** The Chronicles keep the most recent stories; older ones fall off the end. */
export const CHRONICLE_CAP = 40;

/** The adventurer's story, as one line of the Chronicles. */
export function chronicleOf(a: Adventurer, day: string): Chronicle {
  return {
    name: a.name, cls: a.cls, born: a.born ?? a.restDay, ended: day,
    tales: a.tales, acts: a.acts ?? 0, levels: a.levels, madness: [...a.madness],
  };
}

/** What can be handed down: the items carried. Skills are spent and spells are learned, not owned. */
export const heirlooms = (a: Pick<Adventurer, 'items'>): string[] =>
  a.items.filter((id) => KEEP_CARDS.find((k) => k.id === id)?.kind === 'item');

/** Write the story in, newest first, with the item passed on if one was chosen. */
export function inscribe(chronicles: readonly Chronicle[], c: Chronicle, passed?: string): Chronicle[] {
  return [{ ...c, ...(passed ? { passed } : {}) }, ...chronicles].slice(0, CHRONICLE_CAP);
}
