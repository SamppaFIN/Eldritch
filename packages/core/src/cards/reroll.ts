/** After the roll, before it settles: a clue for one die, keep the miss, or a calling's reroll. */
import { classOf } from './classes.js';
import { settle, taleCard } from './tale.js';
import type { Roll } from '../rules/investigator.js';
import type { Adventurer, TaleState } from './types.js';
import type { Step } from './tale.js';

/** Short by one: spend a clue and roll the first failed die again. */
export function rerollWithClue(t: TaleState, a: Adventurer, rng: () => number): Step {
  const p = t.current;
  const card = p ? taleCard(p.cardId) : undefined;
  if (!p || p.phase !== 'rolled' || !card || !p.faces || p.need === undefined || t.clues < 1) return { tale: t, adventurer: a };
  const i = p.faces.findIndex((f) => f < 5);
  const faces = p.faces.map((f, j) => (j === i ? 1 + Math.floor(rng() * 6) : f));
  const successes = faces.filter((f) => f >= 5).length;
  const roll: Roll = { faces, successes, need: p.need, pass: successes >= p.need, luck: 'normal' };
  return settle({ tale: { ...t, clues: t.clues - 1 }, adventurer: a }, card, p.optionIndex ?? 0, roll, rng, [...p.events, '−1 clue (the reroll).'], false);
}

/** Short by one, and keep the clue. */
export function acceptRoll(t: TaleState, a: Adventurer, rng: () => number): Step {
  const p = t.current;
  const card = p ? taleCard(p.cardId) : undefined;
  if (!p || p.phase !== 'rolled' || !card || !p.faces || p.need === undefined) return { tale: t, adventurer: a };
  const roll: Roll = { faces: p.faces, successes: p.successes ?? 0, need: p.need, pass: false, luck: 'normal' };
  return settle({ tale: t, adventurer: a }, card, p.optionIndex ?? 0, roll, rng, [...p.events], false);
}

/** The Librarian's Cross-Reference: once a walk, every failed die of an Attention test again. */
export function crossReference(t: TaleState, a: Adventurer, rng: () => number): Step {
  const p = t.current;
  const card = p ? taleCard(p.cardId) : undefined;
  if (!p || p.phase !== 'rolled' || !p.canAbility || !card || !p.faces || p.need === undefined) return { tale: t, adventurer: a };
  const faces = p.faces.map((f) => (f >= 5 ? f : 1 + Math.floor(rng() * 6)));
  const successes = faces.filter((f) => f >= 5).length;
  const roll: Roll = { faces, successes, need: p.need, pass: successes >= p.need, luck: 'normal' };
  const events = [...p.events, `${classOf(t.cls).ability.name}: every failed die rolled again.`];
  return settle({ tale: { ...t, abilityUsed: true }, adventurer: a }, card, p.optionIndex ?? 0, roll, rng, events, false);
}

