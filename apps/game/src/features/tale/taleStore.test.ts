import { describe, expect, it } from 'vitest';
import { clockDelta, localDay, walkedDelta } from './taleStore.js';

describe('the tale’s own distance and clock', () => {
  it('a new run’s distance restarts at zero and counts as walked', () => {
    expect(walkedDelta(100, 160)).toBe(60);
    expect(walkedDelta(900, 40)).toBe(40);
    expect(walkedDelta(50, 50)).toBe(0);
    // A reload restores a run's 2 km in one jump, no time between: not walked again.
    expect(walkedDelta(0, 2000, 0)).toBe(30);
    expect(walkedDelta(0, 2000, -5000)).toBe(30);
    expect(walkedDelta(100, 160, 10_000)).toBe(60);
  });
  it('time never runs backwards, even when a route is played back an hour early', () => {
    expect(clockDelta(1_000, 11_000)).toBe(10_000);
    expect(clockDelta(5_000_000, 1_400_000)).toBe(0);
  });
  it('the night’s rest is counted by the local calendar day', () => {
    expect(localDay(new Date(2026, 11, 1, 23, 59).getTime())).toBe('2026-12-01');
    expect(localDay(new Date(2026, 11, 2, 0, 1).getTime())).toBe('2026-12-02');
  });
});
