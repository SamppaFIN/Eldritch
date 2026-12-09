/**
 * Each calling's talents (BRDC-GROW-003, issue #21): three, learned at levels 2, 4 and 6
 * instead of an attribute. Lovecraft underneath, a dry joke on top. Effects are data:
 * a die (against a kind of card, or to an attribute), a clue more on a passed card of a
 * kind, or a steadier mind.
 */
import type { ClassId } from '../classes.js';
import type { Attribute, TaleEncounterKind } from '../types.js';

export type TalentFx = { dice: { vs?: TaleEncounterKind; attr?: Attribute } } | { clue: TaleEncounterKind } | { mind: 1 };

export interface Talent {
  id: string;
  name: string;
  /** The rule, short, for the button. */
  rule: string;
  text: string;
  fx: TalentFx;
}

export const TALENT_LEVELS: readonly number[] = [2, 4, 6];

const t = (id: string, name: string, rule: string, text: string, fx: TalentFx): Talent => ({ id, name, rule, text, fx });

export const TALENTS: Readonly<Record<ClassId, readonly Talent[]>> = {
  doctor: [
    t('triage', 'Triage', '+1 max Mind', 'You decide who is dying first. Today it is not you.', { mind: 1 }),
    t('steady-hands', 'Steady Hands', '+1 die against horrors', 'You have seen the inside of people. The inside of the night is only larger.', { dice: { vs: 'horror' } }),
    t('diagnosis', 'Diagnosis', 'A passed scene gives a clue more', 'Every symptom is a clue. So, unfortunately, is every clue a symptom.', { clue: 'scene' }),
  ],
  soldier: [
    t('cover-fire', 'Cover Fire', '+1 die to Composure', 'Keep your head down and your voice level. Both have saved you before.', { dice: { attr: 'composure' } }),
    t('field-dressing', 'Field Dressing', '+1 max Mind', 'A bandage, a cigarette, a song you will not sing in front of officers.', { mind: 1 }),
    t('last-stand', 'Last Stand', 'A beaten monster gives a clue more', 'You have stood your ground in worse mud. Admittedly, that mud did not have teeth.', { clue: 'monster' }),
  ],
  occultist: [
    t('marginalia', 'Marginalia', '+1 die to Attention', 'The real book is in the margins, written by someone who later stopped writing.', { dice: { attr: 'attention' } }),
    t('warding-chalk', 'Warding Chalk', '+1 die against horrors', 'A circle on the pavement. Children step around it. So does something else.', { dice: { vs: 'horror' } }),
    t('forbidden-index', 'The Forbidden Index', 'A passed window gives a clue more', 'Every window is listed. Some are listed twice, once from each side.', { clue: 'gate' }),
  ],
  journalist: [
    t('shorthand', 'Shorthand', '+1 die to Attention', 'You can write faster than people can lie. Usually.', { dice: { attr: 'attention' } }),
    t('off-the-record', 'Off the Record', 'A passed scene gives a clue more', 'Everyone tells you the truth once the notebook is closed. You have a second notebook.', { clue: 'scene' }),
    t('front-page', 'Front Page Nerves', '+1 max Mind', 'Deadline at midnight. Nothing frightens you before then.', { mind: 1 }),
  ],
  librarian: [
    t('card-catalogue', 'Card Catalogue', 'A passed scene gives a clue more', 'Everything is filed. The terrible things are filed under T, which is a mistake.', { clue: 'scene' }),
    t('shush', 'Shush', '+1 die against horrors', 'One look. Even the things beneath the stacks have learned to be quiet.', { dice: { vs: 'horror' } }),
    t('reference-desk', 'Reference Desk', '+1 die to Composure', 'You have answered stranger questions than this one, and calmly.', { dice: { attr: 'composure' } }),
  ],
  surveyor: [
    t('triangulation', 'Triangulation', '+1 die against windows', 'Three points make a place. Four make a place that should not be there.', { dice: { vs: 'gate' } }),
    t('field-book', 'Field Book', 'A passed scene gives a clue more', 'Every number in it is correct. Some of them are not numbers.', { clue: 'scene' }),
    t('long-stride', 'Long Stride', '+1 die to Courage', 'You walk as if you know where the edge is. You do, and you mark it.', { dice: { attr: 'courage' } }),
  ],
  dockworker: [
    t('lift-with-legs', 'Lift With Your Legs', '+1 max Mind', 'The foreman’s advice. It works for crates and, it turns out, for dread.', { mind: 1 }),
    t('union-break', 'Union Break', '+1 die to Composure', 'Fifteen minutes, by agreement. Even the Shadow respects the agreement.', { dice: { attr: 'composure' } }),
    t('heavy-cargo', 'Heavy Cargo', 'A beaten monster gives a clue more', 'Everything has a weight and a destination. You find out both.', { clue: 'monster' }),
  ],
  medium: [
    t('cold-reading', 'Cold Reading', '+1 die to Attention', 'You notice what people hide. Lately, people are not the only ones hiding things.', { dice: { attr: 'attention' } }),
    t('spirit-guide', 'Spirit Guide', '+1 die against horrors', 'Someone on the other side keeps an eye on you. You would rather they kept both.', { dice: { vs: 'horror' } }),
    t('ectoplasm', 'Ectoplasm', 'A passed window gives a clue more', 'It comes out of the window and it is, regrettably, evidence.', { clue: 'gate' }),
  ],
  watchman: [
    t('night-eyes', 'Night Eyes', '+1 die to Attention', 'Forty winters of dark. Your eyes have opinions about it now.', { dice: { attr: 'attention' } }),
    t('thermos-wisdom', 'Thermos Wisdom', '+1 max Mind', 'Coffee, black, at three in the morning. A sacrament of a small, practical religion.', { mind: 1 }),
    t('the-rounds', 'The Rounds', 'A passed scene gives a clue more', 'Same route every night, so you notice when the route is not the same.', { clue: 'scene' }),
  ],
  smuggler: [
    t('false-bottom', 'False Bottom', '+1 die to Attention', 'Every box has a second bottom. Some have a third, and you do not open those.', { dice: { attr: 'attention' } }),
    t('back-door', 'Back Door', '+1 die against windows', 'There is always another way in. Tonight, there is another way in to everywhere.', { dice: { vs: 'gate' } }),
    t('black-market', 'Black Market', 'A passed scene gives a clue more', 'You know a man who knows a man. The second man is not, strictly, a man.', { clue: 'scene' }),
  ],
};
