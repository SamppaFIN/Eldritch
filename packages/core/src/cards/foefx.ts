/**
 * What the town's ten monsters do to a fight (BRDC-MONSTER-002): one rule each, in one place.
 * The words are in `ways.ts` (`SPECIAL_TEXT`), the round itself in `combat.ts`.
 *
 * Pure.
 */
import { hurt, type Step } from './tale.js';
import type { Foe, PendingEncounter } from './types.js';

type Fight = NonNullable<PendingEncounter['fight']>;

/** Steps the toll takes in place of a point of Mind. */
export const TOLL_STEPS = 300;

/** What a blow of it costs this round. `landed`: the hits you landed in it. */
export function mightNow(foe: Foe, f: Pick<Fight, 'round'> | undefined, landed = 0): number {
  if (foe.special === 'grows') return foe.might + (f?.round ?? 1) - 1;
  if (foe.special === 'mirrors') return landed;
  if (foe.special === 'polite' && (f?.round ?? 1) === 1) return 0;
  return foe.might;
}

/** The heaviest blow it could land this round, for the warning (`peril.ts`). */
export const worstBlow = (foe: Foe, f?: Pick<Fight, 'round'>): number => (foe.special === 'mirrors' ? 3 : mightNow(foe, f));

/** Its might in the words of the card's own line. */
export const mightText = (foe: Foe, f?: Pick<Fight, 'round'>): string => (foe.special === 'mirrors' ? 'yours' : String(foe.special === 'polite' ? foe.might : mightNow(foe, f)));

/** A fight with it lasts this many rounds. */
export const roundsOf = (foe: Foe, rounds: number): number => (foe.special === 'passes' ? 1 : rounds);

/** It walks after you when you lose. Fog lifts, and the tram has a timetable. */
export const follows = (foe: Foe): boolean => foe.special !== 'mist' && foe.special !== 'passes';

/** Its blow lands: Mind, or steps for the one that takes a toll, or a clue for the one that steals. */
export function strike(s: Step, foe: Foe, might: number, rng: () => number, events: string[], source: string): Step {
  if (might < 1) return s;
  if (foe.special === 'toll' && s.adventurer.steps >= TOLL_STEPS) {
    events.push(`It takes the toll: −${TOLL_STEPS} steps, and your Mind is your own.`);
    return { ...s, adventurer: { ...s.adventurer, steps: s.adventurer.steps - TOLL_STEPS } };
  }
  if (foe.special === 'thief' && s.tale.clues > 0) {
    events.push('It picks your pocket: −1 clue, and your Mind is your own.');
    return { ...s, tale: { ...s.tale, clues: s.tale.clues - 1 } };
  }
  return hurt(s, might, rng, events, source);
}

/** The end of a round it is still standing after: what it does without a blow. */
export function roundEnds(s: Step, foe: Foe, f: Fight, landed: number, events: string[]): { s: Step; f: Fight } {
  if (foe.special === 'mends' && !landed && f.wounds > 0) {
    events.push('It pulls itself together: one hit undone.');
    return { s, f: { ...f, wounds: f.wounds - 1 } };
  }
  if (foe.special === 'burns') {
    events.push('It burns a little lower: 1 hit.');
    return { s, f: { ...f, wounds: f.wounds + 1 } };
  }
  if (foe.special === 'patient') {
    events.push('The evening moves up one place: Shadow +1.');
    return { s: { ...s, tale: { ...s.tale, shadow: s.tale.shadow + 1 } }, f };
  }
  return { s, f };
}
