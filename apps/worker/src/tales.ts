/**
 * Season 4's Hall of Fame, shared (BRDC-HALL-004): every told story, from every walker, in
 * one hall. The same trust as `/legacy`: no account, one row per story id, the latest post
 * wins; the renown is worked out again here (`cleanLegend`), never taken from the client.
 *
 *   POST /tales           a told story (a `Legend`)
 *   GET  /tales?season=s4 the hall, highest renown first, at most `HALL_TOP` rows
 */
import { cleanLegend, rankLegends, type Legend } from '@es3/core/hall';
import type { KV } from './index.js';

const LEGEND = 'legend:';
export const HALL_TOP = 100;

export async function publishLegend(kv: KV, raw: unknown): Promise<Legend | null> {
  const l = cleanLegend(raw);
  if (!l) return null;
  await kv.put(`${LEGEND}${l.season}:${l.id}`, JSON.stringify(l));
  return l;
}

export async function listLegends(kv: KV, season: string): Promise<Legend[]> {
  const { keys } = await kv.list({ prefix: `${LEGEND}${season}:` });
  const rows: Legend[] = [];
  for (const k of keys) {
    const raw = await kv.get(k.name);
    if (!raw) continue;
    try {
      const l = cleanLegend(JSON.parse(raw));
      if (l) rows.push(l);
    } catch {
      /* a torn row is one legend missing, not a broken hall */
    }
  }
  return rankLegends(rows).slice(0, HALL_TOP);
}

type Send = (body: unknown, status?: number) => Response;

export async function handleTales(request: Request, url: URL, kv: KV, send: Send): Promise<Response | null> {
  if (url.pathname !== '/tales') return null;
  if (request.method === 'POST') {
    const l = await publishLegend(kv, await request.json().catch(() => null));
    return l ? send({ ok: true, renown: l.renown }) : send({ fault: 'invalid' }, 400);
  }
  if (request.method === 'GET') {
    const season = (url.searchParams.get('season') ?? 's4').replace(/[^a-z0-9-]/g, '').slice(0, 20) || 's4';
    return send({ v: 1, season, generatedAt: Date.now(), legends: await listLegends(kv, season) });
  }
  return null;
}
