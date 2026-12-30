import { describe, expect, it } from 'vitest';
import { latLngToCell } from 'h3-js';
import { CHIMNEYS } from '../rules/chimney.js';
import { CITY_STATES } from '../rules/cityState.js';
import { QUEST_SITE_IDS } from '../data/questSites.js';
import { destination } from '../geo/project.js';
import { createAdventurer } from './adventurer.js';
import { ANCHOR_RADIUS_M, anchorDue, anchorWithin } from './anchors.js';
import { ANCHOR_CARDS, ANCHOR_SITES, anchorCard } from './content/anchors.js';
import { ENCOUNTERS } from './content/encounters.js';
import { CARD_TERRAIN } from './content/terrain.js';
import { FIRST_AFTER_M, FIRST_AFTER_MS } from './pace.js';
import { ROUTE_RES, routeKey } from './route.js';
import { beginTale, drawEncounter, taleCard } from './tale.js';
import type { Adventurer } from './types.js';

const fixed = (...xs: number[]) => {
  let i = 0;
  return () => xs[i++ % xs.length]!;
};
const DAY = '2026-12-01';
const hero = (over: Partial<Adventurer> = {}): Adventurer => ({
  ...createAdventurer('Agnes', 'dockworker', DAY), attrs: { courage: 2, attention: 2, composure: 2 }, mind: 7, mindUp: 4, items: [], ...over,
});
const tale = () => beginTale({ cls: 'dockworker', seed: 's4', day: DAY, zone: 'northern', fast: true, now: 0, distanceM: 0 });
const STATUE = { lat: 61.47290805294704, lng: 23.725882485862012 };
const sites = [{ id: 'statue', at: STATUE }, { id: 'hermit', at: destination(STATUE, 90, 30) }, { id: 'nowhere', at: STATUE }];

describe('anchor cards (BRDC-ANCHOR-001)', () => {
  it('every fixed place on the map has exactly one card, and no other', () => {
    const places = [...QUEST_SITE_IDS, ...CITY_STATES.map((c) => c.id), ...CHIMNEYS.map((c) => c.id)];
    expect([...ANCHOR_SITES].sort()).toEqual([...places].sort());
    for (const c of ANCHOR_CARDS) {
      expect(c.text.split(/\s+/).length, c.id).toBeLessThanOrEqual(45);
      expect(ENCOUNTERS.some((e) => e.id === c.id), c.id).toBe(false);
      expect(taleCard(c.id)).toBe(c);
      expect(c.kind === 'find' ? c.options.length === 0 : c.options.length > 0, c.id).toBe(true);
    }
    expect(anchorCard('nowhere')).toBeUndefined();
    expect(taleCard('anchor-nowhere')).toBeUndefined();
  });

  it('within 40 m the nearest place not yet drawn today', () => {
    expect(anchorWithin(hero(), DAY, destination(STATUE, 90, 25), sites)).toBe('hermit');
    expect(anchorWithin(hero(), DAY, destination(STATUE, 270, ANCHOR_RADIUS_M - 1), sites)).toBe('statue');
    expect(anchorWithin(hero(), DAY, destination(STATUE, 270, ANCHOR_RADIUS_M + 2), sites)).toBeNull();
    expect(anchorWithin(hero({ anchors: { statue: DAY } }), DAY, STATUE, sites)).toBe('hermit');
  });

  it('a place that has spoken lets the next days begin without it (BRDC-PLACE-002)', () => {
    expect(anchorWithin(hero({ anchors: { statue: '2026-11-30' } }), DAY, STATUE, sites)).toBe('hermit');
    expect(anchorWithin(hero({ anchors: { statue: '2026-11-25' } }), DAY, STATUE, sites)).toBe('hermit');
    expect(anchorWithin(hero({ anchors: { statue: '2026-11-24' } }), DAY, STATUE, sites)).toBe('statue');
    // A day noted with the clock ahead does not silence it.
    expect(anchorWithin(hero({ anchors: { statue: '2026-12-24' } }), DAY, STATUE, sites)).toBe('statue');
  });

  it('an anchor card may come early, but never on top of the last one', () => {
    const t = { lastAt: 1000, lastDistanceM: 200 };
    expect(anchorDue(t, 1000 + FIRST_AFTER_MS, 200 + FIRST_AFTER_M)).toBe(true);
    expect(anchorDue(t, 1000 + FIRST_AFTER_MS - 1, 200 + FIRST_AFTER_M)).toBe(false);
    expect(anchorDue(t, 1000 + FIRST_AFTER_MS, 200 + FIRST_AFTER_M - 1)).toBe(false);
  });

  it('the place’s own card replaces the deck, and is marked for the day', () => {
    const s = drawEncounter(tale(), hero(), 'k', 1, 1, 0, fixed(0), { anchor: { site: 'statue', day: DAY } });
    expect(s.tale.current?.cardId).toBe('anchor-statue');
    expect(s.tale.current?.phase).toBe('choose');
    expect(s.adventurer.anchors).toEqual({ statue: DAY });
    const none = drawEncounter(tale(), hero(), 'k', 1, 1, 0, fixed(0), { anchor: { site: 'nowhere', day: DAY } });
    expect(none.tale.current?.cardId.startsWith('anchor-')).toBe(false);
    expect(none.adventurer.anchors).toEqual({});
  });

  it('the shrines mend: Mind back, a horror card returned', () => {
    const heal = drawEncounter(tale(), hero({ mind: 2 }), 'k', 1, 1, 0, fixed(0), { anchor: { site: 'healing-shrine', day: DAY } });
    expect(heal.adventurer.mind).toBe(4);
    expect(heal.tale.current).toMatchObject({ phase: 'result', pass: true });
    expect(heal.tale.current?.events).toContain('Mind +2.');
    const calm = drawEncounter(tale(), hero({ horror: 2, mind: 3 }), 'k', 1, 1, 0, fixed(0), { anchor: { site: 'sanity-shrine', day: DAY } });
    expect(calm.adventurer.horror).toBe(1);
    expect(calm.adventurer.mind).toBe(3);
    expect(calm.tale.current?.events).toContain('1 horror card returned.');
    const none = drawEncounter(tale(), hero({ horror: 0, mind: 3 }), 'k', 1, 1, 0, fixed(0), { anchor: { site: 'sanity-shrine', day: DAY } });
    expect(none.adventurer.mind).toBe(4);
    const whole = drawEncounter(tale(), hero({ mind: 7 }), 'k', 1, 1, 0, fixed(0), { anchor: { site: 'healing-shrine', day: DAY } });
    expect(whole.adventurer.mind).toBe(7);
    expect(whole.tale.current?.events).toContain('Your Mind was already whole. Rest anyway.');
    const full = drawEncounter(tale(), hero({ horror: 1, mind: 7 }), 'k', 1, 1, 0, fixed(0), { anchor: { site: 'sanity-shrine', day: DAY } });
    expect(full.tale.current?.events).toEqual(['1 horror card returned.', 'Your Mind was already whole.']);
  });
});

describe('route seed (BRDC-ROUTESEED-001)', () => {
  const here = latLngToCell(STATUE.lat, STATUE.lng, 11);
  const nextDoor = latLngToCell(destination(STATUE, 0, 15).lat, destination(STATUE, 0, 15).lng, 11);
  it('same day and neighbourhood, same key; a new day, a new key', () => {
    expect(routeKey(DAY, here)).toBe(routeKey(DAY, nextDoor));
    expect(routeKey('2026-12-02', here)).not.toBe(routeKey(DAY, here));
    const coarse = latLngToCell(STATUE.lat, STATUE.lng, ROUTE_RES - 1);
    expect(routeKey(DAY, coarse)).toBe(`${DAY}:${coarse}`);
  });

  it('the ground weights the deck, never empties it', () => {
    const count = (terrain: 'lake' | 'settlement') => {
      let water = 0;
      for (let i = 0; i < 400; i++) {
        const c = drawEncounter(tale(), hero(), `k${i}`, 1, 1, 0, fixed(0), { terrain }).tale.current!.cardId;
        if (CARD_TERRAIN[c]?.includes('lake')) water++;
      }
      return water;
    };
    const lake = count('lake'), town = count('settlement');
    expect(lake).toBeGreaterThan(town * 1.5);
    expect(town).toBeGreaterThan(0);
  });

  it('every terrain entry names a card in the deck', () => {
    for (const id of Object.keys(CARD_TERRAIN)) expect(ENCOUNTERS.some((c) => c.id === id), id).toBe(true);
  });
});
