/**
 * The story between fixes (BRDC-FAST-001): steps for the purse, a tale begun after 20 m, a
 * card when one is due — and, when a story ends, the Chronicles and the heirloom
 * (SEASON4-RULES §4). Pure over the core's rules; `useTale` holds the state.
 *
 * The season's sky rides along (`Sky`): its seed, the Doom that ramps the hard cards, the
 * winter's snowstorms and aurora (BRDC-WINTER-001), and the Reckoning (BRDC-DOOM-004).
 */
import {
  addSteps, anchorDue, anchorWithin, auroraOn, beginTale, cellAt, chapterOf, walkDay, chronicleOf, createAdventurer, drawEncounter, encounterDue,
  PLACE_NAME, discoverPlace, familiarDays, inscribe, placeNear, remember, rest, routeKey, terrainAt, toneZone, visitPlace, winterWeather,
} from '@es3/core';
import type { Adventurer, Chronicle, ClassId, Ending, LatLng, Step, Where } from '@es3/core';
import { taleAnchorSites } from './anchorSites.js';
import { clockDelta, localDay, walkedDelta, type SavedTale } from './taleStore.js';

/** Until the Worker opens Season 4 with its own seed (BRDC-RULESET-001). */
export const PREVIEW_SEED = 's4-preview';

/** Metres walked, with no tale running, before the next tale starts by itself. */
export const AUTO_BEGIN_M = 20;

export interface Story {
  adventurer: Adventurer | null;
  saved: SavedTale;
  ending: Ending | null;
  /** Where the walker stood when the last tale ended (or the app opened). */
  idleFrom: number;
  /** Stories already told, newest first. */
  chronicles: Chronicle[];
  /** The item the last adventurer passed down, waiting for the next one. */
  heirloom: string | null;
}

/** The season over the walk. */
export interface Sky {
  seed: string;
  doom: number;
  winter: boolean;
  reckoning: boolean;
}

export const QUIET_SKY: Sky = { seed: PREVIEW_SEED, doom: 0, winter: false, reckoning: false };

export interface Fix {
  distanceM: number;
  at: number;
  point: LatLng | null;
  calm: boolean;
  sky: Sky;
}

/** A winter snowstorm, from the season's seed and the day. */
const weather = (sky: Sky, at: number): Pick<Where, 'storm'> => (sky.winter && winterWeather(sky.seed, at) === 'storm' ? { storm: true } : {});

/**
 * After a draw (design plan "PAIKKATYYPIT"): a place that dealt its card is marked visited
 * for today; otherwise the card may mark a new place here, said on the card.
 */
function placesAfter(step: Step, saved: SavedTale, cell: string, day: string, dealt: { h3: string } | undefined): Pick<SavedTale, 'tale' | 'places'> {
  const places = saved.places ?? [];
  if (dealt) return { tale: step.tale, places: visitPlace(places, dealt.h3, day) };
  // Not before the walker knows what a card is (play-test 2026-12-09, finding 9).
  if (step.tale.encounters <= 2) return { tale: step.tale, places };
  const d = discoverPlace(places, cell, day, Math.random, step.adventurer.items.includes('portal-map'));
  const cur = step.tale.current;
  if (!d.found || !cur) return { tale: step.tale, places };
  const events = [...cur.events, `Marked on your map: ${PLACE_NAME[d.found.kind]}. Come back another day.`];
  const current = { ...cur, events, ...(cur.phase === 'choose' ? { arrived: events.length } : {}) };
  return { tale: { ...step.tale, current }, places: d.places };
}

/** A tale opens: the night's rest first, if a new day has come since the last one. */
function openTale(cur: Story, at: number, point: LatLng | null, sky: Sky): Story {
  const a0 = cur.adventurer;
  if (!a0 || a0.ended) return cur;
  const day = localDay(at);
  // The day's rhythm (BRDC-GROW-004): the first walk brings a clue, the seventh day a relic.
  const w = walkDay(rest(a0, day), day);
  const a = w.adventurer;
  const tale = beginTale({
    relics: a.relics ?? [], firstToday: w.firstToday, news: w.events, chapter: chapterOf(a).n, cycle: chapterOf(a).cycle,
    cls: a.cls, seed: sky.seed, day, zone: point ? toneZone(point.lat) : 'northern', fast: true, now: cur.saved.clockMs, distanceM: cur.saved.walkedM,
    ...(sky.winter ? { aurora: auroraOn(sky.seed, at).spell } : {}), ...(sky.reckoning ? { reckoning: true } : {}),
  });
  return { ...cur, adventurer: a, saved: { ...cur.saved, tale } };
}

/** A new fix: steps for the purse, the road remembered, a tale begun after 20 m, a card when one is due. */
export function advance(cur: Story, { distanceM, at, point, calm, sky }: Fix): Story {
  const s = cur.saved;
  if (s.prevDistanceM === distanceM && s.prevAt === at) return cur;
  const delta = walkedDelta(s.prevDistanceM, distanceM);
  const walkedM = s.walkedM + delta;
  const clockMs = s.clockMs + clockDelta(s.prevAt, at);
  const day = localDay(at);
  const cell = point ? cellAt(point) : null;
  const memory = s.memory ?? {};
  const saved: SavedTale = { ...s, walkedM, clockMs, prevDistanceM: distanceM, prevAt: at, memory: cell && delta > 0 ? remember(memory, day, cell) : memory };
  const a = cur.adventurer;
  const next = a && delta > 0 ? addSteps(a, delta) : a;
  const moved = { ...cur, adventurer: next, saved };
  if (!next || next.ended) return moved;
  if (!s.tale) return walkedM - cur.idleFrom >= AUTO_BEGIN_M ? openTale(moved, at, point, sky) : moved;
  if (s.tale.current || !point || !cell) return moved;
  // A fixed place within reach deals its own card, early; otherwise the deck, at its pace.
  const site = anchorWithin(next, day, point, taleAnchorSites());
  const place = placeNear(s.places ?? [], cell, day);
  const where: Where | null =
    site && anchorDue(s.tale, clockMs, walkedM) ? { anchor: { site, day } }
    : encounterDue(s.tale, clockMs, walkedM, calm) ? { terrain: terrainAt(cell).kind, ...(place ? { place: place.kind } : {}) }
    : null;
  if (!where) return moved;
  const step = drawEncounter(s.tale, next, routeKey(day, cell), clockMs, walkedM, sky.doom, Math.random, {
    ...where, ...weather(sky, at), familiar: familiarDays(memory, day, cell),
  });
  return { ...moved, adventurer: step.adventurer, saved: { ...saved, ...placesAfter(step, saved, cell, day, where.place ? place : undefined) } };
}

/**
 * "Simuloi seuraavaan korttiin" (Infinite 2026-12-02): the wait skipped, the card dealt as
 * if it were due — a landmark within reach still deals its own. The pace starts again
 * from here, so the card after comes at the usual distance.
 */
export function drawNow(cur: Story, point: LatLng | null, at: number, sky: Sky): Story {
  const a = cur.adventurer, s = cur.saved, tale = s.tale;
  if (!a || a.ended) return cur;
  if (!tale) return openTale(cur, at, point, sky);
  if (tale.current) return cur;
  const day = localDay(at);
  const cell = point ? cellAt(point) : null;
  const site = point ? anchorWithin(a, day, point, taleAnchorSites()) : null;
  const place = cell && !site ? placeNear(s.places ?? [], cell, day) : undefined;
  const where: Where = site ? { anchor: { site, day } } : cell ? { terrain: terrainAt(cell).kind, ...(place ? { place: place.kind } : {}) } : {};
  const familiar = cell ? familiarDays(s.memory ?? {}, day, cell) : 0;
  const step = drawEncounter(tale, a, cell ? routeKey(day, cell) : `${day}:here`, s.clockMs, s.walkedM, sky.doom, Math.random, { ...where, ...weather(sky, at), familiar });
  return { ...cur, adventurer: step.adventurer, saved: { ...s, ...(cell ? placesAfter(step, s, cell, day, place) : { tale: step.tale }) } };
}

/** Choosing a calling is the start of the story: the first tale opens with it, the heirloom in the bag. */
export function create(cur: Story, name: string, cls: ClassId, at: number, point: LatLng | null, sky: Sky): Story {
  const a = createAdventurer(name, cls, localDay(at), cur.heirloom ?? undefined);
  return openTale({ ...cur, adventurer: a, ending: null, heirloom: null }, at, point, sky);
}

/**
 * A new cards season starts everyone from the beginning (BRDC-SEASON-009): no walker, no
 * tale, no heirloom, no Chronicles from the preview or the season before. The walk itself
 * — distance and clock — carries on.
 */
export const freshStory = (cur: Story): Story => ({
  adventurer: null, ending: null, chronicles: [], heirloom: null, idleFrom: cur.saved.walkedM, saved: { ...cur.saved, tale: null, memory: {}, places: [] },
});

/** The story is told: one line in the Chronicles, and the item handed on (or none). */
export function retire(cur: Story, passed: string | undefined, at: number): Story {
  const a = cur.adventurer;
  if (!a || !a.ended) return cur;
  return {
    ...cur, adventurer: null, ending: null, heirloom: passed ?? null, idleFrom: cur.saved.walkedM,
    chronicles: inscribe(cur.chronicles, chronicleOf(a, localDay(at)), passed), saved: { ...cur.saved, tale: null },
  };
}
