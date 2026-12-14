/**
 * Season 4's Hall of Fame, shared through the Worker (BRDC-HALL-004). Best-effort like
 * `legacy.ts`: the local Chronicles are always the truth, this is the hall everyone sees.
 */
import { load, saveNow, type Legend } from '@es3/core';
import { WORLD_API } from './worldSource.js';

/** One id a device, never a name: who walked a legend, so a retried post replaces its row. */
export function hallId(): string {
  const have = load<string>('tale-hall-id', '');
  if (have) return have;
  const id = `h${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
  saveNow('tale-hall-id', id);
  return id;
}

/** `true` only once the Worker took it. */
export async function postLegend(l: Legend): Promise<boolean> {
  try {
    const res = await fetch(`${WORLD_API}/tales`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(l) });
    return res.ok;
  } catch {
    return false;
  }
}

/** The shared hall, ranked; `null` when the Worker cannot be reached. */
export async function fetchLegends(season = 's4'): Promise<Legend[] | null> {
  try {
    const res = await fetch(`${WORLD_API}/tales?season=${season}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const data = (await res.json().catch(() => null)) as { legends?: Legend[] } | null;
    return Array.isArray(data?.legends) ? data.legends : [];
  } catch {
    return null;
  }
}
