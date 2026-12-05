/** The shared season on the Worker: the town’s terror (BRDC-TERROR-001) and its mysteries (BRDC-MYSTERY-001). */
import { describe, expect, it } from 'vitest';
import { handleSeasonState } from './seasonState.js';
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

const send = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const bare = (status: number) => new Response(null, { status });

async function call(kv: KV, method: string, path: string, body?: unknown) {
  const url = new URL(`https://w.example${path}`);
  const req = new Request(url, { method, ...(body ? { body: JSON.stringify(body), headers: { 'content-type': 'application/json' } } : {}) });
  return handleSeasonState(req, url, kv, 'key', send, bare, async () => []);
}

describe('the town’s terror on the Worker', () => {
  it('rises with a gate left open, falls with a seal, once each way per gate', async () => {
    const kv = memoryKv();
    await kv.put('season:state', JSON.stringify({ n: 3, name: 'S3', seed: 's3', phase: 'open', opensAt: Date.now(), doom: 0, bossHp: 0, bossMaxHp: 0 }));
    await call(kv, 'POST', '/season/doom', { gateId: 'a', delta: 1 });
    await call(kv, 'POST', '/season/doom', { gateId: 'b', delta: 1 });
    await call(kv, 'POST', '/season/doom', { gateId: 'b', delta: 1 }); // the same move twice counts once
    let season = (await (await call(kv, 'GET', '/season'))?.json()) as { terror?: number };
    expect(season.terror).toBe(2);
    await call(kv, 'POST', '/season/doom', { gateId: 'a', delta: -1 });
    season = (await (await call(kv, 'GET', '/season'))?.json()) as { terror?: number };
    expect(season.terror).toBe(1);
  });
});

describe('the town’s mysteries on the Worker (BRDC-MYSTERY-001)', () => {
  it('counts the seals and sums each realm’s clues, only ever up', async () => {
    const kv = memoryKv();
    await kv.put('season:state', JSON.stringify({ n: 3, name: 'S3', seed: 's3', phase: 'open', opensAt: Date.now(), doom: 0, bossHp: 0, bossMaxHp: 0 }));
    await call(kv, 'POST', '/season/doom', { gateId: 'a', delta: -1 });
    await call(kv, 'POST', '/season/clues', { realm: 'r1', gathered: 12 });
    await call(kv, 'POST', '/season/clues', { realm: 'r2', gathered: 20 });
    await call(kv, 'POST', '/season/clues', { realm: 'r1', gathered: 5 }); // a lower count changes nothing
    await call(kv, 'POST', '/season/clues', { realm: 'r3', gathered: 9_999 }); // and one realm is capped
    const season = (await (await call(kv, 'GET', '/season'))?.json()) as { cluesGathered?: number; sealedGates?: number };
    expect(season.sealedGates).toBe(1);
    expect(season.cluesGathered).toBe(12 + 20 + 60);
  });
});

describe('opening Season 4 (BRDC-RULESET-001, BRDC-WINTER-001)', () => {
  const admin = (kv: KV, body: unknown) =>
    handleSeasonState(
      new Request('https://w.example/season/open', { method: 'POST', body: JSON.stringify(body), headers: { 'content-type': 'application/json', 'x-admin-key': 'key' } }),
      new URL('https://w.example/season/open'), kv, 'key', send, bare, async () => [],
    );
  it('takes the rules, the winter and its Legacy; an old body opens the old game', async () => {
    const kv = memoryKv();
    const s4 = (await (await admin(kv, { n: 4, name: 'The Call of the Aurora', seed: 's4', ruleset: 'cards', overlay: 'winter', legacyMult: 1.3 }))?.json()) as Record<string, unknown>;
    expect(s4).toMatchObject({ n: 4, ruleset: 'cards', overlay: 'winter', legacyMult: 1.3, phase: 'open' });
    const s3 = (await (await admin(kv, { n: 3, name: 'x', seed: 'y', ruleset: 'chess', overlay: 'spring', legacyMult: 99 }))?.json()) as Record<string, unknown>;
    expect(s3.ruleset).toBeUndefined();
    expect(s3.overlay).toBeUndefined();
    expect(s3.legacyMult).toBeUndefined();
  });
});
