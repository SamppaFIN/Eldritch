import { describe, expect, it } from 'vitest';
import { createAdventurer } from './adventurer.js';
import { gridRing } from 'h3-js';
import { cellAt } from '../geo/cells.js';
import { placeRows } from './placeRows.js';
import { MAX_PLACES, PLACE_CARDS, discoverPlace, placeNear, placeReach, visitPlace } from './places.js';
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

  it('deals its card by itself once a week, and when asked once a day (BRDC-PLACE-002)', () => {
    const places: TalePlace[] = [{ h3: cell, kind: 'mythos', day: '2026-12-02', visited: '2026-12-02' }];
    const asked = (day: string) => placeRows(places, [], hero(), { lat: 61.4729, lng: 23.7259 }, day)[0];
    expect(placeNear(places, cell, '2026-12-03')).toBeUndefined();
    expect(asked('2026-12-03')).toMatchObject({ here: true, done: false });
    expect(placeNear(places, cell, '2026-12-09')!.kind).toBe('mythos');
    expect(placeNear(places, far, '2026-12-09')).toBeUndefined();
    expect(placeNear(visitPlace(places, cell, '2026-12-09'), cell, '2026-12-09')).toBeUndefined();
  });

  it('every place has its card, and the deck can find it', () => {
    for (const c of PLACE_CARDS) expect(taleCard(c.id)).toBe(c);
  });

  it('a Mythos point gives a free Mythos card; a shop pours something hot and takes no steps by itself', () => {
    const m = drawEncounter(tale(), hero(), 'k', 0, 0, 0, () => 0.5, { place: 'mythos' });
    expect(m.adventurer.mythos).toBe(1);
    const shop = drawEncounter(tale(), hero({ steps: 610, mind: 3 }), 'k', 0, 0, 0, () => 0.5, { place: 'shop' });
    expect(shop.adventurer).toMatchObject({ steps: 610, mind: 4 });
    expect(shop.tale.current).toMatchObject({ phase: 'result', pass: true });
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

  it('the compass lets a found place answer from a hex further off', () => {
    const [two] = gridRing(cell, 2);
    const places: TalePlace[] = [{ h3: two!, kind: 'lore', day: 'd', visited: 'd' }];
    expect(placeNear(places, cell, 'e', placeReach(hero()))).toBeUndefined();
    expect(placeNear(places, cell, 'e', placeReach(hero({ items: ['home-compass'] })))).toBeDefined();
  });
});

describe('every place in one list (BRDC-PLACE-001)', () => {
  const HERE = { lat: 61.4729, lng: 23.7259 };
  const north = cellAt({ lat: 61.4779, lng: 23.7259 });
  const places: TalePlace[] = [{ h3: north, kind: 'mythos', day: 'd', visited: 'd' }, { h3: cell, kind: 'shop', day: 'd', visited: 'd' }];
  const sites = [{ id: 'healing-shrine', at: { lat: 61.4731, lng: 23.7259 } }, { id: 'statue', at: { lat: 61.4729, lng: 23.7359 } }, { id: 'lake', at: { lat: 60.17, lng: 24.94 } }, { id: 'nowhere', at: HERE }];

  it('nearest first, found and town together, with what it gives, how far and which way', () => {
    const rows = placeRows(places, sites, hero(), HERE, 'e');
    // The one in Helsinki is another town's walk; a site without a card is no place.
    expect(rows.map((r) => r.id)).toEqual([...rows].sort((x, y) => x.m! - y.m!).map((r) => r.id));
    expect(new Set(rows.map((r) => r.id))).toEqual(new Set([cell, 'healing-shrine', north, 'statue']));
    const m = rows.find((r) => r.id === north)!;
    expect(m).toMatchObject({ way: 'north', gives: 'a free Mythos card', here: false, done: false, town: false });
    expect(m.m).toBeGreaterThan(400);
    expect(rows.find((r) => r.id === 'statue')).toMatchObject({ way: 'east', town: true, gives: 'a scene of its own: clues' });
  });
  it('says when you stand there, and when it has answered today', () => {
    const rows = placeRows(places, sites, hero({ anchors: { 'healing-shrine': 'd' } }), HERE, 'd');
    expect(rows.find((r) => r.id === 'healing-shrine')).toMatchObject({ here: true, done: true, gives: 'Mind +2' });
    expect(rows.find((r) => r.id === cell)).toMatchObject({ here: true, done: true, act: 'Go in' });
  });
  it('without a fix there is a list, and no distances', () => {
    const rows = placeRows(places, sites, hero(), null, 'd');
    expect(rows).toHaveLength(5);
    expect(rows.every((r) => r.m === null && !r.here)).toBe(true);
  });
});
