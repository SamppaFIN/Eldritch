import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { GameRepository, Season } from '@es3/core';

const posted = vi.hoisted(() => ({ clues: [] as number[], strikes: [] as number[] }));
vi.mock('../../data/season.js', () => ({
  postClues: async (_realm: string, n: number) => (posted.clues.push(n), true),
  postStrike: async (_realm: string, n: number) => (posted.strikes.push(n), true),
}));

const store = new Map<string, string>();
vi.stubGlobal('localStorage', {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k),
  key: (i: number) => [...store.keys()][i] ?? null,
  get length() {
    return store.size;
  },
});

const { addClues, sendTale } = await import('./seasonLink.js');

const season = (over: Partial<Season> = {}): Season =>
  ({ n: 4, name: 'S4', seed: 's4', phase: 'open', opensAt: 0, doom: 0, bossHp: 0, bossMaxHp: 0, ruleset: 'cards', ...over }) as Season;

function realm() {
  let unsent = 0;
  const repo = {
    getProfile: async () => ({ id: 'r1' }),
    reckoning: {
      land: async (d: number) => void (unsent += d),
      ledger: async () => ({ unsent, dealt: 0, readyAt: null }),
      sent: async (d: number) => void (unsent -= d),
    },
  };
  return { repo: repo as unknown as GameRepository, unsent: () => unsent };
}

describe('a tale’s part in the season (BRDC-MYSTERY-001, BRDC-DOOM-004)', () => {
  beforeEach(() => {
    posted.clues.length = 0;
    posted.strikes.length = 0;
    store.clear();
  });

  it('the season’s clues are a running total, reset by a new season', () => {
    expect(addClues(null, 4, 3)).toEqual({ n: 4, clues: 3 });
    expect(addClues({ n: 4, clues: 3 }, 4, 2)).toEqual({ n: 4, clues: 5 });
    expect(addClues({ n: 3, clues: 40 }, 4, 2)).toEqual({ n: 4, clues: 2 });
  });

  it('sends clues while open, and blows only in the Reckoning', async () => {
    const r = realm();
    await sendTale(r.repo, season(), 3, 500);
    await sendTale(r.repo, season(), 2, 0);
    expect(posted.clues).toEqual([3, 5]);
    expect(posted.strikes).toEqual([]);
    await sendTale(r.repo, season({ phase: 'reckoning' }), 0, 600);
    expect(posted.strikes).toEqual([600]);
    expect(r.unsent()).toBe(0);
  });

  it('nothing leaves for an old-rules season, a sealed one, or without a realm', async () => {
    const r = realm();
    await sendTale(r.repo, season({ ruleset: 'civ' }), 3, 300);
    await sendTale(r.repo, season({ phase: 'sealed' }), 3, 300);
    await sendTale(null, season(), 3, 300);
    expect(posted.clues).toEqual([]);
    expect(posted.strikes).toEqual([]);
  });
});
