/**
 * The story between fixes (BRDC-FAST-001): steps for the purse, a tale begun after 20 m, a
 * card when one is due — and, when a story ends, the Chronicles and the heirloom
 * (SEASON4-RULES §4). Pure over the core's rules; `useTale` holds the state.
 *
 * The season's sky rides along (`Sky`): its seed, the Doom that ramps the hard cards, the
 * winter's snowstorms and aurora (BRDC-WINTER-001), and the Reckoning (BRDC-DOOM-004).
 */
import {
  addSteps, anchorDue, anchorWithin, auroraOn, beginTale, cellAt, chapterOf, nemesisOf, openChapter, walkDay, chronicleOf, createAdventurer, drawEncounter, encounterDue, endTale, goesOn, pickUp,
  PLACE_NAME, discoverPlace, familiarDays, inscribe, openBack, placeNear, placeReach, placeRows, remember, rest, routeKey, terrainAt, toneZone, visitPlace, winterWeather, owedSteps, payForCard,
} from '@es3/core';
import type { Adventurer, Chronicle, ClassId, Ending, LatLng, Step, TaleState, Where } from '@es3/core';
import { taleAnchorSites } from './anchorSites.js';
import { clockDelta, localDay, walkedDelta, type SavedTale } from './taleStore.js';
import { keepPace, stack } from './pocket.js';
import { noteDraw } from './journal.js';
import { dayEnded } from './days.js';

/** Until the Worker opens Season 4 with its own seed (BRDC-RULESET-001). */
export const PREVIEW_SEED = 's4-preview';

/**
 * A walk ended stays ended while you walk home (BRDC-FAST-007): for this long the next one waits
 * for a tap. After it, walking begins a tale by itself, as always.
 */
export const END_HOLDS_MS = 30 * 60_000;
/** Just ended, and not to begin by itself. A fix from before the end counts as held too. */
export const held = (s: Pick<SavedTale, 'endedAt'>, at: number): boolean => s.endedAt != null && at - s.endedAt < END_HOLDS_MS;

/** Metres walked, with no tale running, before the next tale starts by itself. */
export const AUTO_BEGIN_M = 20;

export interface Story {
  adventurer: Adventurer | null;
  saved: SavedTale;
  ending: Ending | null;
  /** The ending on show is a walk the night ended (`nightfall`). */
  overnight?: boolean;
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
  /** Test mode: a chapter for every tale, not one a walking day (BRDC-SIM-004). */
  test?: boolean;
}

export const QUIET_SKY: Sky = { seed: PREVIEW_SEED, doom: 0, winter: false, reckoning: false };

export interface Fix {
  distanceM: number;
  at: number;
  point: LatLng | null;
  calm: boolean;
  sky: Sky;
  /** The phone is in the pocket: a card that falls due is stacked, not dealt (`pocket.ts`). */
  pocket?: boolean;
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
  const events = [...cur.events, `Marked on your map: ${PLACE_NAME[d.found.kind]}. Come back another day, and open Places there.`];
  const current = { ...cur, events, ...(cur.phase === 'choose' ? { arrived: events.length } : {}) };
  return { tale: { ...step.tale, current }, places: d.places };
}

/** The day's tale, set down by an ended walk and still this walker's to go on with; or null. */
export const waiting = (cur: Pick<Story, 'adventurer' | 'saved'>, at: number, sky: Pick<Sky, 'test'>): TaleState | null =>
  !cur.saved.tale && cur.adventurer && goesOn(cur.saved.paused, cur.adventurer, localDay(at), sky.test) ? cur.saved.paused! : null;

/** The walk ends: what it paid, and the tale set down for the day's next walk. */
export function endWalk(cur: Story, at: number, rng: () => number = Math.random): Story {
  const a = cur.adventurer;
  if (!a || !cur.saved.tale) return cur;
  const e = endTale(cur.saved.tale, a, rng);
  const days = dayEnded(cur.saved.days ?? [], cur.saved.journal ?? [], cur.saved.tale, e.adventurer);
  // The pocket's stack ends with its walk (Infinite 2026-12-15: cards left waiting kept
  // the next walk's button from coming back).
  return { ...cur, adventurer: e.adventurer, ending: e, overnight: false, saved: { ...cur.saved, tale: null, queue: [], paused: e.paused, endedAt: at, days }, idleFrom: cur.saved.walkedM };
}

/** Nothing walked and no card taken for this long, and a new day come: the walk was over last night. */
export const NIGHT_MS = 3 * 3_600_000;
const nightCame = (s: SavedTale, at: number): boolean => !!s.tale && localDay(at) > s.tale.id.slice(0, 10) && at - (s.seenAt ?? s.prevAt) >= NIGHT_MS;

/**
 * A walk nobody ended ends with its night (BRDC-FAST-008): it used to go on in yesterday's chapter,
 * day after day, and the next one never came. A walk over midnight is still one walk, and a card on
 * the table is played first. A tale that met no card is not told, only begun again.
 */
export function nightfall(cur: Story, at: number, rng: () => number = Math.random): Story {
  const s = cur.saved;
  if (!cur.adventurer || !s.tale || s.tale.current || !nightCame(s, at)) return cur;
  const seen = s.seenAt ?? s.prevAt;
  if (!s.tale.encounters) return { ...cur, saved: { ...s, tale: null, queue: [], paused: null, endedAt: seen }, idleFrom: s.walkedM };
  return { ...endWalk(cur, seen, rng), overnight: true };
}

/** A tale opens: today's own, where it was set down; or the next, after the night's rest if a new day has come. */
function openTale(cur: Story, at: number, point: LatLng | null, sky: Sky): Story {
  const a0 = cur.adventurer;
  if (!a0 || a0.ended) return cur;
  const kept = waiting(cur, at, sky);
  if (kept) {
    const up = pickUp(kept, a0, cur.saved.clockMs, cur.saved.walkedM);
    return { ...cur, adventurer: up.adventurer, saved: { ...cur.saved, tale: up.tale, paused: null, endedAt: null, seenAt: at } };
  }
  const day = localDay(at);
  // The day's rhythm (BRDC-GROW-004): the first walk brings a clue, the seventh day a relic.
  const w = walkDay(rest(a0, day), day);
  // One walking day, one chapter (BRDC-LORE-010).
  const { adventurer: a, again } = openChapter(w.adventurer, day, sky.test);
  const tale = beginTale({ again, told: cur.chronicles.reduce((n, c) => n + c.tales, a.tales),
    relics: a.relics ?? [], firstToday: w.firstToday, news: w.events, chapter: chapterOf(a).n, cycle: chapterOf(a).cycle, nemesis: nemesisOf(a).id,
    cls: a.cls, seed: sky.seed, day, zone: point ? toneZone(point.lat) : 'northern', fast: true, now: cur.saved.clockMs, distanceM: cur.saved.walkedM,
    ...(sky.winter ? { aurora: auroraOn(sky.seed, at).spell } : {}), ...(sky.reckoning ? { reckoning: true } : {}),
  });
  return { ...cur, adventurer: a, saved: { ...cur.saved, tale, paused: null, endedAt: null, seenAt: at } };
}

/** A new fix: steps for the purse, the road remembered, a tale begun after 20 m, a card when one is due. */
export function advance(before: Story, { distanceM, at, point, calm, sky, pocket = false }: Fix): Story {
  const cur = nightfall(before, at);
  const s = cur.saved;
  if (s.prevDistanceM === distanceM && s.prevAt === at) return cur;
  const delta = walkedDelta(s.prevDistanceM, distanceM, at - s.prevAt);
  const walkedM = s.walkedM + delta;
  const clockMs = s.clockMs + clockDelta(s.prevAt, at);
  const day = localDay(at);
  const cell = point ? cellAt(point) : null;
  const memory = s.memory ?? {};
  const saved: SavedTale = { ...s, walkedM, clockMs, prevDistanceM: distanceM, prevAt: at, ...(delta > 0 && !nightCame(s, at) ? { seenAt: at } : {}), memory: cell && delta > 0 ? remember(memory, day, cell) : memory };
  const a = cur.adventurer;
  const next = a && delta > 0 ? addSteps(a, delta) : a;
  const moved = { ...cur, adventurer: next, saved };
  if (!next || next.ended) return moved;
  if (!s.tale && held(s, at)) return { ...moved, idleFrom: walkedM };
  if (!s.tale) return walkedM - cur.idleFrom >= AUTO_BEGIN_M ? openTale(moved, at, point, sky) : moved;
  if (s.tale.current || !point || !cell) return moved;
  // A fixed place within reach deals its own card, early; otherwise the deck, at its pace.
  // One whose card already waits in the pocket's stack is not stacked twice (BRDC-PLACE-002).
  const queue = s.queue ?? [];
  const site = anchorWithin(next, day, point, taleAnchorSites().filter((x) => !queue.some((q) => q.where.anchor?.site === x.id)));
  const place = placeNear((s.places ?? []).filter((p) => !queue.some((q) => q.place === p.h3)), cell, day, placeReach(next));
  const where: Where | null =
    site && anchorDue(s.tale, clockMs, walkedM) ? { anchor: { site, day } }
    // Stacked cards count as dealt for the pace, so the pocket fills at the walk's own rhythm.
    : encounterDue({ ...s.tale, encounters: s.tale.encounters + queue.length }, clockMs, walkedM, calm) ? { terrain: terrainAt(cell).kind, ...(place ? { place: place.kind } : {}) }
    : null;
  if (!where) return moved;
  const full: Where = { ...where, ...weather(sky, at), familiar: familiarDays(memory, day, cell) };
  if (pocket) {
    const st = stack(queue, s.tale, { key: routeKey(day, cell), where: full, at: point, cell, time: at, clockMs, walkedM, ...(where.place && place ? { place: place.h3 } : {}) });
    return { ...moved, saved: { ...saved, tale: st.tale, queue: st.queue } };
  }
  const step = drawEncounter(s.tale, next, routeKey(day, cell), clockMs, walkedM, sky.doom, Math.random, full);
  const after = placesAfter(step, saved, cell, day, where.place ? place : undefined);
  return { ...moved, adventurer: shopOpened(step.adventurer, day, where.place), saved: { ...saved, ...after, journal: noteDraw(saved.journal ?? [], after.tale, point, at) } };
}

/**
 * "Simuloi seuraavaan korttiin" (Infinite 2026-12-02): the wait skipped, the card dealt as
 * if it were due — a landmark within reach still deals its own. The pace starts again
 * from here, so the card after comes at the usual distance.
 */
export function drawNow(cur: Story, point: LatLng | null, at: number, sky: Sky): Story {
  const night = nightfall(cur, at);
  if (night !== cur) return night;
  const a = cur.adventurer, s = cur.saved, tale = s.tale;
  if (!a || a.ended) return cur;
  if (!tale) return openTale(cur, at, point, sky);
  if (tale.current) return cur;
  const day = localDay(at);
  const cell = point ? cellAt(point) : null;
  const site = point ? anchorWithin(a, day, point, taleAnchorSites()) : null;
  const place = cell && !site ? placeNear(s.places ?? [], cell, day, placeReach(a)) : undefined;
  const where: Where = site ? { anchor: { site, day } } : cell ? { terrain: terrainAt(cell).kind, ...(place ? { place: place.kind } : {}) } : {};
  const familiar = cell ? familiarDays(s.memory ?? {}, day, cell) : 0;
  const step = drawEncounter(tale, a, cell ? routeKey(day, cell) : `${day}:here`, s.clockMs, s.walkedM, sky.doom, Math.random, { ...where, ...weather(sky, at), familiar });
  const after = cell ? placesAfter(step, s, cell, day, place) : { tale: step.tale };
  return { ...cur, adventurer: shopOpened(step.adventurer, day, where.place), saved: { ...s, ...after, seenAt: at, journal: noteDraw(s.journal ?? [], after.tale, point, at) } };
}

/** The next card now, for its price in steps, paid or promised (BRDC-STEPCOIN-003). No card, no price. */
export function takeCard(cur: Story, point: LatLng | null, at: number, sky: Sky): Story {
  if (!cur.saved.tale || cur.saved.tale.current) return cur;
  const next = drawNow(cur, point, at, sky);
  if (!next.adventurer || !next.saved.tale?.current) return next;
  const paid = payForCard({ tale: next.saved.tale, adventurer: next.adventurer });
  return { ...next, adventurer: paid.adventurer, saved: { ...next.saved, tale: paid.tale } };
}

/** A shop that dealt its card has its back shelf open to the walker for the day (`shop.ts`). */
const shopOpened = (a: Adventurer, day: string, kind: Where['place']): Adventurer => (kind === 'shop' ? openBack(a, day) : a);

/**
 * Do what the place under your feet offers (BRDC-PLACE-001): its own card, now, once a day. A
 * shop is simply gone into: no card, its back shelf open.
 */
export function visit(cur: Story, id: string, point: LatLng | null, at: number, sky: Sky): Story {
  const a = cur.adventurer, s = cur.saved, tale = s.tale;
  if (!a || a.ended || !point || !tale || tale.current) return cur;
  const day = localDay(at), cell = cellAt(point);
  const row = placeRows(s.places ?? [], taleAnchorSites(), a, point, day).find((r) => r.id === id);
  if (!row?.here) return cur;
  if (row.kind === 'shop') return { ...cur, adventurer: openBack(a, day), saved: { ...s, places: visitPlace(s.places ?? [], id, day) } };
  if (row.done) return cur;
  const where: Where = row.town ? { anchor: { site: id, day } } : { terrain: terrainAt(cell).kind, place: row.kind! };
  const step = drawEncounter(tale, a, routeKey(day, cell), s.clockMs, s.walkedM, sky.doom, Math.random, { ...where, ...weather(sky, at), familiar: familiarDays(s.memory ?? {}, day, cell) });
  const after = placesAfter(step, s, cell, day, row.town ? undefined : { h3: id });
  // Asked in person, its card leaves the pocket's stack: it does not come twice (BRDC-PLACE-002).
  const queue = (s.queue ?? []).filter((q) => (row.town ? q.where.anchor?.site : q.place) !== id);
  return { ...cur, adventurer: step.adventurer, saved: { ...s, ...after, queue, seenAt: at, journal: noteDraw(s.journal ?? [], after.tale, point, at) } };
}

/** Turn over the oldest stacked card, dealt as it would have been where it fell due (`pocket.ts`). */
export function turnOver(cur: Story, sky: Sky): Story {
  const a = cur.adventurer, s = cur.saved, tale = s.tale, q = s.queue?.[0];
  if (!a || a.ended || !tale || tale.current || !q) return cur;
  const day = localDay(q.time);
  const step = drawEncounter(tale, a, q.key, q.clockMs, q.walkedM, sky.doom, Math.random, q.where);
  const dealt = { ...step, tale: keepPace(step.tale, tale) };
  const after = q.cell ? placesAfter(dealt, s, q.cell, day, q.place ? { h3: q.place } : undefined) : { tale: dealt.tale };
  return { ...cur, adventurer: shopOpened(dealt.adventurer, day, q.where.place), saved: { ...s, ...after, queue: (s.queue ?? []).slice(1), journal: noteDraw(s.journal ?? [], after.tale, q.at, q.time) } };
}

/** Choosing a calling is the start of the story: the first tale opens with it, the heirloom in the bag. */
export function create(cur: Story, name: string, cls: ClassId, at: number, point: LatLng | null, sky: Sky): Story {
  const born = createAdventurer(name, cls, localDay(at), cur.heirloom ?? undefined);
  const a = cur.saved.owed ? { ...born, steps: born.steps - cur.saved.owed } : born;
  return openTale({ ...cur, adventurer: a, ending: null, heirloom: null, saved: { ...cur.saved, paused: null, endedAt: null, days: [], owed: 0 } }, at, point, sky);
}

/**
 * A new cards season starts everyone from the beginning (BRDC-SEASON-009): no walker, no
 * tale, no heirloom, no Chronicles from the preview or the season before. The walk itself
 * — distance and clock — carries on.
 */
export const freshStory = (cur: Story): Story => ({
  adventurer: null, ending: null, chronicles: [], heirloom: null, idleFrom: cur.saved.walkedM, saved: { ...cur.saved, tale: null, paused: null, endedAt: null, memory: {}, places: [], queue: [], journal: [], days: [], owed: 0 },
});

/** The story is told: one line in the Chronicles, and the item handed on (or none). */
export function retire(cur: Story, passed: string | undefined, at: number): Story {
  const a = cur.adventurer;
  if (!a || !a.ended) return cur;
  return {
    ...cur, adventurer: null, ending: null, heirloom: passed ?? null, idleFrom: cur.saved.walkedM,
    chronicles: inscribe(cur.chronicles, chronicleOf(a, localDay(at)), passed), saved: { ...cur.saved, tale: null, paused: null, endedAt: null, owed: owedSteps(a) },
  };
}
