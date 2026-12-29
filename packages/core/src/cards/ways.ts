/**
 * The three ways through a monster (Infinite 2026-12-05, "HIRVIÖTAISTELU"): attack, hold your
 * ground, or flee. A monster has might, toughness and sometimes a special; a fight lasts up
 * to three rounds. The fight itself is in `combat.ts`; this file is the data both it and the
 * card read.
 *
 * Pure.
 */
import { ATTRIBUTES, type Adventurer, type Attribute, type EncounterCard, type Foe, type FoeSpecial } from './types.js';
import { isBoss } from './bosses.js';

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
  const ways: Way[] = [
    // The Dream-Weaver is not physical: you fight it with your nerve (bosses.ts).
    // The shy one cannot bear to be looked at (townfoes.ts).
    { id: 'attack', attr: card.foe?.special === 'dream' ? 'composure' : card.foe?.special === 'shy' ? 'attention' : 'courage', label: (many && own('courage')) || card.options[0]?.label || 'Attack' },
    { id: 'defend', attr: 'composure', label: (many && own('composure')) || 'Hold your ground' },
    { id: 'flee', attr: 'attention', label: (many && own('attention')) || 'Flee' },
  ];
  // The Envoy "cannot be outwalked, only met" (nemesis page; play-test v0.25.0, finding 2).
  return card.foe?.special === 'shifts' ? ways.slice(0, 2) : ways;
}

export const SPECIAL_TEXT: Readonly<Record<FoeSpecial, string>> = {
  'calls-help': 'Shouts for help: the first time it survives, another one arrives.',
  'eats-item': 'Beat it and it eats one thing you carry.',
  mist: 'Technically fog. It cannot hurt you, and you cannot hurt it.',
  'reads-on': 'Lose to it and it hands you a Mythos card, laughing.',
  wakes: 'Every blow you land wakes something else: Shadow +1.',
  shifts: 'Changes shape as you strike: only half your hits land, unless you carry something made for monsters. He cannot be outwalked.',
  deep: 'The water drinks your Mind: −1 every round. It dies only by the rite — a Mythos card spent at the end.',
  grows: 'It unfolds: its blow costs one Mind more every round.',
  brittle: 'Made of ice: hold your ground and its blow breaks on you, a hit.',
  shy: 'It cannot bear to be looked at: you attack with Attention, not Courage.',
  toll: 'It wants money: its blow takes 300 steps in place of Mind, while you have them.',
  magnet: 'It pulls at metal: nothing you carry gives a die here.',
  deaf: 'It hears no words: spells do nothing here.',
  mends: 'A round without a hit undoes one you landed.',
  passes: 'It is here for one round only. What you knock loose is yours: a clue for every hit. It does not follow.',
  mirrors: 'Its blow is your own: as much Mind as the hits you land, unless they finish it.',
  patient: 'It never strikes. Every round it stands, the Shadow moves: +1.',
  thief: 'It steals what you know: its blow takes a clue in place of Mind, while you have one.',
  polite: 'After you: it does not strike in the first round.',
  burns: 'It burns down by itself: a hit for every round it stands.',
  dream: 'Not a body: you fight it with Composure, a spell gives a die more, and holding your ground tires it: a hit.',
};

/** A monster's hits to beat: its own number, the same at every level (`BOSS_HITS` for a last monster). */
export const toughnessFor = (foe: Foe): number => foe.toughness;

/**
 * Every calling has its own way against a last monster (BRDC-COMBAT-010, Infinite 2026-12-14):
 * the attack rolls the walker's best attribute, whatever the card names — the Librarian reads
 * the Envoy's weak page, the Surveyor measures the Deep. Elsewhere a way rolls its own attribute.
 */
export function wayAttr(card: Pick<EncounterCard, 'id' | 'kind' | 'options' | 'foe'>, a: Pick<Adventurer, 'attrs'>, index: number): Attribute {
  const attr = (card.kind === 'monster' ? waysOf(card)[index] : card.options[index])!.attr;
  if (!isBoss(card.id) || waysOf(card)[index]?.id !== 'attack') return attr;
  return ATTRIBUTES.reduce((best, x) => (a.attrs[x] > a.attrs[best] ? x : best), attr);
}
