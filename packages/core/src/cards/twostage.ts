/**
 * Two-stage encounters (BRDC-STORY-004): every scene, horror and window has a second beat.
 *
 * 1. **The choice.** The card's own test, as before. A pass pays at once. A miss holds its
 *    harm back.
 * 2. **What comes after** (`content/thens.ts`), two ways, the steady one needing 1 success
 *    and the bold one 2, on fixed dice: ≈70 % and ≈41 % (BRDC-STORY-005). After a pass: press
 *    on, for +1 clue (steady) or +2 clues and an even chance of a find (bold);
 *    a miss raises the Shadow by one, and the first reward stays. After a miss: put it right.
 *    A pass turns the harm away entirely (the bold way finds a clue too); a miss lets it land.
 * 3. **The outcome**, on its own side of the card, with the rising dark (`content/omens.ts`).
 *
 * Infinite 2026-12-11: *"tee joka kortti encountterista 2 vaiheinen, lopputulos kortilla."*
 *
 * Pure.
 */
import { rollTest, type Roll } from '../rules/investigator.js';
import { THENS, type Then, type ThenKind } from './content/thens.js';
import { SCENE_BEATS } from './content/beats.js';
import { TOWN_BEATS } from './content/beats-town.js';
import { NIGHT_BEATS } from './content/beats-night.js';
import type { Beats } from './content/beat.js';
import { XP_TEST, earn } from './growth.js';
import { grant } from './offer.js';
import { chanceOf } from './hints.js';
import { hashString } from './rng.js';
import { actsCheck, settle, shadowCheck, taleActNeed, taleCard, type Step } from './tale.js';
import type { Adventurer, EncounterCard, PendingEncounter, TaleState } from './types.js';

export const twoStage = (card: Pick<EncounterCard, 'kind' | 'options'>): boolean =>
  (card.kind === 'scene' || card.kind === 'horror' || card.kind === 'gate') && card.options.length > 0;

const OWN: Readonly<Record<string, Beats>> = { ...SCENE_BEATS, ...TOWN_BEATS, ...NIGHT_BEATS };
const side = (passed: boolean): 'pass' | 'fail' => (passed ? 'pass' : 'fail');
/** Where a card without its own beats starts in its kind's four. */
const usual = (card: Pick<EncounterCard, 'id' | 'kind'>, passed: boolean, of: number): number => hashString(`${card.id}:${side(passed)}`) % of;

/**
 * The second beat a card has after a pass or a miss: its own (`content/beats.ts`), or one of its
 * kind's four — `pick`, chosen when the card turned so that a walk never shows one twice.
 */
export function thenOf(card: Pick<EncounterCard, 'id' | 'kind'>, passed: boolean, pick?: number): Then {
  const own = OWN[card.id];
  if (own) return own[side(passed)];
  const pool = THENS[card.kind as ThenKind][side(passed)];
  return pool[(pick ?? usual(card, passed, pool.length)) % pool.length]!;
}

/** Which of its kind's four this card shows tonight: its usual one, or the next not seen on this walk. */
function pickThen(t: TaleState, card: EncounterCard, passed: boolean): { pick?: number; key?: string } {
  if (OWN[card.id]) return {};
  const of = THENS[card.kind as ThenKind][side(passed)].length;
  const first = usual(card, passed, of);
  const key = (i: number): string => `${card.kind}:${side(passed)}:${i}`;
  const order = Array.from({ length: of }, (_, i) => (first + i) % of);
  const pick = order.find((i) => !(t.beats ?? []).includes(key(i))) ?? first;
  return { pick, key: key(pick) };
}

/** Successes the second beat's way needs: the steady one 1, the bold one 2. */
export const thenNeed = (index: number): number => (index === 0 ? 1 : 2);

/** The second beat's ways as a card's options, for the dice and the odds. */
export const thenCard = (card: EncounterCard, then: Then): EncounterCard => ({
  ...card, options: then.ways.map(([attr, label]) => ({ attr, label })),
});

/**
 * The second beat is a real choice (BRDC-STORY-005, Infinite 2026-12-14: 70 / 40). Its dice are
 * fixed, not the walker's attributes — with them the steady way passed 14 times in 14 — so the
 * steady way is ≈70 % (3 dice, need 1) and the bold ≈41 % (4 dice, need 2), for everyone.
 */
export const THEN_DICE = [3, 4] as const;
export const thenDice = (index: number): number => THEN_DICE[index === 0 ? 0 : 1];

/** The second beat's chance, as a whole percent. */
export const thenChance = (index: number): number => Math.round(chanceOf(thenDice(index), thenNeed(index)) * 100);

/** Only the bold way can turn up a find: each way pays its own (BRDC-STORY-005). */
export const BOLD_FIND = 0.5;

/** The first roll is done: the card turns to its second beat (called from `settle`). */
export function toThen(s: Step, card: EncounterCard, index: number, roll: Roll, events: string[], gained?: string): Step {
  const base = s.tale.current;
  const { pick, key } = pickThen(s.tale, card, roll.pass);
  const current: PendingEncounter = {
    // The first roll's own numbers stay on the card until the second beat replaces them.
    cardId: card.id, phase: 'then', diff: base?.diff ?? card.diff, optionIndex: index, events, arrived: base?.arrived ?? 0,
    faces: roll.faces, need: roll.need, successes: roll.successes, pass: roll.pass,
    ...(gained ? { gained } : {}),
    first: { pass: roll.pass, faces: roll.faces, need: roll.need, successes: roll.successes, optionIndex: index, message: roll.pass ? card.pass : card.fail, ...(pick !== undefined ? { beat: pick } : {}) },
  };
  return { ...s, tale: { ...s.tale, current, ...(key ? { beats: [...(s.tale.beats ?? []), key] } : {}) } };
}

/** Take a way in the second beat, and turn the card to its outcome. */
export function follow(t: TaleState, a: Adventurer, index: number, rng: () => number): Step {
  const p = t.current;
  const card = p ? taleCard(p.cardId) : undefined;
  const first = p?.first;
  if (!p || p.phase !== 'then' || !card || !first || index < 0 || index > 1) return { tale: t, adventurer: a };
  const then = thenOf(card, first.pass, first.beat);
  const need = thenNeed(index);
  const roll = rollTest(thenDice(index), need, 'normal', rng);
  let events = [...p.events];
  let s: Step = { tale: t, adventurer: a };
  let gained: string | undefined;
  if (first.pass) {
    if (roll.pass) {
      // A bold night is not a thin one (BRDC-FAST-005, play-test v0.40.0: one act in ten cards):
      // the bold way, early in an act, opens it a clue wider.
      const early = index === 1 && t.clues * 2 < taleActNeed(t) ? 1 : 0;
      const won = need + early;
      s = earn({ ...s, tale: { ...s.tale, clues: s.tale.clues + won, gathered: (s.tale.gathered ?? 0) + won } }, XP_TEST);
      events.push(`+${won} clue${won > 1 ? 's' : ''}${early ? ' (the bold way opens the act)' : ''}`);
      if (index === 1 && rng() < BOLD_FIND) {
        const got = grant(s.tale, s.adventurer, rng);
        s = { tale: got.tale, adventurer: got.adventurer };
        gained = got.gained;
      }
      s = actsCheck(s, rng, events);
    } else {
      s = { ...s, tale: { ...s.tale, shadow: s.tale.shadow + 1 } };
      events.push('Shadow +1.');
    }
    s = shadowCheck(s, rng, events);
  } else if (roll.pass) {
    events.push('You put it right: no harm done.');
    // The bold way back also finds the thread again.
    if (index === 1) {
      s = earn({ ...s, tale: { ...s.tale, clues: s.tale.clues + 1, gathered: (s.tale.gathered ?? 0) + 1 } }, XP_TEST);
      events.push('+1 clue');
      s = actsCheck(s, rng, events);
    }
  } else {
    // The first roll's harm lands now, as it would have.
    const missed: Roll = { faces: first.faces, successes: first.successes, need: first.need, pass: false, luck: 'normal' };
    s = settle(s, card, first.optionIndex, missed, rng, events, false, true);
    events = s.tale.current?.events ?? events;
  }
  const current: PendingEncounter = {
    cardId: card.id, phase: 'result', diff: p.diff, optionIndex: first.optionIndex, thenIndex: index,
    faces: roll.faces, need, successes: roll.successes, pass: first.pass || roll.pass,
    message: roll.pass ? then.pass : then.fail, events, arrived: p.arrived ?? 0, first,
    ...(gained ?? p.gained ? { gained: gained ?? p.gained } : {}),
  };
  return { ...s, tale: { ...s.tale, current } };
}
