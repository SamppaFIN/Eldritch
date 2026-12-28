/**
 * Death is hard, and seen coming (BRDC-BALANCE-001, Infinite 2026-12-26: the model *"on
 * luonteeltaan vaikea peli ja siinä kuolee usein"*). A story ends when the mind breaks once too
 * often; this file says when the next break would be that one, and what could cause it now.
 *
 * Pure.
 */
import { HORROR_FLIP, INSANITY_END } from './adventurer.js';
import { horrorCap, taleShadowThreshold } from './tale.js';
import { worstBlow } from './foefx.js';
import { foeOf } from './ways.js';
import type { Adventurer, EncounterCard, TaleState } from './types.js';

/** One more Horror would end the story: the last card before the last madness. */
export const lastNerve = (a: Pick<Adventurer, 'horror' | 'insanity' | 'ended'>): boolean =>
  !a.ended && a.insanity >= INSANITY_END - 1 && a.horror >= HORROR_FLIP - 1;

/** The most Mind a miss on this card could cost before the next choice. */
export function worstMiss(t: Pick<TaleState, 'shadow' | 'cls' | 'relics' | 'cycle' | 'current'>, card: Pick<EncounterCard, 'kind' | 'foe'>): number {
  if (card.kind === 'find') return 0;
  const own = card.kind === 'monster' ? worstBlow(foeOf(card), t.current?.fight) : card.kind === 'scene' ? 1 : 2;
  // A miss moves the Shadow by one, the bold way by two; if that turns it, it costs a Mind too.
  return own + (t.shadow + 2 >= taleShadowThreshold(t) ? 1 : 0);
}

/** `now`: a miss on this card can end the story. `near`: the next break will. */
export type Peril = 'now' | 'near' | null;

export function perilOf(t: TaleState, a: Adventurer, card: Pick<EncounterCard, 'kind' | 'foe'>): Peril {
  // A walk takes at most two Horrors, one in the first chapters; past them the mind bends but does not break.
  if (!lastNerve(a) || t.horrorThisTale >= horrorCap(t)) return null;
  return a.mind <= worstMiss(t, card) ? 'now' : 'near';
}

/** What ending the walk now would cost: the Shadow leads, and its win is a Horror. */
export function endCost(t: Pick<TaleState, 'agendas' | 'actsDone' | 'horrorThisTale' | 'bossBeaten' | 'settled' | 'chapter' | 'cycle'>, a: Adventurer): 'horror' | 'story' | null {
  if (t.bossBeaten || t.settled?.lost || t.agendas <= t.actsDone || t.horrorThisTale >= horrorCap(t)) return null;
  return lastNerve(a) ? 'story' : 'horror';
}
