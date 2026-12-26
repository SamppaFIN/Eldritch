import { describe, expect, it } from 'vitest';
import { OVERNIGHT_MIND, createAdventurer } from '@es3/core';
import type { LatLng } from '@es3/core';
import { DEMO_ORDER, WALK_MS, demoOrder, demoRoute, nextSpeed, pointAlong, routeLength, stepDemo } from './demoWalk.js';
import { SIGIL_ACCENT, sigil, type SigilKind } from './sigil.js';
import { AUTO_BEGIN_M, QUIET_SKY, advance, create, drawNow, freshStory, retire, type Sky, type Story } from './taleFlow.js';
import { skyOf } from './useTale.js';

const A: LatLng = { lat: 61.4729, lng: 23.7258 };
const B: LatLng = { lat: 61.4738, lng: 23.7258 }; // ≈ 100 m north

describe('sigils (BRDC-ART-009)', () => {
  it('every kind draws a figure, the same card always the same one', () => {
    for (const kind of Object.keys(SIGIL_ACCENT) as SigilKind[]) {
      const d = sigil(kind, 'ticket-stub');
      expect(d.startsWith('M'), kind).toBe(true);
      expect(sigil(kind, 'ticket-stub')).toBe(d);
    }
    expect(sigil('scene', 'a')).not.toBe(sigil('scene', 'b'));
  });
});

describe('the demo walk', () => {
  it('threads the landmarks in walking order, skipping any not on this map', () => {
    const sites = [...DEMO_ORDER].reverse().map((id, i) => ({ id, at: { lat: A.lat + i / 1000, lng: A.lng } }));
    expect(demoRoute(sites)).toHaveLength(DEMO_ORDER.length);
    expect(demoRoute(sites)[0]).toEqual(sites.find((s) => s.id === DEMO_ORDER[0])?.at);
    expect(demoRoute([{ id: 'statue', at: A }, { id: 'elsewhere', at: B }])).toEqual([A]);
  });

  it('shuffles the lap past its introduction, never two finds in a row (BRDC-S4-004)', () => {
    const finds = new Set(['healing-shrine', 'staff', 'trinket', 'sanity-shrine', 'wisdom']);
    const orders = ['a', 'b', 'c', 'd'].map(demoOrder);
    for (const o of orders) {
      expect(o.slice(0, 2)).toEqual(['statue', 'healing-shrine']);
      expect([...o].sort()).toEqual([...DEMO_ORDER].sort());
      for (let i = 3; i < o.length; i++) expect(finds.has(o[i]!) && finds.has(o[i - 1]!)).toBe(false);
    }
    expect(new Set(orders.map((o) => o.join())).size).toBeGreaterThan(1);
  });
  it('walks the line, and the ends hold', () => {
    const total = routeLength([A, B]);
    expect(total).toBeGreaterThan(95);
    expect(pointAlong([], 5)).toBeNull();
    expect(pointAlong([A, B], -3)).toEqual(A);
    expect(pointAlong([A, B], total * 2)).toEqual(B);
    expect(pointAlong([A, B], total / 2)?.lat).toBeCloseTo((A.lat + B.lat) / 2, 6);
    expect(pointAlong([A, A, B], 0)).toEqual(A);
  });
  it('steps at a walker’s pace times the speed, and stands still when held', () => {
    const s = { m: 0, at: 0, speed: 8, paused: false };
    expect(stepDemo(s, false, 1000, 250)).toEqual({ ...s, m: WALK_MS * 8 * 0.25, at: 2000 });
    expect(stepDemo(s, true, 1000)).toBe(s);
    expect(stepDemo({ ...s, paused: true }, false, 1000)).toEqual({ ...s, paused: true });
    expect(stepDemo({ ...s, m: 1000 }, false, 1000).m).toBe(1000);
    expect(stepDemo({ ...s, m: 999.9 }, false, 1000).m).toBe(1000);
    expect([nextSpeed(8), nextSpeed(16), nextSpeed(4), nextSpeed(3)]).toEqual([16, 4, 8, 8]);
  });
});

describe('the tale between fixes', () => {
  const story = (over: Partial<Story> = {}): Story => ({
    adventurer: createAdventurer('', 'watchman', '2026-12-02'),
    saved: { tale: null, walkedM: 0, prevDistanceM: 0, clockMs: 0, prevAt: 0 },
    ending: null,
    idleFrom: 0,
    chronicles: [],
    heirloom: null,
    ...over,
  });
  const fix = (distanceM: number, at: number, sky: Sky = QUIET_SKY) => ({ distanceM, at, point: A, calm: false, sky });

  it('a tale begins by itself after 20 m, and not before', () => {
    expect(advance(story(), fix(AUTO_BEGIN_M - 1, 10_000)).saved.tale).toBeNull();
    const s = advance(story(), fix(AUTO_BEGIN_M, 10_000));
    expect(s.saved.tale?.encounters).toBe(0);
    expect(s.saved.walkedM).toBe(AUTO_BEGIN_M);
    expect(advance(s, fix(AUTO_BEGIN_M, 10_000))).toBe(s);
  });

  it('“next card” deals one now, at most one at a time', () => {
    const begun = drawNow(story(), A, Date.UTC(2026, 11, 2), QUIET_SKY);
    expect(begun.saved.tale?.encounters).toBe(0);
    const dealt = drawNow(begun, A, Date.UTC(2026, 11, 2), QUIET_SKY);
    expect(dealt.saved.tale?.encounters).toBe(1);
    expect(dealt.saved.tale?.current).not.toBeNull();
    expect(drawNow(dealt, A, Date.UTC(2026, 11, 2), QUIET_SKY)).toBe(dealt);
    expect(drawNow(begun, null, Date.UTC(2026, 11, 2), QUIET_SKY).saved.tale?.encounters).toBe(1);
    expect(drawNow(story({ adventurer: null }), A, 0, QUIET_SKY).saved.tale).toBeNull();
  });

  it('remembers the road walked, by day', () => {
    const s = advance(story(), fix(30, Date.UTC(2026, 11, 2, 12)));
    expect(Object.values(s.saved.memory ?? {}).flat()).toHaveLength(1);
    expect(advance(s, fix(30, Date.UTC(2026, 11, 2, 12, 1))).saved.memory).toEqual(s.saved.memory);
  });

  it('a winter Reckoning opens with the Ancient One awake and the aurora counted', () => {
    const sky: Sky = { seed: 's4', doom: 0, winter: true, reckoning: true };
    const t = advance(story(), fix(AUTO_BEGIN_M, Date.UTC(2026, 11, 2), sky)).saved.tale!;
    expect(t.reckoning).toBe(true);
    expect(t.prelude).toBe('it-is-awake');
  });

  it('a new day rests the walker when the next tale opens', () => {
    const tired = story({ adventurer: { ...createAdventurer('', 'watchman', '2026-12-02'), mind: 2, restDay: '2026-12-01' } });
    expect(drawNow(tired, A, new Date(2026, 11, 2, 12).getTime(), QUIET_SKY).adventurer?.mind).toBe(2 + OVERNIGHT_MIND - 1); // Day Sleeper
  });
});

describe('a story told (SEASON4-RULES §4)', () => {
  const base: Story = {
    adventurer: { ...createAdventurer('Mara', 'dockworker', '2026-12-01'), items: ['crowbar', 'ice-pick'], ended: true, insanity: 5, tales: 12 },
    saved: { tale: null, walkedM: 900, prevDistanceM: 0, clockMs: 0, prevAt: 0 },
    ending: null, idleFrom: 0, chronicles: [], heirloom: null,
  };
  it('goes to the Chronicles and hands one item to the next adventurer', () => {
    const told = retire(base, 'ice-pick', Date.UTC(2026, 11, 20, 12));
    expect(told.adventurer).toBeNull();
    expect(told.chronicles[0]).toMatchObject({ name: 'Mara', tales: 12, passed: 'ice-pick', ended: '2026-12-20' });
    expect(told.heirloom).toBe('ice-pick');
    expect(told.idleFrom).toBe(900);
    const next = create(told, '', 'medium', Date.UTC(2026, 11, 20, 13), A, QUIET_SKY);
    expect(next.adventurer?.items).toEqual(['ice-pick']);
    expect(next.adventurer?.heirloom).toBe('ice-pick');
    expect(next.heirloom).toBeNull();
    expect(next.saved.tale).not.toBeNull();
  });
  it('a new cards season starts everyone from the beginning; the walk carries on (BRDC-SEASON-009)', () => {
    const told = retire(base, 'ice-pick', 0);
    const fresh = freshStory({ ...told, saved: { ...told.saved, memory: { '2026-12-01': ['x'] } } });
    expect(fresh).toMatchObject({ adventurer: null, ending: null, chronicles: [], heirloom: null, idleFrom: 900 });
    expect(fresh.saved).toMatchObject({ tale: null, walkedM: 900, memory: {} });
  });
  it('a story still going cannot be retired', () => {
    const alive = { ...base, adventurer: { ...base.adventurer!, ended: false } };
    expect(retire(alive, 'ice-pick', 0)).toBe(alive);
  });
});

describe('the season over the tale (BRDC-RULESET-001)', () => {
  const season = { n: 4, name: 'x', seed: 's4-real', phase: 'reckoning' as const, opensAt: 0, doom: 13, bossHp: 1, bossMaxHp: 1 };
  it('a cards season gives its own seed, winter and Reckoning; the preview walks the coming winter', () => {
    expect(skyOf({ ...season, ruleset: 'cards', overlay: 'winter' })).toEqual({ seed: 's4-real', doom: 0, winter: true, reckoning: true });
    expect(skyOf({ ...season, ruleset: 'cards', phase: 'open' })).toEqual({ seed: 's4-real', doom: 13, winter: false, reckoning: false });
    expect(skyOf({ ...season, phase: 'open' })).toEqual({ ...QUIET_SKY, winter: true, doom: 13 });
    expect(skyOf(null)).toEqual({ ...QUIET_SKY, winter: true });
  });
});
