/**
 * Drives the demo walk: a clock, a distance and a position, like the trail gives a real
 * walk, so the card engine cannot tell the two apart (BRDC-FAST-001).
 *
 * The walker stops while a card is open, the way a person stops to read one.
 */
import { useEffect, useMemo, useState } from 'react';
import type { LatLng } from '@es3/core';
import { taleAnchorSites } from './anchorSites.js';
import { DEMO_SPEEDS, DEMO_TICK_MS, demoRoute, nextSpeed, pointAlong, routeLength, stepDemo, type DemoState } from './demoWalk.js';

export interface DemoWalk {
  point: LatLng | null;
  distanceM: number;
  at: number;
  totalM: number;
  speed: number;
  paused: boolean;
  done: boolean;
  togglePause: () => void;
  faster: () => void;
  restart: () => void;
}

const fresh = (): DemoState => ({ m: 0, at: Date.now(), speed: DEMO_SPEEDS[0]!, paused: false });

export function useDemoWalk(on: boolean, held: boolean): DemoWalk {
  // A fresh order every lap (BRDC-S4-004).
  const route = useMemo(() => (on ? demoRoute(taleAnchorSites(), String(Math.random())) : []), [on]);
  const totalM = useMemo(() => routeLength(route), [route]);
  const [s, setS] = useState<DemoState>(fresh);

  useEffect(() => {
    if (on) setS(fresh());
  }, [on]);

  useEffect(() => {
    if (!on) return;
    const id = setInterval(() => setS((cur) => stepDemo(cur, held, totalM)), DEMO_TICK_MS);
    return () => clearInterval(id);
  }, [on, held, totalM]);

  // One object per position, so the map and the tale only hear about a real step.
  const point = useMemo(() => (on ? pointAlong(route, s.m) : null), [on, route, s.m]);

  return {
    point,
    distanceM: s.m,
    at: s.at,
    totalM,
    speed: s.speed,
    paused: s.paused,
    done: on && totalM > 0 && s.m >= totalM,
    togglePause: () => setS((cur) => ({ ...cur, paused: !cur.paused })),
    faster: () => setS((cur) => ({ ...cur, speed: nextSpeed(cur.speed) })),
    restart: () => setS(fresh()),
  };
}
