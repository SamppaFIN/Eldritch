/**
 * The deck remembers the whole story (BRDC-CARD-008). A walk's own `seen` forgets at midnight, so
 * a card of Monday came again on Tuesday while others had never been dealt (play-test v0.44.0:
 * every sixth card of a seven-day story). Now a card not yet met comes first; when every one of
 * its kind has been, the ones met longest ago come round again.
 *
 * Pure. The adventurer carries the list, so a new adventurer opens a new deck.
 */
import type { Adventurer, EncounterCard } from './types.js';

/** Note a card dealt from the deck: the newest is last. */
export const noteMet = (a: Adventurer, id: string): Adventurer => ({ ...a, met: [...(a.met ?? []).filter((x) => x !== id), id] });

/** Those of `cards` this adventurer has not met; with none left, the half met longest ago. */
export function unmetFirst(cards: readonly EncounterCard[], met: readonly string[] = []): readonly EncounterCard[] {
  const fresh = cards.filter((c) => !met.includes(c.id));
  if (fresh.length) return fresh;
  return [...cards].sort((x, y) => met.indexOf(x.id) - met.indexOf(y.id)).slice(0, Math.ceil(cards.length / 2));
}
