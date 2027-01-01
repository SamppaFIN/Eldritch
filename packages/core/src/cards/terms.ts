/**
 * The tale's glossary (issue #14: *"jokaisesta Mind, Shadow, Act, Steps … pitäisi aueta
 * selityspopup klikkaamalla"*; issue #18: *"pelin Wikipedia … cross-reference"*). Every word
 * the HUD, the pack and the card use, a few lines each, and the words it leads on to.
 *
 * Pure: numbers are read from the rules.
 */
import { HORROR_FLIP, INSANITY_END, MIND_BASE, OVERNIGHT_MIND } from './adventurer.js';
import { TAKE_STEPS } from './credit.js';
import { ACT_NEEDS, GENTLE_CHAPTERS, HORROR_PER_TALE, SHADOW_TURNS } from './tale.js';

export type TermId =
  | 'mind' | 'shadow' | 'act' | 'clue' | 'steps' | 'mythos' | 'horror' | 'insanity' | 'madness'
  | 'storm' | 'aurora' | 'follower' | 'reckoning' | 'courage' | 'attention' | 'composure' | 'dice';

export interface Term {
  title: string;
  text: string;
  see: readonly TermId[];
}

export const TERMS: Readonly<Record<TermId, Term>> = {
  mind: { title: 'Mind', text: `What you have left tonight: ${MIND_BASE} to ${MIND_BASE + 2} at first, by calling. Blows and dread take it. At zero it breaks into a Horror card and comes back to a third. A night's rest gives back ${OVERNIGHT_MIND}.`, see: ['horror', 'composure'] },
  shadow: { title: 'Shadow', text: `The dark's side of the race. It grows by one with every card and every failed test. At ${SHADOW_TURNS} it turns: you lose a Mind and something follows you. More turns than your acts, and the evening is the Shadow's: that costs a Horror.`, see: ['act', 'follower', 'mythos'] },
  act: { title: 'Act', text: `Your side of the race. Act 1 needs ${ACT_NEEDS[0]} clues, then ${ACT_NEEDS.slice(1).join(', then ')}. A finished act gives a card for your pack, a Mind back and experience. The last card weighs your acts against the Shadow's turns.`, see: ['clue', 'shadow'] },
  clue: { title: 'Clue', text: 'What a won card pays: each way says how many, and a monster pays its toughness. Clues finish acts. Short by one on a roll? Spend a clue to roll a failed die again.', see: ['act', 'dice'] },
  steps: { title: 'Steps', text: `Your pedometer is also your purse: ${TAKE_STEPS} steps buy the next card at once, or a Mythos card on a test, and the step counter in Places sells more. The bar fills toward ${TAKE_STEPS}.`, see: ['mythos'] },
  mythos: { title: 'Mythos card', text: 'Two more dice on any test, bought with steps or held free from a road you walk often. Playing one feeds the Shadow by one.', see: ['steps', 'shadow', 'dice'] },
  horror: { title: 'Horror', text: `A broken Mind leaves a Horror card face down; at most ${HORROR_PER_TALE} in one walk, one in your first ${GENTLE_CHAPTERS} chapters. An evening the Shadow wins leaves one too. At ${HORROR_FLIP} they turn over, one stays as madness, and Insanity rises. Horror heals only at a shrine or after a clean tale.`, see: ['mind', 'insanity', 'madness'] },
  insanity: { title: 'Insanity', text: `How far gone you are, for good. Many stories end here. At ${INSANITY_END} the story is told: the adventurer goes into the Chronicles, hands one thing on, and someone new walks.`, see: ['horror', 'madness'] },
  madness: { title: 'Madness', text: 'A Horror that stayed. It changes a rule for you and gives you a goal to live with; it shows in red under the tiles.', see: ['horror', 'insanity'] },
  storm: { title: 'Snowstorm', text: 'Winter weather. On every card one way is shelter and needs one success; the bold way needs one more than usual. It passes.', see: ['dice', 'aurora'] },
  aurora: { title: 'Aurora', text: 'The northern lights move the spells: high, and a spell gives a die more; quiet, a die less.', see: ['storm', 'dice'] },
  follower: { title: 'Followed', text: 'Something walks behind you: a monster you failed, or the Shadow turning. It bites at the next card. Walk well ahead to outwalk it, or face it with Courage on a card that is not a monster.', see: ['shadow', 'courage'] },
  reckoning: { title: 'The Reckoning', text: 'The season\'s end is awake. Every hit you land on a monster now also wounds the Ancient One.', see: ['shadow'] },
  courage: { title: 'Courage', text: 'Standing your ground: fighting monsters, facing what follows, pushing on. Its number is how many dice it rolls, plus one.', see: ['attention', 'composure', 'dice'] },
  attention: { title: 'Attention', text: 'Noticing: finding the way, reading the signs, getting away. Its number is how many dice it rolls, plus one.', see: ['courage', 'composure', 'dice'] },
  composure: { title: 'Composure', text: 'Keeping your nerve: dread, horror, holding your guard in a fight. Its number is how many dice it rolls, plus one.', see: ['courage', 'attention', 'mind'] },
  dice: { title: 'Dice', text: 'Every 5 or 6 is a success. A card says how many dice you roll and how many successes it needs, and gives the odds in a word: likely, even, long shot.', see: ['courage', 'mythos', 'clue'] },
};
