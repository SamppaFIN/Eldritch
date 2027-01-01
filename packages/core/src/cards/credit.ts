/**
 * A card taken for steps (BRDC-STEPCOIN-003, Infinite 2026-12-30: *"se maksaa aina 750 askelta.
 * Ja jos menee miinukselle, niin käyttäjä sitten lupaa, että hän myöhemmin maksaa se askelilla"*).
 *
 * The price is always the same, whether the purse holds it or not. Below zero the purse is a
 * promise: nothing else can be bought, and every step walked pays it back first.
 */
import type { Step } from './tale.js';
import type { Adventurer } from './types.js';

export const TAKE_STEPS = 750;

/** Steps promised and not yet walked. */
export const owedSteps = (a: Pick<Adventurer, 'steps'>): number => Math.max(0, -a.steps);
/** What would be owed once another card is taken: none when the purse holds the price. */
export const owedAfter = (a: Pick<Adventurer, 'steps'>): number => Math.max(0, TAKE_STEPS - a.steps);

/** The price of the card just dealt, paid or promised, and said on the card. */
export function payForCard(s: Step): Step {
  const adventurer = { ...s.adventurer, steps: s.adventurer.steps - TAKE_STEPS };
  const cur = s.tale.current;
  if (!cur) return { ...s, adventurer };
  const owed = owedSteps(adventurer);
  const line = `−${TAKE_STEPS} steps: you bought this card.${owed ? ` You have promised to walk ${owed.toLocaleString('en-GB')}.` : ''}`;
  const events = [...cur.events, line];
  return { adventurer, tale: { ...s.tale, current: { ...cur, events, ...(cur.phase === 'choose' ? { arrived: events.length } : {}) } } };
}
