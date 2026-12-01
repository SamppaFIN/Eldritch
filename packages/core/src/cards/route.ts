/**
 * The walk itself seeds the deck (BRDC-ROUTESEED-001, issue #2).
 *
 * The draw is keyed by the day and the res-9 hex you are in (about 170 m across), so the
 * same route on the same day deals the same cards to everyone who walks it, a new day
 * deals new ones, and a few metres of GPS wobble never changes the card. No network,
 * no key: everything comes from where you are and the date.
 */
import { cellToParent, getResolution } from 'h3-js';
import type { H3Index } from '../types/domain.js';

export const ROUTE_RES = 9;

export const routeKey = (day: string, h3: H3Index): string =>
  `${day}:${getResolution(h3) > ROUTE_RES ? cellToParent(h3, ROUTE_RES) : h3}`;
