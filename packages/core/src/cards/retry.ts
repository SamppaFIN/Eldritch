/**
 * Go back to a card you failed tonight (Infinite 2026-12-11: *"kartalta pääsee näkemään
 * kohtaamiskortin kokonaan … clue napeilla voi sit ostaa vaikka rerolleja jälkikäteen"*).
 *
 * From the map or the Journal, a failed test from this walk can be tried again for
 * {@link RETRY_COST} clues: the same way, fresh dice. A pass pays as the card pays (clues,
 * a find, an act). A miss costs only the clues: the harm was already taken. Monsters are
 * not met twice, and finds have nothing to fail. The card on the table is left as it is.
 *
 * Pure.
 */
import { rollTest, type Roll } from '../rules/investigator.js';
import { optionDice, settle, taleCard, type Step } from './tale.js';
import { optionNeed } from './deals.js';
import { isBoss } from './bosses.js';
import type { Adventurer, TaleState } from './types.js';

export const RETRY_COST = 2;

export interface PastCard {
  cardId: string;
  /** The way taken the first time. */
  way: number;
  /** The test's difficulty the first time; the card's own if not noted. */
  diff?: number;
}

/** Why a past card cannot be tried again, or `null` if it can. */
export function retryBlock(t: TaleState | null, past: PastCard): string | null {
  const card = taleCard(past.cardId);
  if (!t) return 'Only during a walk.';
  if (!card || card.kind === 'monster' || card.kind === 'find' || !card.options[past.way]) return 'This one cannot be tried again.';
  const p = t.current;
  if (p && p.phase !== 'result') return 'Finish the card in front of you first.';
  if (t.offer) return 'Choose your reward first.';
  if (t.clues < RETRY_COST) return `Needs ${RETRY_COST} clues.`;
  return null;
}

export interface Retried {
  step: Step;
  roll: Roll;
  message: string;
  events: string[];
  gained?: string;
}

/** Try a past card again; `null` if {@link retryBlock} says no. */
export function retryPast(t: TaleState, a: Adventurer, past: PastCard, rng: () => number): Retried | null {
  if (retryBlock(t, past)) return null;
  const card = taleCard(past.cardId)!;
  const diff = past.diff ?? card.diff;
  const events = [`−${RETRY_COST} clues: you go back to it.`];
  const paid: TaleState = { ...t, clues: t.clues - RETRY_COST };
  const roll = rollTest(optionDice(paid, a, card, past.way), optionNeed(card, past.way, diff), 'normal', rng);
  const held = t.current;
  if (!roll.pass) {
    events.push('Not this time either.');
    return { step: { tale: paid, adventurer: a }, roll, message: card.fail, events };
  }
  const table: TaleState = { ...paid, current: { cardId: card.id, phase: 'choose', diff, events: [], arrived: 0 } };
  const s = settle({ tale: table, adventurer: a }, card, past.way, roll, rng, events, false, true);
  const out = s.tale.current;
  // A find from a gate is kept as found: there is no card on the table to swap it from.
  const { offer: _swap, ...after } = s.tale;
  return {
    step: { ...s, tale: { ...after, current: held } },
    roll,
    message: card.pass,
    events: out?.events ?? events,
    ...(out?.gained ? { gained: out.gained } : {}),
  };
}

/**
 * Play a failed card again, whole (Infinite 2026-12-11: *"se mahku avata epäonnistuneet
 * kortit 750 askelella ja pelata kortti uusiksi"*): for {@link REPLAY_STEPS} steps the card
 * goes back on the table at its first choice, and plays out as any card does — both beats,
 * its reward and its harm. `replayOf` names the Journal entry it settles.
 */
export const REPLAY_STEPS = 750;

export function replayBlock(t: TaleState | null, a: Adventurer, past: PastCard): string | null {
  const card = taleCard(past.cardId);
  if (!t) return 'Only during a walk.';
  if (!card || card.kind === 'find' || card.options.length === 0 || isBoss(card.id)) return 'This one cannot be played again.';
  const p = t.current;
  if (p && p.phase !== 'result') return 'Finish the card in front of you first.';
  if (t.offer) return 'Choose your reward first.';
  if (a.steps < REPLAY_STEPS) return `Needs ${REPLAY_STEPS} steps.`;
  return null;
}

export function replayPast(t: TaleState, a: Adventurer, past: PastCard & { key: string }): Step | null {
  if (replayBlock(t, a, past)) return null;
  const card = taleCard(past.cardId)!;
  const events = [`−${REPLAY_STEPS} steps: you walk back to it.`];
  return {
    adventurer: { ...a, steps: a.steps - REPLAY_STEPS },
    tale: { ...t, current: { cardId: card.id, phase: 'choose', diff: past.diff ?? card.diff, events, arrived: events.length, replayOf: past.key } },
  };
}
