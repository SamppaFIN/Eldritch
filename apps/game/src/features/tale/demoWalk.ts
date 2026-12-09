/**
 * The demo walk: a lap of the old places, walked by the phone itself (BRDC-FAST-001).
 *
 * Infinite 2026-12-02: *"tee alkuun mulle demo moodi, millä saan testattua vaikka lenkin ja
 * sen interaktiot ja pelikortit"*. The route threads the landmarks of the Fuming Lake in
 * walking order, at a walker's 1.4 m/s, sped up eight times, so a card comes every
 * twenty seconds or so and every landmark deals its own. Nothing here touches the trail:
 * no fix is written, no ground is claimed, and the demo keeps its own save.
 */
import { haversine, seeded } from '@es3/core';
import type { AnchorSite, LatLng } from '@es3/core';

/** A lap from the statue, past both shrines, the hermit and the troll, to the deep end. */
export const DEMO_ORDER: readonly string[] = ['statue', 'healing-shrine', 'hermit', 'staff', 'trinket', 'lake', 'troll', 'sanity-shrine', 'deep'];
export const WALK_MS = 1.4;
export const DEMO_SPEEDS: readonly number[] = [8, 16, 4];
export const DEMO_TICK_MS = 250;

const FINDS: ReadonlySet<string> = new Set(['healing-shrine', 'staff', 'trinket', 'sanity-shrine', 'wisdom']);

/**
 * A lap in a fresh order (BRDC-S4-004, play-test v0.21.1 finding 2): the statue and the
 * healing shrine open it as an introduction, the rest are shuffled by the seed, and never
 * two finds in a row.
 */
export function demoOrder(seed: string): string[] {
  if (!seed) return [...DEMO_ORDER];
  const r = seeded(seed);
  const rest = DEMO_ORDER.slice(2).map((id) => ({ id, k: r() })).sort((x, y) => x.k - y.k).map((x) => x.id);
  const out = DEMO_ORDER.slice(0, 2);
  while (rest.length) {
    const lastFind = FINDS.has(out[out.length - 1]!);
    const i = lastFind ? rest.findIndex((id) => !FINDS.has(id)) : 0;
    out.push(rest.splice(i < 0 ? 0 : i, 1)[0]!);
  }
  return out;
}

/** The landmarks in walking order, wherever this walker's map has put them. */
export const demoRoute = (sites: readonly AnchorSite[], seed = ''): LatLng[] =>
  demoOrder(seed).map((id) => sites.find((s) => s.id === id)?.at).filter((p): p is LatLng => p !== undefined);

export function routeLength(route: readonly LatLng[]): number {
  let m = 0;
  for (let i = 1; i < route.length; i++) m += haversine(route[i - 1]!, route[i]!);
  return m;
}

/** Where a walker stands `m` metres along the route; the ends hold. */
export function pointAlong(route: readonly LatLng[], m: number): LatLng | null {
  if (!route.length) return null;
  let left = Math.max(0, m);
  for (let i = 1; i < route.length; i++) {
    const a = route[i - 1]!, b = route[i]!, seg = haversine(a, b);
    if (left <= seg) {
      const k = seg === 0 ? 0 : left / seg;
      return { lat: a.lat + (b.lat - a.lat) * k, lng: a.lng + (b.lng - a.lng) * k };
    }
    left -= seg;
  }
  return route[route.length - 1]!;
}

export interface DemoState {
  /** Metres walked along the route. */
  m: number;
  /** The demo's own clock: real time multiplied by the speed. */
  at: number;
  speed: number;
  paused: boolean;
}

/** One tick of the walk: still while paused, held or done. */
export function stepDemo(s: DemoState, held: boolean, totalM: number, tickMs: number = DEMO_TICK_MS): DemoState {
  if (s.paused || held || s.m >= totalM) return s;
  return { ...s, m: Math.min(totalM, s.m + WALK_MS * s.speed * (tickMs / 1000)), at: s.at + tickMs * s.speed };
}

/** The next speed in the cycle ×8 → ×16 → ×4 → ×8. */
export const nextSpeed = (speed: number): number => DEMO_SPEEDS[(DEMO_SPEEDS.indexOf(speed) + 1) % DEMO_SPEEDS.length] ?? DEMO_SPEEDS[0]!;
