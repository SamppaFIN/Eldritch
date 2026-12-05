/**
 * Preludes, madness and epilogues — *The Call of the Aurora* (`docs/backlog/cards-lore.md`).
 * Kept cards live in `kit.ts` and are re-exported here.
 */
import type { EpilogueCard, MadnessCard, PreludeCard } from '../types.js';

export { ITEMS, KEEP_CARDS, SKILLS, SPELLS } from './kit.js';

export const PRELUDES: readonly PreludeCard[] = [
  {
    id: 'sky-takes-numbers', zone: 'northern', title: 'The Sky Takes Numbers',
    text: 'The aurora hangs at the height of the streetlights. A ticket machine you have walked past a thousand times is humming. It has printed one ticket, with your name on it.',
    footnote: 'Management regrets any inconvenience. Management has never once regretted anything.',
    truth: 'Aurora green is oxygen glowing roughly 100–250 km up; the rarer red comes from oxygen higher still.',
  },
  {
    id: 'department-opens', zone: 'northern', title: 'The Department Opens',
    text: 'For the first time in forty-seven years the door of the old terminal is unlocked. A sign says TAKE A NUMBER. The machine beside it is already warm.',
  },
  {
    id: 'choir-practice', zone: 'northern', title: 'Choir Practice',
    text: 'Pyhäjärvi is frozen, and the Drowned Choir is rehearsing under the ice. Tonight’s piece is a list of numbers, sung slowly, in order.',
  },
  {
    id: 'two-tickets', zone: 'northern', title: 'Two Tickets',
    text: 'You find two tickets in your coat. One has your number. The other has the number after yours, in someone else’s handwriting.',
  },
  {
    id: 'twenty-four-dusk', zone: 'arctic', title: 'Twenty-Four Hours of Dusk',
    text: 'The sun has not risen for weeks and the queue is very long here. Someone has brought a thermos. Someone else has a folding chair, and the look of a person who has done this before.',
  },
  {
    id: 'southern-branch', zone: 'southern', title: 'The Southern Branch Office',
    text: 'There is an aurora here too, the aurora australis, with its own office, its own forms and a strong opinion about the northern one.',
  },
  {
    id: 'lights-misplaced', zone: 'tropical', title: 'The Lights Were Misplaced',
    text: 'No aurora reaches this far, so Management has sent a printed one, slightly crooked, with a sticker: DISPLAY ONLY. It is somehow still watching you.',
  },
  {
    id: 'weather-permitting', zone: 'temperate', title: 'Weather Permitting',
    text: 'A notice on the bus shelter: The Northern Lights will be visible tonight, weather permitting. Weather does not permit. Underneath, smaller: Take a number anyway.',
  },
];

/** Every tale's prelude while the season is in its Reckoning (BRDC-DOOM-004): never drawn otherwise. */
export const RECKONING_PRELUDE: PreludeCard = {
  id: 'it-is-awake', zone: 'northern', title: 'It Is Awake',
  text: 'The Doom is full and the ice over Pyhäjärvi has a heartbeat. Every monster tonight is one of its own: beat one, and it feels it. Every act you finish binds it a little tighter.',
  footnote: 'Management has closed all counters until further notice. Further notice is up to you.',
};

/** A prelude by id, the Reckoning's own included. */
export const preludeOf = (id: string): PreludeCard | undefined => (id === RECKONING_PRELUDE.id ? RECKONING_PRELUDE : PRELUDES.find((p) => p.id === id));

/** Every goal is something kind to do on a walk; none asks for anything unsafe. */
export const MADNESS: readonly MadnessCard[] = [
  { id: 'turning-compass', title: 'The Turning Compass', text: 'North is now wherever you have not walked.', goal: 'Tomorrow, walk a route you have never walked.' },
  { id: 'taking-a-number', title: 'Taking a Number', text: 'You have one. You do not know what it is.', goal: 'Stand still for one minute under a streetlight, and do not look up.' },
  { id: 'second-opinion', title: 'The Second Opinion', text: 'The statue in the lake has started to agree with you.', goal: 'Walk past the Statue of the Boy and say nothing to it. Out loud.' },
  { id: 'every-step', title: 'Every Step Counted', text: 'You cannot stop counting your steps.', goal: 'Walk exactly 1882 steps tomorrow, then stop and look around.' },
  { id: 'upward-pull', title: 'The Upward Pull', text: 'You want to look up. You must not.', goal: 'Walk one whole tale without checking the sky. On your honour.' },
  { id: 'on-the-list', title: 'On the List', text: 'You are certain your name is on a list somewhere.', goal: 'Before your next tale, write your own list of three good things.' },
  { id: 'second-voice', title: 'The Second Voice', text: 'When you talk to yourself, someone answers.', goal: 'Say good morning to the next person you pass.' },
  { id: 'saved-chair', title: 'The Saved Chair', text: 'Somewhere a chair has your name on it.', goal: 'On your next walk, sit on a bench for one full minute.' },
  { id: 'spreading-stamp', title: 'Stamped', text: 'The stamp on your hand is spreading, slowly, up the wrist.', goal: 'Tomorrow, step inside somewhere you have never been: a shop, a café, a library.' },
];

export const EPILOGUES: readonly EpilogueCard[] = [
  { id: 'home-again', won: true, title: 'Home Again', text: 'The tale is told. The streetlights look ordinary, which is suspicious, but you will take it.' },
  { id: 'terminal-sleeps', won: true, title: 'The Terminal Sleeps', text: 'The terminal lights go out one by one. Tuulikki locks the door behind you and, for the first time, smiles.' },
  { id: 'number-moved-up', won: false, title: 'The Number Moved Up', text: 'You did not win tonight, but you were not called either. Your ticket now says a slightly higher number. Tuulikki calls that progress.' },
  { id: 'kept-waiting', won: false, title: 'Kept Waiting', text: 'The queue moved without you tonight. That is fine. The queue is patient. So, it turns out, are you.' },
];
