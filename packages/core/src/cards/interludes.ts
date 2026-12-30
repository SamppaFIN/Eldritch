/**
 * When an interlude comes, and what an answer does (BRDC-EVENT-003). At most one a walk, and
 * most often right after something hard: a harder game (BRDC-BALANCE-001) needs its laugh.
 * No dice, no step of the Shadow. An answer may come back once, on a later walk.
 *
 * Pure: the draw takes the card's own seeded `r`.
 */
import { healMind } from './adventurer.js';
import { INTERLUDES } from './content/interludes.js';
import { actsCheck, type Step } from './tale.js';
import type { Adventurer, EncounterCard, Interlude, Small, TaleState } from './types.js';

/** Its share of cards: after a monster, a horror or a miss, and otherwise. */
export const LIGHT_AFTER_HARD = 0.3;
export const LIGHT_ELSE = 0.06;
/** Never before this many cards of a walk. */
export const LIGHT_FROM = 3;

const asCard = (i: Interlude): EncounterCard => ({
  id: i.id, kind: 'interlude', zone: 'any', diff: 1, title: i.title, text: i.text, pass: i.answers[0].said, fail: i.answers[1].said,
  options: i.answers.map((x) => ({ attr: 'composure' as const, label: x.label })),
});
export const INTERLUDE_CARDS: readonly EncounterCard[] = INTERLUDES.map(asCard);
const HARD: readonly string[] = ['monster', 'horror'];

/** The interlude that comes now, if one does. `last`: the kind of the card before. */
export function interludeFor(t: TaleState, a: Pick<Adventurer, 'laughs'>, last: string | undefined, r: () => number): EncounterCard | undefined {
  if (t.light || t.encounters < LIGHT_FROM) return undefined;
  if (r() >= (HARD.includes(last ?? '') || t.streak > 0 ? LIGHT_AFTER_HARD : LIGHT_ELSE)) return undefined;
  const fresh = INTERLUDE_CARDS.filter((c) => !(a.laughs ?? []).includes(c.id));
  const pool = fresh.length ? fresh : INTERLUDE_CARDS;
  return pool[Math.floor(r() * pool.length)];
}

/** It is on the table: remembered, so that every one comes before any comes again. */
export function noteLaugh(a: Adventurer, id: string): Adventurer {
  const seen = (a.laughs ?? []).filter((x) => x !== id);
  return { ...a, laughs: seen.length >= INTERLUDE_CARDS.length - 1 ? [id] : [...seen, id] };
}

/** Something small, given or taken. Nothing here can hurt: steps stop at none, the Shadow at zero. */
export function giveSmall(s0: Step, g: Small, rng: () => number, events: string[]): Step {
  let s = s0;
  if (g.mind) {
    const a = healMind(s.adventurer, g.mind);
    if (a.mind > s.adventurer.mind) events.push(`Mind +${a.mind - s.adventurer.mind}.`);
    s = { ...s, adventurer: a };
  }
  if (g.steps) {
    // A purse below zero is a promise (`credit.ts`): a small thing never takes it further, nor wipes it.
    const steps = Math.max(Math.min(0, s.adventurer.steps), s.adventurer.steps + g.steps);
    if (steps !== s.adventurer.steps) events.push(`${g.steps > 0 ? '+' : '−'}${Math.abs(steps - s.adventurer.steps)} steps.`);
    s = { ...s, adventurer: { ...s.adventurer, steps } };
  }
  if (g.shadow && s.tale.shadow > 0) {
    const shadow = Math.max(0, s.tale.shadow + g.shadow);
    events.push(`Shadow −${s.tale.shadow - shadow}.`);
    s = { ...s, tale: { ...s.tale, shadow } };
  }
  if (g.shake && s.tale.follower) {
    events.push('You walk alone again: the Follower is gone.');
    s = { ...s, tale: { ...s.tale, follower: false } };
  }
  if (g.mythos) {
    const mythos = (s.adventurer.mythos ?? 0) + g.mythos;
    events.push(`A Mythos card, free (${mythos} held).`);
    s = { ...s, adventurer: { ...s.adventurer, mythos } };
  }
  if (g.clue) {
    events.push(`+${g.clue} clue${g.clue === 1 ? '' : 's'}`);
    s = actsCheck({ ...s, tale: { ...s.tale, clues: s.tale.clues + g.clue, gathered: (s.tale.gathered ?? 0) + g.clue } }, rng, events);
  }
  return s;
}

/** Your answer: what they said, what it left, and what it may still bring. */
export function answerInterlude(t: TaleState, a: Adventurer, index: number, rng: () => number): Step {
  const p = t.current;
  const x = INTERLUDES.find((i) => i.id === p?.cardId)?.answers[index];
  if (!p || p.phase !== 'choose' || !x) return { tale: t, adventurer: a };
  const events: string[] = [];
  const owed = x.later ? { owed: [...(a.owed ?? []), { id: p.cardId, way: index, on: a.tales }] } : {};
  const s = giveSmall({ tale: t, adventurer: { ...a, ...owed } }, x.gives, rng, events);
  return { ...s, tale: { ...s.tale, current: { ...p, phase: 'result', optionIndex: index, pass: true, message: x.said, events } } };
}

/** An old answer comes back with the second card of a later walk: its words, and what it brings. */
export function comesBack(s: Step, rng: () => number, events: string[]): { s: Step; back?: string } {
  const due = s.tale.encounters === 2 ? (s.adventurer.owed ?? []).find((o) => o.on < s.adventurer.tales) : undefined;
  if (!due) return { s };
  const rest = { ...s, adventurer: { ...s.adventurer, owed: s.adventurer.owed!.filter((o) => o !== due) } };
  const later = INTERLUDES.find((i) => i.id === due.id)?.answers[due.way]?.later;
  return later ? { s: giveSmall(rest, later.gives, rng, events), back: later.text } : { s: rest };
}
