/**
 * Each calling's talents (BRDC-GROW-003, issue #21): three, learned at levels 2, 4 and 6
 * instead of an attribute. Each bends a rule once a walk (Infinite 2026-12-09, BRDC-S4-005
 * §3: "Pitää voida muuttaa sääntöjä" — a talent is never just the die a point would give).
 * Lovecraft underneath, a dry joke on top.
 */
import type { ClassId } from '../classes.js';

export type TalentFx = 'retry' | 'calm' | 'quiet' | 'mend' | 'slip' | 'sure-blow' | 'windfall';

/** What each bent rule does, in the rule's words. */
export const TALENT_RULE: Readonly<Record<TalentFx, string>> = {
  retry: 'Once a walk, a failed test rolls every failed die again, free',
  calm: 'Once a walk, a failed horror costs you nothing',
  quiet: 'Once a walk, a failure does not feed the Shadow',
  mend: 'Once a walk, when Mind falls to 2 or less, take 2 back',
  slip: 'Once a walk, an escape cannot fail',
  'sure-blow': 'Once a walk, an attack lands one hit more',
  windfall: 'Once a walk, a passed test pays double clues',
};

export interface Talent {
  id: string;
  name: string;
  /** The rule, short, for the button. */
  rule: string;
  text: string;
  fx: TalentFx;
}

export const TALENT_LEVELS: readonly number[] = [2, 4, 6];

const t = (id: string, name: string, fx: TalentFx, text: string): Talent => ({ id, name, rule: TALENT_RULE[fx], text, fx });

export const TALENTS: Readonly<Record<ClassId, readonly Talent[]>> = {
  doctor: [
    t('triage', 'Triage', 'mend', 'You decide who is dying first. Today it is not you.'),
    t('steady-hands', 'Steady Hands', 'calm', 'You have seen the inside of people. The inside of the night is only larger.'),
    t('diagnosis', 'Diagnosis', 'windfall', 'Every symptom is a clue. So, unfortunately, is every clue a symptom.'),
  ],
  soldier: [
    t('cover-fire', 'Cover Fire', 'sure-blow', 'Keep your head down and your aim level. Both have saved you before.'),
    t('field-dressing', 'Field Dressing', 'mend', 'A bandage, a cigarette, a song you will not sing in front of officers.'),
    t('strategic-retreat', 'Strategic Retreat', 'slip', 'It is not running. It is advancing towards somewhere else, briskly.'),
  ],
  occultist: [
    t('marginalia', 'Marginalia', 'retry', 'The real book is in the margins, written by someone who later stopped writing.'),
    t('warding-chalk', 'Warding Chalk', 'calm', 'A circle on the pavement. Children step around it. So does something else.'),
    t('forbidden-index', 'The Forbidden Index', 'quiet', 'Every window is listed. Some are listed twice, once from each side.'),
  ],
  journalist: [
    t('shorthand', 'Shorthand', 'retry', 'You can write faster than people can lie. Usually.'),
    t('off-the-record', 'Off the Record', 'windfall', 'Everyone tells you the truth once the notebook is closed. You have a second notebook.'),
    t('front-page', 'Front Page Nerves', 'mend', 'Deadline at midnight. Nothing frightens you before then.'),
  ],
  librarian: [
    t('card-catalogue', 'Card Catalogue', 'windfall', 'Everything is filed. The terrible things are filed under T, which is a mistake.'),
    t('shush', 'Shush', 'calm', 'One look. Even the things beneath the stacks have learned to be quiet.'),
    t('reference-desk', 'Reference Desk', 'retry', 'You have answered stranger questions than this one, and checked your answer twice.'),
  ],
  surveyor: [
    t('triangulation', 'Triangulation', 'quiet', 'Three points make a place. Four make a place that should not be there.'),
    t('field-book', 'Field Book', 'windfall', 'Every number in it is correct. Some of them are not numbers.'),
    t('long-stride', 'Long Stride', 'slip', 'You walk as if you know where the edge is. You do, and you step around it.'),
  ],
  dockworker: [
    t('lift-with-legs', 'Lift With Your Legs', 'mend', 'The foreman’s advice. It works for crates and, it turns out, for dread.'),
    t('union-break', 'Union Break', 'quiet', 'Fifteen minutes, by agreement. Even the Shadow respects the agreement.'),
    t('heavy-cargo', 'Heavy Cargo', 'sure-blow', 'Everything has a weight. You know exactly where to put yours.'),
  ],
  medium: [
    t('cold-reading', 'Cold Reading', 'retry', 'You notice what people hide. Lately, people are not the only ones hiding things.'),
    t('spirit-guide', 'Spirit Guide', 'calm', 'Someone on the other side keeps an eye on you. You would rather they kept both.'),
    t('ectoplasm', 'Ectoplasm', 'quiet', 'It comes out of the window and it is, regrettably, evidence. The Shadow slips on it.'),
  ],
  watchman: [
    t('night-eyes', 'Night Eyes', 'retry', 'Forty winters of dark. Your eyes have opinions about it now.'),
    t('thermos-wisdom', 'Thermos Wisdom', 'mend', 'Coffee, black, at three in the morning. A sacrament of a small, practical religion.'),
    t('the-rounds', 'The Rounds', 'quiet', 'Same route every night, so you notice when the route is not the same.'),
  ],
  smuggler: [
    t('false-bottom', 'False Bottom', 'windfall', 'Every box has a second bottom. Some have a third, and you do not open those.'),
    t('back-door', 'Back Door', 'slip', 'There is always another way out. Tonight, there is another way out of everywhere.'),
    t('second-look', 'Second Look', 'retry', 'You never trust a roll you did not watch twice.'),
  ],
};
