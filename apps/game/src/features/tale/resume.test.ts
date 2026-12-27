import { describe, expect, it } from 'vitest';
import { chapterOf, createAdventurer } from '@es3/core';
import { AUTO_BEGIN_M, END_HOLDS_MS, QUIET_SKY, advance, create, drawNow, endWalk, freshStory, waiting, type Story } from './taleFlow.js';

/** BRDC-FAST-007, Infinite 2026-12-27: *"Jos laitan End Walk, niin peli jotenkin tuntuu alkavan alusta"*. */
const A = { lat: 61.4729, lng: 23.7258 };
const T0 = new Date(2026, 11, 26, 17).getTime();
const DAY_MS = 86_400_000;
const half = () => 0.5;
const walking = (): Story => {
  const begun = drawNow({ adventurer: createAdventurer('', 'watchman', '2026-12-26'), saved: { tale: null, walkedM: 0, prevDistanceM: 0, clockMs: 0, prevAt: T0 }, ending: null, idleFrom: 0, chronicles: [], heirloom: null }, A, T0, QUIET_SKY);
  return { ...begun, saved: { ...begun.saved, tale: { ...begun.saved.tale!, actsDone: 1, clues: 2, shadow: 3, encounters: 6 } } };
};
const fix = (distanceM: number, at: number) => ({ distanceM, at, point: A, calm: false, sky: QUIET_SKY });

describe('End the walk', () => {
  it('the same day goes on from the same act, clues and Shadow', () => {
    const ended = endWalk(walking(), T0, half);
    expect(waiting(ended, T0, QUIET_SKY)).toMatchObject({ actsDone: 1, clues: 2 });
    const on = drawNow(ended, A, T0 + 60_000, QUIET_SKY);
    expect(on.saved.tale).toMatchObject({ actsDone: 1, clues: 2, shadow: 3, encounters: 6 });
    expect(on.saved.tale!.id).toBe(walking().saved.tale!.id);
    expect([on.saved.paused, on.saved.endedAt]).toEqual([null, null]);
    expect(chapterOf(on.adventurer!).n).toBe(1);
  });

  it('stays ended on the way home; a later walk goes on by itself', () => {
    const ended = endWalk(walking(), T0, half);
    const home = advance(ended, fix(800, T0 + END_HOLDS_MS - 1000));
    expect(home.saved.tale).toBeNull();
    expect(home.adventurer!.steps).toBeGreaterThan(ended.adventurer!.steps);
    const out = advance(home, fix(800 + AUTO_BEGIN_M - 1, T0 + END_HOLDS_MS + 60_000));
    expect(out.saved.tale).toBeNull();
    expect(advance(out, fix(800 + AUTO_BEGIN_M, T0 + END_HOLDS_MS + 70_000)).saved.tale).toMatchObject({ actsDone: 1, clues: 2 });
  });

  it('the next day opens the next chapter, from its first act', () => {
    const ended = endWalk(walking(), T0, half);
    const next = drawNow(ended, A, T0 + DAY_MS, QUIET_SKY);
    expect(waiting(ended, T0 + DAY_MS, QUIET_SKY)).toBeNull();
    expect(next.saved.tale).toMatchObject({ actsDone: 0, clues: 0, chapter: 2 });
  });

  it('test mode still opens a chapter for every tale', () => {
    const next = drawNow(endWalk(walking(), T0, half), A, T0, { ...QUIET_SKY, test: true });
    expect(next.saved.tale).toMatchObject({ actsDone: 0, chapter: 2 });
  });

  it('a new walker and a new season never pick up the old tale', () => {
    const ended = endWalk(walking(), T0, half);
    expect(create(ended, '', 'watchman', T0, A, QUIET_SKY).saved.tale).toMatchObject({ actsDone: 0, clues: 0, chapter: 1 });
    expect(freshStory(ended).saved.paused).toBeNull();
    expect(endWalk(ended, T0, half)).toBe(ended);
  });
});
