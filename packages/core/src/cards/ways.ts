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
export function waysOf(card: Pick<EncounterCard, 'options' | 'foe'>): readonly Way[] {
  // A monster written with its own ways keeps their words (Grug's bridge, play-test 2026-12-09,
  // finding 4): its Courage line is the attack, its Composure line the guard, its Attention line the way out.
  const own = (attr: string) => card.options.find((o) => o.attr === attr)?.label;
  const many = card.options.length > 1;
  return [
    // The Dream-Weaver is not physical: you fight it with your nerve (bosses.ts).
    { id: 'attack', attr: card.foe?.special === 'dream' ? 'composure' : 'courage', label: (many && own('courage')) || card.options[0]?.label || 'Attack' },
    { id: 'defend', attr: 'composure', label: (many && own('composure')) || 'Hold your ground' },
    { id: 'flee', attr: 'attention', label: (many && own('attention')) || 'Flee' },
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
  shifts: 'Changes shape as you strike: only half your hits land, unless you carry something made for monsters.',
  deep: 'The water drinks your Mind: −1 every round. It dies only by the rite — a Mythos card spent at the end.',
  dream: 'Not a body: you fight it with Composure, and a spell gives a die more.',
};

/**
 * A last monster's hits to beat, by the walker's level (play-test v0.23.0, finding 2): three
 * at level 0–1, a hit more every two levels, five at most. Other monsters keep their own.
 */
export const toughnessFor = (foe: Foe, a: { levels: number }): number =>
  foe.tier === 3 ? Math.min(foe.toughness, 3 + Math.floor(a.levels / 2)) : foe.toughness;
