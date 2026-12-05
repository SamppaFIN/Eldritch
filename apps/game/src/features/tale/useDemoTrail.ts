/**
 * The demo walk leaves a line on the map, as a real walk does (play-test 2026-12-05,
 * finding 2: *"Demossa 1,8 km:n kierroksesta ei jää kartalle mitään"*).
 *
 * Only the line: the demo writes nothing to the save, so no ground is opened by it.
 */
import { useEffect, useState } from 'react';
import type { LatLng, TrailPoint } from '@es3/core';

/** Metres a point must move before it is added — enough for a smooth line, few enough points. */
const GAP_M = 8;

const apart = (a: LatLng, b: LatLng): number => {
  const k = 111_320;
  return Math.hypot((a.lat - b.lat) * k, (a.lng - b.lng) * k * Math.cos((a.lat * Math.PI) / 180));
};

/** The demo walker's line so far; empty when no demo is running. */
export function useDemoTrail(at: LatLng | null): readonly TrailPoint[] {
  const [line, setLine] = useState<readonly TrailPoint[]>([]);
  useEffect(() => {
    if (!at) {
      setLine((l) => (l.length ? [] : l));
      return;
    }
    setLine((l) => {
      const last = l[l.length - 1];
      return last && apart(last, at) < GAP_M ? l : [...l, { lat: at.lat, lng: at.lng, t: Date.now(), accuracy: 5 }];
    });
  }, [at]);
  return line;
}
