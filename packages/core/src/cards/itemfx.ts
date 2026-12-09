/**
 * What some kept cards do besides adding a die (Infinite 2026-12-05, "ESINEET"): the medical
 * bag mends before a break, the amulet turns one failed horror, the dagger finishes a ghoul,
 * the silver cross halves a cultist, the pocket torch finds a clue more. Each works once a walk unless said otherwise; a used
 * one is listed in `TaleState.spent`.
 *
 * Pure.
 */
import { ITEM_CAP, healMind, maxMind } from './adventurer.js';
import type { Adventurer, TaleState } from './types.js';

interface Step { tale: TaleState; adventurer: Adventurer }

export const BAG_MIND = 2;

/** The item is carried and its once-a-walk effect is unused. */
export const has = (s: Step, id: string): boolean => s.adventurer.items.includes(id) && !(s.tale.spent ?? []).includes(id);
const spend = (s: Step, id: string): Step => ({ ...s, tale: { ...s.tale, spent: [...(s.tale.spent ?? []), id] } });

/** Medical bag: a blow that would break your Mind finds it mended first, once a walk. */
export function bagFirst(s: Step, lost: number, events: string[]): Step {
  if (s.adventurer.mind - lost > 0 || !has(s, 'medical-bag')) return s;
  const mind = Math.min(maxMind(s.adventurer), s.adventurer.mind + BAG_MIND);
  events.push(`Dr. Marsh’s bag: +${mind - s.adventurer.mind} Mind before the blow lands.`);
  return spend({ ...s, adventurer: { ...s.adventurer, mind } }, 'medical-bag');
}

/** Amulet: one failed horror a walk does nothing to you. */
export function amuletWard(s: Step, events: string[]): Step | null {
  if (!has(s, 'amulet')) return null;
  events.push('The amulet goes cold first. The dread passes over you.');
  return spend(s, 'amulet');
}

/** Pocket torch: once a walk, a won scene shows one clue more. */
export function torchFind(s: Step, kind: string, events: string[]): Step {
  if (kind !== 'scene' || !has(s, 'pocket-torch')) return s;
  events.push('The torch finds what the fog hid: +1 clue.');
  return spend({ ...s, tale: { ...s.tale, clues: s.tale.clues + 1, gathered: (s.tale.gathered ?? 0) + 1 } }, 'pocket-torch');
}

/** Dagger and silver cross against the monsters they are made for (no limit). */
export function foeAgainst(s: Step, cardId: string): { sureKill?: string; halved?: string } {
  if (cardId === 'hungry-ghoul' && s.adventurer.items.includes('dagger')) return { sureKill: 'The dagger: ghouls do not argue with it.' };
  if (cardId === 'cultist-seven' && s.adventurer.items.includes('silver-cross')) return { halved: 'The silver cross: he loses half his nerve, and his voice.' };
  return {};
}

/** A find that names what it is (a landmark's staff, stone, trinket) gives exactly that, or a rest when the pack is full. */
export function promised(a: Adventurer, id: string, events: string[]): { adventurer: Adventurer; gained: string } {
  if (a.items.includes(id)) {
    events.push('You have one already. You leave it for the next walker.');
    return { adventurer: healMind(a, 1), gained: 'mind' };
  }
  // One rule for a full pack (BRDC-S4-005 §1): the oldest goes, as with a reward.
  const room = a.items.length >= ITEM_CAP ? a.items.slice(1) : a.items;
  if (room.length < a.items.length) events.push('Your pack is full: the oldest thing in it stays behind.');
  return { adventurer: { ...a, items: [...room, id] }, gained: id };
}
