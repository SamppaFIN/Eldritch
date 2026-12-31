import { describe, expect, it } from 'vitest';
import { chapterOf, createAdventurer } from '@es3/core';
import { NIGHT_MS, QUIET_SKY, advance, drawNow, endWalk, nightfall, takeCard, type Story } from './taleFlow.js';

/** BRDC-FAST-008, Infinite 2026-12-31: *"Mä en nyt pääse omasta mielestä eteenpäin"*. */
const A = { lat: 61.4729, lng: 23.7258 };
const EVENING = new Date(2026, 11, 30, 21).getTime();
const MORNING = new Date(2026, 11, 31, 9).getTime();
const half = () => 0.5;
const begun = (at = EVENING): Story => drawNow({
  adventurer: createAdventurer('', 'watchman', '2026-12-30'), saved: { tale: null, walkedM: 0, prevDistanceM: 0, clockMs: 0, prevAt: at }, ending: null, idleFrom: 0, chronicles: [], heirloom: null,
}, A, at, QUIET_SKY);
/** Left open in the evening, in the middle of act 3. */
const left = (over: object = {}): Story => {
  const s = begun();
  return { ...s, saved: { ...s.saved, tale: { ...s.saved.tale!, encounters: 9, actsDone: 2, clues: 1, ...over } } };
};
const fix = (distanceM: number, at: number) => ({ distanceM, at, point: A, calm: false, sky: QUIET_SKY });

describe('a walk nobody ended', () => {
  it('ends with its night, and the next chapter opens', () => {
    const s = nightfall(left(), MORNING, half);
    expect(s.saved.tale).toBeNull();
    expect(s.overnight).toBe(true);
    expect(s.ending!.verdict).toMatch(/^2 acts/);
    expect(s.adventurer!.lastNight!.day).toBe('2026-12-30');
    expect(s.saved.days).toHaveLength(1);
    const next = drawNow(s, A, MORNING, QUIET_SKY);
    expect(next.saved.tale).toMatchObject({ chapter: 2, actsDone: 0, clues: 0 });
    expect(chapterOf(next.adventurer!).n).toBe(2);
  });
  it('a walk over midnight is one walk, and so is a late one gone on with', () => {
    const late = { ...left(), saved: { ...left().saved, seenAt: new Date(2026, 11, 30, 23, 50).getTime() } };
    expect(nightfall(late, new Date(2026, 11, 31, 0, 20).getTime())).toBe(late);
    expect(nightfall(left(), EVENING + NIGHT_MS - 1)).toEqual(left());
  });
  it('the same day never ends by itself', () => {
    const s = begun(new Date(2026, 11, 30, 8).getTime());
    const lunch = { ...s, saved: { ...s.saved, tale: { ...s.saved.tale!, encounters: 4 } } };
    expect(nightfall(lunch, EVENING)).toBe(lunch);
  });
  it('a card on the table is played first, however far one walks meanwhile', () => {
    const open = left({ current: { cardId: 'ticket-stub', phase: 'choose', diff: 1, events: [] } });
    expect(nightfall(open, MORNING)).toBe(open);
    const walked = advance(open, fix(400, MORNING));
    expect(walked.saved.tale!.current).toBeTruthy();
    const closed = { ...walked, saved: { ...walked.saved, tale: { ...walked.saved.tale!, current: null } } };
    expect(nightfall(closed, MORNING + 60_000, half).overnight).toBe(true);
  });
  it('a tale that met no card is not told: its chapter begins again', () => {
    const s = nightfall(begun(), MORNING);
    expect([s.saved.tale, s.ending, s.adventurer!.tales]).toEqual([null, null, 0]);
    expect(drawNow(s, A, MORNING, QUIET_SKY).saved.tale).toMatchObject({ chapter: 1 });
  });
  it('the morning’s first steps begin the new day by themselves', () => {
    const s = advance(left(), fix(60, MORNING));
    expect(s.overnight).toBe(true);
    expect(s.saved.tale).toMatchObject({ chapter: 2, encounters: 0 });
  });
  it('a card asked for in the morning is not dealt, or paid, into yesterday', () => {
    const s = takeCard({ ...left(), adventurer: { ...left().adventurer!, steps: 900 } }, A, MORNING, QUIET_SKY);
    expect([s.saved.tale, s.overnight, s.adventurer!.steps]).toEqual([null, true, 900]);
  });
  it('a walk ended by hand is not called the night’s', () => {
    expect(endWalk(left(), EVENING, half).overnight).toBe(false);
  });
});
