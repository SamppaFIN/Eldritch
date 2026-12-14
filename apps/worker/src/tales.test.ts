/** BRDC-HALL-004 — Season 4's Hall of Fame on the Worker. */
import { describe, expect, it } from 'vitest';
import { listLegends, publishLegend } from './tales.js';
import type { KV } from './index.js';

function memoryKv(): KV {
  const m = new Map<string, string>();
  return {
    get: async (k) => m.get(k) ?? null,
    put: async (k, v) => void m.set(k, v),
    delete: async (k) => void m.delete(k),
    list: async (o) => ({ keys: [...m.keys()].filter((k) => !o?.prefix || k.startsWith(o.prefix)).map((name) => ({ name })) }),
  };
}

const legend = (id: string, acts: number, season = 's4') => ({ id, playerId: 'p', season, name: 'Agnes', cls: 'librarian', born: '2026-12-01', ended: '2026-12-14', tales: 7, acts, levels: 2, beaten: 0, renown: 1e9 });

describe('the Hall of Fame on the Worker', () => {
  it('keeps one row a story, ranks by renown it works out itself, and keeps seasons apart', async () => {
    const kv = memoryKv();
    expect(await publishLegend(kv, legend('a', 3))).not.toBeNull();
    await publishLegend(kv, legend('b', 9));
    await publishLegend(kv, legend('a', 4)); // a retried post replaces its row
    await publishLegend(kv, legend('c', 50, 's5'));
    const hall = await listLegends(kv, 's4');
    expect(hall.map((l) => l.id)).toEqual(['b', 'a']);
    expect(hall[1]!.renown).toBe(4 * 10 + 7 * 5 + 15);
    expect(await listLegends(kv, 's5')).toHaveLength(1);
  });
  it('refuses what is not a legend', async () => {
    expect(await publishLegend(memoryKv(), { name: 'x' })).toBeNull();
  });
});
