import { describe, expect, it } from 'vitest';
import { createAdventurer } from '@es3/core';
import { QUIET_SKY, advance, create, drawNow, freshStory, retire, takeCard, type Story } from './taleFlow.js';

/** BRDC-STEPCOIN-003, Infinite 2026-12-30: *"se maksaa aina 750 askelta … hän myöhemmin maksaa se askelilla"*. */
const A = { lat: 61.4729, lng: 23.7258 };
const T0 = new Date(2026, 11, 30, 17).getTime();
const idle = (steps: number): Story => ({
  adventurer: { ...createAdventurer('', 'watchman', '2026-12-30'), steps },
  saved: { tale: null, walkedM: 0, prevDistanceM: 0, clockMs: 0, prevAt: T0 }, ending: null, idleFrom: 0, chronicles: [], heirloom: null,
});
const walking = (steps: number): Story => drawNow(idle(steps), A, T0, QUIET_SKY);

describe('take a card', () => {
  it('deals the next card without a step walked, and takes 750', () => {
    const s = takeCard(walking(1000), A, T0, QUIET_SKY);
    expect(s.saved.tale!.encounters).toBe(1);
    expect(s.saved.tale!.current).toBeTruthy();
    expect(s.saved.journal).toHaveLength(1);
    expect(s.adventurer!.steps).toBe(250);
  });
  it('goes below zero, and the walk pays it back', () => {
    const s = takeCard(walking(100), A, T0, QUIET_SKY);
    expect(s.adventurer!.steps).toBe(-650);
    expect(advance(s, { distanceM: 300, at: T0 + 240_000, point: A, calm: false, sky: QUIET_SKY }).adventurer!.steps).toBe(-250);
  });
  it('costs nothing when no card can come: one on the table, or no walk', () => {
    const open = takeCard(walking(1000), A, T0, QUIET_SKY);
    expect(takeCard(open, A, T0, QUIET_SKY)).toBe(open);
    const none = idle(1000);
    expect(takeCard(none, A, T0, QUIET_SKY)).toBe(none);
  });
  it('a promise outlives the walker who made it, but not the season', () => {
    const s = walking(-650);
    const told = retire({ ...s, adventurer: { ...s.adventurer!, ended: 'told' as never } }, undefined, T0);
    const heir = create(told, '', 'librarian', T0, A, QUIET_SKY);
    expect(heir.adventurer!.steps).toBe(-650);
    expect(heir.saved.owed).toBe(0);
    expect(create(freshStory(told), '', 'librarian', T0, A, QUIET_SKY).adventurer!.steps).toBe(0);
  });
});
