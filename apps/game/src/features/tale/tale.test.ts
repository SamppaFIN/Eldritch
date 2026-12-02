import { describe, expect, it } from 'vitest';
import { createAdventurer } from '@es3/core';
import type { LatLng } from '@es3/core';
import { DEMO_ORDER, WALK_MS, demoRoute, nextSpeed, pointAlong, routeLength, stepDemo } from './demoWalk.js';
import { SIGIL_ACCENT, sigil, type SigilKind } from './sigil.js';
import { AUTO_BEGIN_M, advance, drawNow, type Story } from './useTale.js';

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
    ...over,
  });
  const fix = (distanceM: number, at: number) => ({ distanceM, at, point: A, calm: false, doom: 0 });

  it('a tale begins by itself after 20 m, and not before', () => {
    expect(advance(story(), fix(AUTO_BEGIN_M - 1, 10_000)).saved.tale).toBeNull();
    const s = advance(story(), fix(AUTO_BEGIN_M, 10_000));
    expect(s.saved.tale?.encounters).toBe(0);
    expect(s.saved.walkedM).toBe(AUTO_BEGIN_M);
    expect(advance(s, fix(AUTO_BEGIN_M, 10_000))).toBe(s);
  });

  it('“next card” deals one now, at most one at a time', () => {
    const begun = drawNow(story(), A, Date.UTC(2026, 11, 2), 0);
    expect(begun.saved.tale?.encounters).toBe(0);
    const dealt = drawNow(begun, A, Date.UTC(2026, 11, 2), 0);
    expect(dealt.saved.tale?.encounters).toBe(1);
    expect(dealt.saved.tale?.current).not.toBeNull();
    expect(drawNow(dealt, A, Date.UTC(2026, 11, 2), 0)).toBe(dealt);
    expect(drawNow(begun, null, Date.UTC(2026, 11, 2), 0).saved.tale?.encounters).toBe(1);
    expect(drawNow(story({ adventurer: null }), A, 0, 0).saved.tale).toBeNull();
  });
});
