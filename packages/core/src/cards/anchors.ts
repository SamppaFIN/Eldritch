/**
 * The old places keep their own stories (BRDC-ANCHOR-001, issue #5).
 *
 * Within reach of a fixed place, the next card is that place's own, unless it has dealt it
 * within the week (`speaksUp`, BRDC-PLACE-002); asked from the Places list, once a day.
 * A walk passes a 40 m circle in about a minute, and the deck's pace is one card every
 * 2¾ minutes, so waiting for the deck would miss two places in three: an anchor card comes
 * as soon as the first card's own minimum (a minute and 50 m) has passed since the last one.
 */
import { haversine } from '../geo/haversine.js';
import type { LatLng } from '../types/domain.js';
import { FIRST_AFTER_M, FIRST_AFTER_MS } from './pace.js';
import { anchorCard } from './content/anchors.js';
import { speaksUp } from './places.js';
import type { Adventurer, TaleState } from './types.js';

export const ANCHOR_RADIUS_M = 40;

export interface AnchorSite {
  id: string;
  at: LatLng;
}

/** The nearest site within reach that has a card and deals it by itself today. */
export function anchorWithin(a: Pick<Adventurer, 'anchors'>, day: string, pos: LatLng, sites: readonly AnchorSite[]): string | null {
  let best: { id: string; m: number } | null = null;
  for (const s of sites) {
    if (!speaksUp(a.anchors[s.id], day) || !anchorCard(s.id)) continue;
    const m = haversine(pos, s.at);
    if (m <= ANCHOR_RADIUS_M && (!best || m < best.m)) best = { id: s.id, m };
  }
  return best?.id ?? null;
}

/** An anchor card may arrive early: a minute and 50 m since the last card is enough. */
export const anchorDue = (t: Pick<TaleState, 'lastAt' | 'lastDistanceM'>, now: number, distanceM: number): boolean =>
  now - t.lastAt >= FIRST_AFTER_MS && distanceM - t.lastDistanceM >= FIRST_AFTER_M;
