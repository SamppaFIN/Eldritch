import { describe, expect, it } from 'vitest';
import { createAdventurer } from './adventurer.js';
import { cellAt } from '../geo/cells.js';
import { MAX_PLACES, PLACE_CARDS, SHOP_PRICE, discoverPlace, nearestPlace, placeNear, visitPlace } from './places.js';
import { beginTale, drawEncounter, taleCard } from './tale.js';
import type { TalePlace } from './places.js';

const cell = cellAt({ lat: 61.4729, lng: 23.7259 });
const far = cellAt({ lat: 61.48, lng: 23.74 });
const always = () => 0;
const never = () => 0.99;
const tale = () => beginTale({ cls: 'medium', seed: 's4', day: '2026-12-09', zone: 'northern', fast: true, now: 0, distanceM: 0 });
const hero = (over = {}) => ({ ...createAdventurer('A', 'medium', '2026-12-09'), tales: 1, ...over });

describe('places that stay on the map (design plan: "PAIKKATYYPIT")', () => {
  it('a draw sometimes marks a place where you stand, never on top of another', () => {
    const one = discoverPlace([], cell, '2026-12-09', always);
    expect(one.found!.h3).toBe(cell);
    expect(discoverPlace(one.places, cell, '2026-12-09', always).found).toBeUndefined();
    expect(discoverPlace([], cell, '2026-12-09', never).found).toBeUndefined();
  });

  it('keeps the map readable: the oldest fades past the cap', () => {
    let places: TalePlace[] = [];
    for (let i = 0; i < MAX_PLACES + 3; i += 1) places = [...places, { h3: `x${i}`, kind: 'lore', day: 'd' }];
    const cut = discoverPlace(places.slice(-MAX_PLACES), cell, 'd', always).places;
    expect(cut).toHaveLength(MAX_PLACES);
    expect(cut[cut.length - 1]!.h3).toBe(cell);
  });

  it('deals its card once a day when you come back', () => {
    const places: TalePlace[] = [{ h3: cell, kind: 'mythos', day: '2026-12-08', visited: '2026-12-08' }];
    expect(placeNear(places, cell, '2026-12-09')!.kind).toBe('mythos');
    expect(placeNear(places, far, '2026-12-09')).toBeUndefined();
    expect(placeNear(visitPlace(places, cell, '2026-12-09'), cell, '2026-12-09')).toBeUndefined();
  });

  it('every place has its card, and the deck can find it', () => {
    for (const c of PLACE_CARDS) expect(taleCard(c.id)).toBe(c);
  });

  it('a Mythos point gives a free Mythos card; a shop sells for steps or not at all', () => {
    const m = drawEncounter(tale(), hero(), 'k', 0, 0, 0, () => 0.5, { place: 'mythos' });
    expect(m.adventurer.mythos).toBe(1);
    const rich = drawEncounter(tale(), hero({ steps: SHOP_PRICE + 10 }), 'k', 0, 0, 0, () => 0.5, { place: 'shop' });
    expect(rich.adventurer.steps).toBe(10);
    expect(rich.tale.current!.gained).toBeDefined();
    const poor = drawEncounter(tale(), hero({ steps: 5 }), 'k', 0, 0, 0, () => 0.5, { place: 'shop' });
    expect(poor.tale.current!.pass).toBe(false);
    expect(poor.adventurer.steps).toBe(5);
  });
});

describe('map, compass and watch (design plan: "ESINEET")', () => {
  it('the map of the windows marks portals half the time', () => {
    let portals = 0;
    for (let i = 0; i < 200; i += 1) {
      let k = 0;
      const xs = [0, (i % 10) / 10, (i % 7) / 7];
      const r = () => xs[k++ % 3]!;
      if (discoverPlace([], cell, 'd', r, true).found?.kind === 'portal') portals += 1;
    }
    expect(portals).toBeGreaterThan(100);
  });

  it('the compass points to the nearest Mythos point', () => {
    const north = cellAt({ lat: 61.4779, lng: 23.7259 });
    const got = nearestPlace([{ h3: north, kind: 'mythos', day: 'd' }, { h3: far, kind: 'shop', day: 'd' }], 'mythos', { lat: 61.4729, lng: 23.7259 });
    expect(got!.way).toBe('north');
    expect(got!.m).toBeGreaterThan(400);
    expect(nearestPlace([], 'mythos', { lat: 0, lng: 0 })).toBeNull();
  });
});
