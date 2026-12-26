/**
 * Every place worth walking to, in one list (BRDC-PLACE-001): the ones found on the walk and
 * the town's own, nearest first — what it gives, how far and which way, when it answers again,
 * and what to do when you stand there.
 *
 * Pure.
 */
import { cellAt, cellCentre } from '../geo/cells.js';
import { haversine } from '../geo/haversine.js';
import type { LatLng } from '../types/index.js';
import { ANCHOR_RADIUS_M, type AnchorSite } from './anchors.js';
import { anchorCard } from './content/anchors.js';
import { KEEP_CARDS } from './content/keep.js';
import { holds } from './hand.js';
import { PLACE_NAME, placeCard, placeReach, placeWithin, type TalePlace, type TalePlaceKind } from './places.js';
import type { Adventurer, EncounterCard, TaleEncounterKind } from './types.js';

/** The town's own places further off than this are another town's walk. */
export const TOWN_M = 5000;

export interface PlaceRow {
  /** A found place's hex, or a town site's id. */
  id: string;
  town: boolean;
  kind?: TalePlaceKind;
  name: string;
  /** What it gives, in a few words. */
  gives: string;
  /** Its hex, for the map. */
  h3: string;
  m: number | null;
  way: string | null;
  /** You stand there. */
  here: boolean;
  /** It has dealt its card today. */
  done: boolean;
  /** What to do there: the button's words. */
  act: string;
}

const WAYS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
/** How far, and which way of the eight. */
export function wayTo(from: LatLng, to: LatLng): { m: number; way: string } {
  const dy = to.lat - from.lat;
  const dx = (to.lng - from.lng) * Math.cos((from.lat * Math.PI) / 180);
  const deg = ((Math.atan2(dx, dy) * 180) / Math.PI + 360) % 360;
  return { m: haversine(from, to), way: WAYS[Math.round(deg / 45) % 8]! };
}

const BY_KIND: Readonly<Record<TaleEncounterKind, string>> = {
  scene: 'a scene of its own: clues', horror: 'a horror to hold out against', monster: 'a fight', gate: 'a window: clues, and a find', find: 'a card, one of three', interlude: 'a light moment',
};
const TOWN_ACT: Readonly<Record<TaleEncounterKind, string>> = { scene: 'Go closer', horror: 'Face it', monster: 'Meet it', gate: 'Go up to it', find: 'Take what it gives', interlude: 'Say hello' };
const ACT: Readonly<Record<TalePlaceKind, string>> = { shop: 'Go in', mythos: 'Take the card', lore: 'Read the plaque', portal: 'Close the window', curio: 'Look closer' };

function givesOf(card: EncounterCard, a: Adventurer): string {
  if (card.gives) return holds(a, card.gives) ? 'Mind +1, you have the rest' : KEEP_CARDS.find((k) => k.id === card.gives)?.title ?? 'a find';
  const b = card.boon;
  if (b?.horror) return 'one horror card returned';
  if (b?.mythos) return 'a free Mythos card';
  if (b?.clue) return `+${b.clue} clue`;
  if (b?.mind) return `Mind +${b.mind}`;
  return BY_KIND[card.kind];
}

export function placeRows(places: readonly TalePlace[], sites: readonly AnchorSite[], a: Adventurer, point: LatLng | null, day: string): PlaceRow[] {
  const cell = point ? cellAt(point) : null;
  const off = (to: LatLng) => (point ? wayTo(point, to) : { m: null, way: null });
  const found = places.map((p): PlaceRow => ({
    id: p.h3, town: false, kind: p.kind, name: PLACE_NAME[p.kind], h3: p.h3, ...off(cellCentre(p.h3)),
    gives: p.kind === 'shop' ? 'its back shelf: stranger things, a fifth off' : givesOf(placeCard(p.kind), a),
    here: !!cell && placeWithin(p, cell, placeReach(a)), done: p.visited === day, act: ACT[p.kind],
  }));
  const town = sites.flatMap((s): PlaceRow[] => {
    const card = anchorCard(s.id);
    if (!card) return [];
    const o = off(s.at);
    if (o.m !== null && o.m > TOWN_M) return [];
    return [{ id: s.id, town: true, name: card.title, h3: cellAt(s.at), ...o, gives: givesOf(card, a), here: o.m !== null && o.m <= ANCHOR_RADIUS_M, done: a.anchors[s.id] === day, act: TOWN_ACT[card.kind] }];
  });
  return [...found, ...town].sort((x, y) => (x.m ?? 0) - (y.m ?? 0) || x.name.localeCompare(y.name));
}
