/**
 * Places that stay on the map (Infinite 2026-12-05, "PAIKKATYYPIT": *"Kaikki löydetyt paikat
 * pysyvät kartalla koko seikkailun ajan ja tuottavat omia jatkokorttejaan"*).
 *
 * A card drawn may also mark a place where you stand: a shop, a Mythos point, a lore spot,
 * a portal or a curiosity. The place stays on your map; walk back to it on a later day and
 * it deals its own card instead of the deck's — once a day each. Places are this adventure's
 * own (the device keeps them), not the shared world's.
 *
 * Pure: `r` draws.
 */
import { gridDisk } from 'h3-js';
import { healMind } from './adventurer.js';
import { cellCentre } from '../geo/cells.js';
import type { LatLng } from '../types/index.js';
import { card } from './content/build.js';
import type { Adventurer, EncounterCard, TaleState } from './types.js';

export type TalePlaceKind = 'shop' | 'mythos' | 'lore' | 'portal' | 'curio';

export interface TalePlace {
  h3: string;
  kind: TalePlaceKind;
  /** The day it was found. */
  day: string;
  /** The last day it dealt its card. */
  visited?: string;
}

/** The share of drawn cards that also mark a place. */
export const PLACE_CHANCE = 0.2;
/** A map stays readable: the oldest place fades when a new one is found past this. */
export const MAX_PLACES = 24;
/** Steps a shop asks for one thing. */
export const SHOP_PRICE = 600;

export const PLACE_NAME: Readonly<Record<TalePlaceKind, string>> = {
  shop: 'The Shop That Should Have Closed',
  mythos: 'A Mythos Point',
  lore: 'A Place That Remembers',
  portal: 'A Window That Opens',
  curio: 'Something Curious',
};

const KINDS: readonly TalePlaceKind[] = ['shop', 'mythos', 'lore', 'portal', 'curio'];

export const PLACE_CARDS: readonly EncounterCard[] = [
  card('find', 'place-shop', 'any', 1, PLACE_NAME.shop,
    'The bell over the door rings although nobody touches it. The shelves hold things you lost as a child, and a few you have not lost yet. Everything costs steps.',
    [], `You pay ${SHOP_PRICE} steps and leave with something wrapped in newspaper from 1931.`, 'You have not walked enough to pay. The shopkeeper says he will wait. He has waited before.',
    { boon: { buy: SHOP_PRICE } }),
  card('find', 'place-mythos', 'any', 1, PLACE_NAME.mythos,
    'A lamp post that hums. Under it the snow has melted into a ring, and in the ring lies a card that was not there when you looked away.',
    [], 'You pick it up. It is warm.', '', { boon: { mythos: 1 } }),
  card('find', 'place-lore', 'any', 1, PLACE_NAME.lore,
    'The plaque on the wall has a new line under the old ones, in the same bronze, about tonight. You read it twice.',
    [], 'You know a little more than you did.', '', { boon: { clue: 1 } }),
  card('gate', 'place-portal', 'any', 2, PLACE_NAME.portal,
    'The window you marked is open again, from the other side. Cold comes through it that does not belong to this winter.',
    [['attention', 'Read the frost before it reads you'], ['courage', 'Close it with both hands', 'hush']],
    'It closes. Behind the glass something presses its palm to yours, then lets go.',
    'It stays open a moment too long. Something small and quick comes through and walks with you.'),
  card('find', 'place-curio', 'any', 1, PLACE_NAME.curio,
    'The thing you marked is still here: half under the snow, the wrong shape for anything you know, and today it has turned to face you.',
    [], 'You take it. It is lighter than it looks.', ''),
];

/** The card a place deals. */
export const placeCard = (kind: TalePlaceKind): EncounterCard => PLACE_CARDS.find((c) => c.id === `place-${kind}`)!;

/** A card drawn here may mark a place — never on top of another, never two in one draw. */
export function discoverPlace(places: readonly TalePlace[], cell: string, day: string, r: () => number, portals = false): { places: TalePlace[]; found?: TalePlace } {
  const near = new Set(gridDisk(cell, 1));
  if (places.some((p) => near.has(p.h3)) || r() >= PLACE_CHANCE) return { places: [...places] };
  // The map of the windows finds the portals: half of what it marks is one (design plan, "Kartta").
  const kind = portals && r() < 0.5 ? 'portal' : KINDS[Math.floor(r() * KINDS.length) % KINDS.length]!;
  const found: TalePlace = { h3: cell, kind, day, visited: day };
  return { places: [...places, found].slice(-MAX_PLACES), found };
}

/** A place within a cell of where you stand that has not dealt its card today. */
export function placeNear(places: readonly TalePlace[], cell: string, day: string): TalePlace | undefined {
  const near = new Set(gridDisk(cell, 1));
  return places.find((p) => near.has(p.h3) && p.visited !== day);
}

/**
 * The compass points to the nearest place of a kind (design plan, "Kompassi osoittaa lähimmän
 * mytospisteen"): how far, and which way of the eight.
 */
export function nearestPlace(places: readonly TalePlace[], kind: TalePlaceKind, from: LatLng): { m: number; way: string } | null {
  const WAYS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
  let best: { m: number; way: string } | null = null;
  for (const p of places) {
    if (p.kind !== kind) continue;
    const c = cellCentre(p.h3);
    const dy = (c.lat - from.lat) * 111_320;
    const dx = (c.lng - from.lng) * 111_320 * Math.cos((from.lat * Math.PI) / 180);
    const m = Math.hypot(dx, dy);
    if (best && best.m <= m) continue;
    const deg = ((Math.atan2(dx, dy) * 180) / Math.PI + 360) % 360;
    best = { m, way: WAYS[Math.round(deg / 45) % 8]! };
  }
  return best;
}

export const visitPlace = (places: readonly TalePlace[], h3: string, day: string): TalePlace[] =>
  places.map((p) => (p.h3 === h3 ? { ...p, visited: day } : p));

type Boon = NonNullable<EncounterCard['boon']>;
interface Step { tale: TaleState; adventurer: Adventurer }

/**
 * What a find gives besides a card: Mind and horror mended (a shrine, BRDC-ANCHOR-001), a
 * Mythos card, a clue, or a purchase. `bought` says whether a shop was paid.
 */
export function applyBoon(s: Step, boon: Boon, events: string[]): Step & { bought?: boolean } {
  let { tale, adventurer: a } = s;
  if (boon.mind || boon.horror) {
    const back = Math.min(a.horror, boon.horror ?? 0);
    const mended = healMind({ ...a, horror: a.horror - back }, (boon.mind ?? 0) + (boon.horror ?? 0) - back);
    const mind = mended.mind - a.mind;
    if (back) events.push(`${back} horror card${back === 1 ? '' : 's'} returned.`);
    events.push(mind ? `Mind +${mind}.` : back ? 'Your Mind was already whole.' : 'Your Mind was already whole. Rest anyway.');
    a = mended;
  }
  if (boon.mythos) {
    a = { ...a, mythos: (a.mythos ?? 0) + boon.mythos };
    events.push(`A Mythos card, free (${a.mythos} held).`);
  }
  if (boon.clue) {
    tale = { ...tale, clues: tale.clues + boon.clue, gathered: (tale.gathered ?? 0) + boon.clue };
    events.push(`+${boon.clue} clue.`);
  }
  if (boon.buy) {
    if (a.steps < boon.buy) return { tale, adventurer: a, bought: false };
    a = { ...a, steps: a.steps - boon.buy };
    events.push(`−${boon.buy} steps.`);
    return { tale, adventurer: a, bought: true };
  }
  return { tale, adventurer: a };
}
