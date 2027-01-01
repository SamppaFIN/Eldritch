import { describe, expect, it } from 'vitest';
import { createAdventurer } from './adventurer.js';
import { TAKE_STEPS, owedAfter, owedSteps, payForCard } from './credit.js';
import { giveSmall } from './interludes.js';
import { addSteps, beginTale, canMythos } from './tale.js';
import { walkOf } from './pace.js';
import type { Adventurer, TaleState } from './types.js';

/** BRDC-STEPCOIN-003: a card for 750 steps, always, on a promise when the purse is short. */
const hero = (steps: number): Adventurer => ({ ...createAdventurer('', 'watchman', 'd'), steps });
const table = (phase: 'choose' | 'result' = 'choose'): TaleState => ({
  ...beginTale({ cls: 'watchman', seed: 's', day: 'd', zone: 'northern', fast: true, now: 0, distanceM: 0, chapter: 1 }),
  current: { cardId: 'ticket-stub', phase, diff: 1, events: ['The Follower catches up.'] },
});

describe('a card taken for steps', () => {
  it('costs the same with a full purse, an empty one and one already below zero', () => {
    expect(TAKE_STEPS).toBe(750);
    for (const steps of [2000, 750, 200, 0, -400]) expect(payForCard({ tale: table(), adventurer: hero(steps) }).adventurer.steps).toBe(steps - 750);
  });
  it('knows what would be owed before it is taken', () => {
    expect([2000, 750, 200, 0, -400].map((steps) => owedAfter({ steps }))).toEqual([0, 0, 550, 750, 1150]);
    expect([owedSteps({ steps: 10 }), owedSteps({ steps: -10 })]).toEqual([0, 10]);
  });
  it('the card says the price, and the promise only when there is one', () => {
    const paid = payForCard({ tale: table(), adventurer: hero(800) }).tale.current!;
    expect(paid.events).toEqual(['The Follower catches up.', '−750 steps: you bought this card.']);
    expect(paid.arrived).toBe(2);
    const owed = payForCard({ tale: table('result'), adventurer: hero(-400) }).tale.current!;
    expect(owed.events[1]).toBe('−750 steps: you bought this card. You have promised to walk 1,150.');
    expect(owed.arrived).toBeUndefined();
  });
  it('walking pays it back, and until then nothing else can be bought', () => {
    const owing = hero(-500);
    expect(canMythos({ fast: true }, owing)).toBe(false);
    expect(addSteps(owing, 300).steps).toBe(-100);
    expect(addSteps(owing, 750).steps).toBe(500);
  });
  it('a small gift eases the promise and never wipes it; a small price never deepens it', () => {
    const small = (steps: number, gives: number) => giveSmall({ tale: table(), adventurer: hero(steps) }, { steps: gives }, () => 0, []).adventurer.steps;
    expect([small(-500, 150), small(-500, -200), small(50, -200), small(500, -200)]).toEqual([-350, -500, 0, 300]);
  });
  it('says how far a promise is to walk', () => {
    expect([walkOf(500), walkOf(750), walkOf(3900)]).toEqual(['380 m', '570 m', '2.9 km']);
  });
});
