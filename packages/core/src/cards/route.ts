/**
 * The walk itself seeds the deck (BRDC-ROUTESEED-001, issue #2).
 *
 * The draw is keyed by the day and the res-9 hex you are in (about 170 m across), so the
 * same route on the same day deals the same cards to everyone who walks it, a new day
 * deals new ones, and a few metres of GPS wobble never changes the card. No network,
 * no key: everything comes from where you are and the date.
 *
 * The route also remembers (BRDC-FAST-001): a res-9 hex walked on earlier days of the last
 * week makes a free Mythos card likelier, +10 percentage points a day, at most 50 %.
 */
import { cellToParent, getResolution } from 'h3-js';
import type { H3Index } from '../types/domain.js';

export const ROUTE_RES = 9;
export const MEMORY_DAYS = 7;
export const FAMILIAR_STEP = 0.1;
export const FAMILIAR_CAP = 0.5;

/** The res-9 hex a finer cell sits in. */
export const routeCell = (h3: H3Index): H3Index => (getResolution(h3) > ROUTE_RES ? cellToParent(h3, ROUTE_RES) : h3);

export const routeKey = (day: string, h3: H3Index): string => `${day}:${routeCell(h3)}`;

/** Res-9 hexes walked, by local day (`YYYY-MM-DD`). */
export type RouteMemory = Record<string, string[]>;

/** The first day still remembered on `day`: a week back. */
const weekBefore = (day: string): string =>
  new Date(Date.parse(`${day}T00:00:00Z`) - MEMORY_DAYS * 86_400_000).toISOString().slice(0, 10);

/** Note a hex walked today; days more than a week old are forgotten. */
export function remember(m: RouteMemory, day: string, h3: H3Index): RouteMemory {
  const cell = routeCell(h3);
  if (m[day]?.includes(cell)) return m;
  const from = weekBefore(day);
  const next: RouteMemory = {};
  for (const [d, cells] of Object.entries(m)) if (d >= from && d < day) next[d] = cells;
  next[day] = [...(m[day] ?? []), cell];
  return next;
}

/** On how many of the last seven days this hex was walked. Today does not count. */
export function familiarDays(m: RouteMemory, day: string, h3: H3Index): number {
  const cell = routeCell(h3);
  const from = weekBefore(day);
  return Object.entries(m).filter(([d, cells]) => d >= from && d < day && cells.includes(cell)).length;
}

/** The chance a card on a familiar route brings a free Mythos card with it. */
export const mythosChance = (days: number): number => Math.min(FAMILIAR_CAP, FAMILIAR_STEP * Math.max(0, days));
