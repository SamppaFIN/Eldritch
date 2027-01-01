/**
 * The detail pages behind the top tiles and chips (Infinite 2026-12-12: *"Horror, shadow jne
 * napit tarvii kans detaljisivut"*). The glossary says what a word means; the detail page
 * says what moves it, what holds it back, what happens at its edge — and what it is, in the
 * town's own telling.
 */
import { CLEAN_ACTS } from '../tale.js';
import type { TermId } from '../terms.js';

export interface TermDetail {
  /** What makes it rise. */
  rises: readonly string[];
  /** What brings it down, or helps against it. */
  eases: readonly string[];
  /** What happens at its edge. */
  edge: string;
  /** One line of lore. */
  lore: string;
}

export const TERM_DETAILS: Partial<Readonly<Record<TermId, TermDetail>>> = {
  mind: {
    rises: ['A finished act gives one back.', 'A night’s rest gives some back.', 'A healing place (the sauna, a shrine) mends it.'],
    eases: ['A monster’s blow, a horror’s dread, a missed test’s harm take it.', 'Put it right in a card’s second beat, and the harm never lands.'],
    edge: 'At zero your Mind breaks: a Horror card goes face down and Mind comes back to a third.',
    lore: 'The town keeps a ledger of how much of you is left. It is written in pencil.',
  },
  shadow: {
    rises: ['Every card moves it one step.', 'Every missed test moves it one more.', 'Pressing on and missing in a second beat, or playing a Mythos card.'],
    eases: ['Finish acts before it turns: the last card weighs your acts against its turns.', 'Some relics and callings hold it back by one.'],
    edge: 'When it turns you lose a Mind and something follows you. If it has turned more often than you have finished acts when the walk ends, you take a Horror.',
    lore: 'The Shadow is the queue’s length, counted from the counter. Every card you meet, it takes a step toward you.',
  },
  act: {
    rises: ['A won way pays the clues it says.', 'A beaten monster pays its toughness.', 'Pressing on in a second beat pays one or two more.'],
    eases: ['A reroll spends a clue the act would have had.', 'A “Try again” from the map costs two.'],
    edge: 'Enough clues finish the act: a card for your pack, a Mind back, experience — and the next act asks for more.',
    lore: 'Each act is a page of the town’s file on what is coming. You are reading it before it is finished.',
  },
  steps: {
    rises: ['Every step you walk, counted as you go.'],
    eases: ['A card from this page costs 750, and so does a Mythos card.', '“Play it again” on a failed card costs 750.', 'Below zero, they are steps you have promised to walk.'],
    edge: 'At the price, a Mythos card is yours: two more dice on any test — and the rite the Lord of the Deep needs.',
    lore: 'The pavement remembers every foot. The Department pays for the memory, in its own currency.',
  },
  horror: {
    rises: ['A broken Mind leaves a Horror card face down.', 'So does an evening the Shadow wins.'],
    eases: ['A shrine heals it.', `A clean tale, ${CLEAN_ACTS} acts and the Shadow behind you, lets one go.`],
    edge: 'When the cards turn over, one stays as a madness and Insanity rises.',
    lore: 'Horror is what you saw and could not put back. It waits face down until there is enough of it to look at you.',
  },
  insanity: {
    rises: ['Horror cards turning over.'],
    eases: ['Nothing brings it down. The card warns you when one more break would be the last.'],
    edge: 'At its end the story is told: the adventurer goes into the Chronicles, hands one thing on, and someone new walks.',
    lore: 'Every walker in the Chronicles stopped here. None of them stopped walking.',
  },
  follower: {
    rises: ['A monster you failed walks after you.', 'The Shadow turning sends something behind you.'],
    eases: ['Walk well ahead to outwalk it.', 'Face it with Courage on a card that is not a monster.'],
    edge: 'It bites at the next card.',
    lore: 'You will hear it before you see it: a second set of footsteps, a little out of time with yours.',
  },
  mythos: {
    rises: ['Bought with steps.', 'Held free from a road you walk often.'],
    eases: ['Playing one feeds the Shadow by one.'],
    edge: 'Two more dice on any test — and burned on the ice, the only end for the Lord of the Deep.',
    lore: 'A Mythos card is a page torn from the King’s own book. He notices every one that is missing.',
  },
};
