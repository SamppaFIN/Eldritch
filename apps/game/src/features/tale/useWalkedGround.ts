/**
 * The map opens wherever you walk (issue #13): the walked cells and their ring, kept on
 * this device so tomorrow's map still shows yesterday's walk. Season 4 only — the realm's
 * fog of war works from owned land, and a tale owns none.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { load, saveNow, walkedCells } from '@es3/core';
import type { Cell, LatLng } from '@es3/core';

const KEY = 'tale-walked';
/** Enough ground for months of walking, small enough for localStorage. */
const CAP = 20_000;

export function useWalkedGround(points: readonly LatLng[], extra: readonly LatLng[] = [], rings = 1): ReadonlySet<string> {
  const [kept, setKept] = useState<ReadonlySet<string>>(() => new Set(load<string[]>(KEY, [])));
  const done = useRef(0);
  useEffect(() => {
    if (points.length <= done.current) {
      done.current = Math.min(done.current, points.length);
      return;
    }
    const fresh = walkedCells(points.slice(Math.max(0, done.current - 1)), rings);
    done.current = points.length;
    setKept((k) => {
      if (fresh.every((h) => k.has(h))) return k;
      const next = [...k, ...fresh.filter((h) => !k.has(h))].slice(-CAP);
      saveNow(KEY, next);
      return new Set(next);
    });
  }, [points, rings]);
  // The demo walker opens ground on screen, but not in the save.
  return useMemo(() => (extra.length ? new Set([...kept, ...walkedCells(extra, rings)]) : kept), [kept, extra, rings]);
}

/** The map's cells, plus every walked cell it does not have yet, as bare ground. */
export function withWalked(cells: readonly Cell[], walked: ReadonlySet<string>): Cell[] {
  if (!walked.size) return [...cells];
  const have = new Set(cells.map((c) => c.h3));
  const bare: Cell[] = [];
  for (const h3 of walked) if (!have.has(h3)) bare.push({ h3, ownerId: null, strength: 0, lastVisitedAt: 0, visitDays: [] });
  return [...cells, ...bare];
}
