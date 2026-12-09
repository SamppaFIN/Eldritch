/**
 * What some kept cards do besides adding a die (Infinite 2026-12-05, "ESINEET"): the medical
 * bag mends before a break, the amulet turns one failed horror, the dagger finishes a ghoul,
 * the silver cross halves a cultist. Each works once a walk unless said otherwise; a used
 * one is listed in `TaleState.spent`.
 *
 * Pure.
 */
import { maxMind } from './adventurer.js';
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

/** Dagger and silver cross against the monsters they are made for (no limit). */
export function foeAgainst(s: Step, cardId: string): { sureKill?: string; halved?: string } {
  if (cardId === 'hungry-ghoul' && s.adventurer.items.includes('dagger')) return { sureKill: 'The dagger: ghouls do not argue with it.' };
  if (cardId === 'cultist-seven' && s.adventurer.items.includes('silver-cross')) return { halved: 'The silver cross: he loses half his nerve, and his voice.' };
  return {};
}
