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

describe('the pocket’s stack ends with its walk (Infinite 2026-12-15)', () => {
  it('a save with no tale loads with no stacked cards', async () => {
    const { loadTale, saveTale } = await import('./taleStore.js');
    const store = new Map<string, string>();
    Object.assign(globalThis, { localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) } });
    saveTale({ ...loadTale(0, 0, 't1:'), tale: null, queue: [{ cardId: 'ghoul', at: 0 } as never] }, 't1:');
    expect(loadTale(0, 0, 't1:').queue).toEqual([]);
    // …while a tale still running keeps its stack.
    const { beginTale } = await import('@es3/core');
    const tale = beginTale({ cls: 'medium', seed: 's', day: '2026-12-15', zone: 'northern', fast: true, now: 0, distanceM: 0 });
    saveTale({ ...loadTale(0, 0, 't1:'), tale, queue: [{ cardId: 'ghoul', at: 0 } as never] }, 't1:');
    expect(loadTale(0, 0, 't1:').queue).toHaveLength(1);
  });
});
