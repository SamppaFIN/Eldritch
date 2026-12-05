/**
 * Winter, the route's memory, the walk's pace and the season's rules (BRDC-WINTER-001,
 * BRDC-FAST-001, BRDC-RULESET-001).
 */
import { describe, expect, it } from 'vitest';
import { latLngToCell } from 'h3-js';
import { openSeason, rulesetOf } from '../rules/season.js';
import { weatherAt } from '../rules/weather.js';
import { encounterDue } from './pace.js';
import { familiarDays, mythosChance, remember, routeCell, type RouteMemory } from './route.js';
import { THAW_MS, WINTER_LEGACY_MULT, auroraOn, gateCounts, gateThawed, legacyMultOf, stormDiff, winterSight, winterWeather } from './winter.js';

const DAY = 86_400_000;
const T0 = Date.UTC(2026, 11, 1, 12);

describe('winter weather', () => {
  it('is the same on every phone, keeps the weather’s own storms, and adds more', () => {
    let storms = 0, base = 0;
    for (let d = 0; d < 400; d++) {
      const now = T0 + d * DAY;
      expect(winterWeather('s4', now)).toBe(winterWeather('s4', now));
      if (weatherAt(now) === 'storm') {
        base += 1;
        expect(winterWeather('s4', now)).toBe('storm');
      }
      if (winterWeather('s4', now) === 'storm') storms += 1;
    }
    expect(storms).toBeGreaterThan(base);
    expect(storms / 400).toBeLessThan(0.3);
  });
  it('a snowstorm hides the ground like fog and asks one success more', () => {
    expect(winterSight('storm')).toBe(0);
    expect(winterSight('clear')).toBe(2);
    expect(stormDiff('storm')).toBe(1);
    expect(stormDiff('fog')).toBe(0);
  });
});

describe('the aurora', () => {
  it('runs a six-day cycle: one day at its height (+1), one quiet (−1)', () => {
    const week = Array.from({ length: 6 }, (_, d) => auroraOn('s4', T0 + d * DAY));
    expect(new Set(week.map((w) => w.day)).size).toBe(6);
    expect(week.map((w) => w.spell).sort()).toEqual([-1, 0, 0, 0, 0, 1]);
    expect(auroraOn('s4', T0 + 6 * DAY)).toEqual(auroraOn('s4', T0));
    expect(auroraOn('s4', T0 + 3_600_000).day).toBe(auroraOn('s4', T0).day);
  });
});

describe('frozen gates and the winter Legacy', () => {
  it('a gate thaws after 72 h; frozen, it neither seals nor weighs on the Doom', () => {
    expect(gateThawed(0, THAW_MS - 1)).toBe(false);
    expect(gateThawed(0, THAW_MS)).toBe(true);
    expect(gateCounts(0, 1, true)).toBe(false);
    expect(gateCounts(0, 1, false)).toBe(true);
  });
  it('the season carries its own Legacy multiplier', () => {
    expect(legacyMultOf({})).toBe(1);
    expect(legacyMultOf({ legacyMult: WINTER_LEGACY_MULT })).toBe(1.3);
  });
});

describe('the route remembers', () => {
  const lake = latLngToCell(61.4769, 23.7486, 11);
  const town = latLngToCell(61.4978, 23.761, 11);
  it('counts earlier days of the last week on the same res-9 hex, not today', () => {
    let m: RouteMemory = {};
    for (const day of ['2026-11-20', '2026-12-01', '2026-12-02', '2026-12-04']) m = remember(m, day, lake);
    m = remember(m, '2026-12-05', lake);
    m = remember(m, '2026-12-05', town);
    expect(remember(m, '2026-12-05', lake)).toBe(m);
    expect(Object.keys(m)).toEqual(['2026-12-01', '2026-12-02', '2026-12-04', '2026-12-05']);
    expect(familiarDays(m, '2026-12-05', lake)).toBe(3);
    expect(familiarDays(m, '2026-12-05', town)).toBe(0);
    expect(m['2026-12-05']).toEqual([routeCell(lake), routeCell(town)]);
  });
  it('+10 points a day, at most 50 %', () => {
    expect([0, 1, 3, 5, 7].map(mythosChance)).toEqual([0, 0.1, 0.30000000000000004, 0.5, 0.5]);
  });
});

describe('fast mode on a walk (BRDC-FAST-001)', () => {
  /** A fix every 5 s at `kmh`; cards drawn the moment they are due. */
  const cards = (minutes: number, kmh: number, calm = false): number => {
    const t = { encounters: 0, startedAt: 0, startDistanceM: 0, lastAt: 0, lastDistanceM: 0 };
    for (let s = 5; s <= minutes * 60; s += 5) {
      const now = s * 1000, d = (kmh / 3.6) * s;
      if (encounterDue(t, now, d, calm)) Object.assign(t, { encounters: t.encounters + 1, lastAt: now, lastDistanceM: d });
    }
    return t.encounters;
  };
  it('12 minutes deals at least 3 cards, 30 minutes at least 8, standing still none', () => {
    expect(cards(12, 4)).toBeGreaterThanOrEqual(3);
    expect(cards(30, 4)).toBeGreaterThanOrEqual(8);
    expect(cards(30, 0)).toBe(0);
  });
  it('the calm pace keeps a slow walker’s cards coming', () => {
    expect(cards(30, 1.8)).toBeLessThan(8);
    expect(cards(30, 1.8, true)).toBeGreaterThanOrEqual(8);
  });
});

describe('the season’s rules (BRDC-RULESET-001)', () => {
  it('absent is the old game; a cards season says so', () => {
    expect(rulesetOf(null)).toBe('civ');
    expect(rulesetOf(openSeason(3, 'The Long Tide', 's3', 0))).toBe('civ');
    const s4 = openSeason(4, 'The Call of the Aurora', 's4', 0, undefined, 'cards');
    expect(rulesetOf(s4)).toBe('cards');
    expect('ruleset' in openSeason(4, 'x', 'y', 0, undefined, 'civ')).toBe(false);
  });
});
