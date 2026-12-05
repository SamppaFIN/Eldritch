/**
 * The three ways through a monster (Infinite 2026-12-05, "HIRVIÖTAISTELU"): attack, hold your
 * ground, or flee. A monster has might, toughness and sometimes a special; a fight lasts up
 * to three rounds. The fight itself is in `combat.ts`; this file is the data both it and the
 * card read.
 *
 * Pure.
 */
import type { Attribute, EncounterCard, Foe, FoeSpecial } from './types.js';

export type WayId = 'attack' | 'defend' | 'flee';
export interface Way {
  id: WayId;
  attr: Attribute;
  label: string;
}

/** A fight lasts this many rounds; then the monster slips away and follows you. */
export const ROUNDS = 3;
/** The share of beaten monsters that leave something behind. */
export const SPOILS = 0.3;
/** A monster written before monsters had numbers. */
export const DEFAULT_FOE: Foe = { might: 1, toughness: 2, tier: 2 };

export const foeOf = (card: Pick<EncounterCard, 'foe'>): Foe => card.foe ?? DEFAULT_FOE;

/** The card's own first line is how you attack; holding and fleeing are the same for every monster. */
export function waysOf(card: Pick<EncounterCard, 'options'>): readonly Way[] {
  return [
    { id: 'attack', attr: 'courage', label: card.options[0]?.label ?? 'Attack' },
    { id: 'defend', attr: 'composure', label: 'Hold your ground' },
    { id: 'flee', attr: 'attention', label: 'Flee' },
  ];
}

/** An attack needs one hit to land; holding and fleeing need the card's own number. */
export const wayNeed = (way: WayId, diff: number): number => (way === 'attack' ? 1 : diff);

export const SPECIAL_TEXT: Readonly<Record<FoeSpecial, string>> = {
  'calls-help': 'Shouts for help: the first time it survives, another one arrives.',
  'eats-item': 'Beat it and it eats one thing you carry.',
  mist: 'Technically fog. It cannot hurt you, and you cannot hurt it.',
  'reads-on': 'Lose to it and it hands you a Mythos card, laughing.',
  wakes: 'Every blow you land wakes something else: Shadow +1.',
};
