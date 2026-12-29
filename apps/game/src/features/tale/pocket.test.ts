import { describe, expect, it } from 'vitest';
import { ANCHOR_SITES, cellAt, choose, follow, createAdventurer } from '@es3/core';
import type { LatLng } from '@es3/core';
import { QUIET_SKY, advance, drawNow, turnOver, visit, type Story } from './taleFlow.js';
import { QUEUE_MAX, stack } from './pocket.js';
import { marksOf, noteResult } from './journal.js';
import { taleAnchorSites } from './anchorSites.js';

const A: LatLng = { lat: 61.4729, lng: 23.7258 };
const T0 = Date.UTC(2026, 11, 11, 17);
const story = (): Story => ({
  adventurer: createAdventurer('', 'watchman', '2026-12-02'),
  saved: { tale: null, walkedM: 0, prevDistanceM: 0, clockMs: 0, prevAt: T0 },
  ending: null, idleFrom: 0, chronicles: [], heirloom: null,
});
/** A tale begun and the first card's wait walked off. */
const walking = (): Story => {
  const begun = drawNow(story(), A, T0, QUIET_SKY);
  return { ...begun, saved: { ...begun.saved, prevDistanceM: 0, prevAt: T0 } };
};
// Far enough and long enough for a card to fall due.
const fix = (m: number, mins: number, pocket: boolean) => ({ distanceM: m, at: T0 + mins * 60_000, point: A, calm: false, sky: QUIET_SKY, pocket });

describe('pocket mode: cards stack, then turn over one by one (Infinite 2026-12-11)', () => {
  it('in the pocket a due card is stacked, not dealt, and the pace moves on', () => {
    const s = advance(walking(), fix(400, 6, true));
    expect(s.saved.tale?.current ?? null).toBeNull();
    expect(s.saved.queue).toHaveLength(1);
    expect(s.saved.tale?.lastDistanceM).toBe(s.saved.walkedM);
    // The next fix right after is not due again: no flood of stacked cards.
    expect(advance(s, fix(410, 6.2, true)).saved.queue).toHaveLength(1);
  });

  it('out of the pocket the same fix deals at once, and notes it in the journal', () => {
    const s = advance(walking(), fix(400, 6, false));
    expect(s.saved.tale?.current).toBeTruthy();
    expect(s.saved.queue ?? []).toHaveLength(0);
    expect(s.saved.journal).toHaveLength(1);
    expect(s.saved.journal?.[0]?.at).toEqual(A);
  });

  it('turning over deals the oldest stacked card where it fell due, and keeps the walk’s pace', () => {
    const s = advance(walking(), fix(400, 6, true));
    const before = s.saved.tale!;
    const t = turnOver(s, QUIET_SKY);
    expect(t.saved.tale?.current).toBeTruthy();
    expect(t.saved.queue).toHaveLength(0);
    expect(t.saved.tale?.lastAt).toBe(before.lastAt);
    expect(t.saved.journal?.[0]?.time).toBe(T0 + 6 * 60_000);
    expect(turnOver(t, QUIET_SKY)).toBe(t); // a card on the table: nothing more turns over
  });

  it('a place passed twice is stacked once, and only a card turned over quiets it (BRDC-PLACE-002)', () => {
    const home = { h3: cellAt(A), kind: 'mythos' as const, day: '2026-12-01', visited: '2026-12-01' };
    const w = walking();
    // The town's own place beside it has spoken this week: the found one is next.
    const start: Story = { ...w, adventurer: { ...w.adventurer!, anchors: Object.fromEntries(ANCHOR_SITES.map((id) => [id, '2026-12-11'])) }, saved: { ...w.saved, places: [home] } };
    const back = advance(advance(start, fix(400, 6, true)), fix(800, 12, true));
    expect(back.saved.queue!.map((q) => q.where.place)).toEqual(['mythos', undefined]);
    // Never turned over, it keeps its card; turned over, it is quiet for the week.
    expect(back.saved.places).toEqual([home]);
    const read = turnOver(back, QUIET_SKY);
    expect(read.saved.tale?.current?.cardId).toBe('place-mythos');
    expect(read.saved.places).toEqual([{ ...home, visited: '2026-12-11' }]);
  });

  it('a landmark waits in the stack once, and is not marked before it is read', () => {
    const at = (m: number, mins: number) => ({ ...fix(m, mins, true), point: taleAnchorSites().find((s) => s.id === 'statue')!.at });
    const one = advance(walking(), at(400, 6));
    expect(one.saved.queue![0]!.where.anchor?.site).toBe('statue');
    expect(one.adventurer!.anchors).toEqual({});
    const two = advance(one, at(800, 12));
    expect(two.saved.queue!.filter((q) => q.where.anchor?.site === 'statue')).toHaveLength(1);
    expect(turnOver(two, QUIET_SKY).adventurer!.anchors).toEqual({ statue: '2026-12-11' });
  });

  it('a place asked in person leaves the stack: its card does not come twice', () => {
    const STATUE = taleAnchorSites().find((s) => s.id === 'statue')!.at;
    const one = advance(walking(), { ...fix(400, 6, true), point: STATUE });
    const asked = visit(one, 'statue', STATUE, T0 + 7 * 60_000, QUIET_SKY);
    expect(asked.saved.tale?.current?.cardId).toBe('anchor-statue');
    expect(asked.saved.queue).toHaveLength(0);
  });

  it('stacks no more than a long evening’s worth', () => {
    const tale = walking().saved.tale!;
    const q = { key: 'k', where: {}, at: A, cell: null, time: 0, clockMs: 0, walkedM: 0 };
    const full = Array.from({ length: QUEUE_MAX }, () => q);
    expect(stack(full, tale, q).queue).toHaveLength(QUEUE_MAX);
  });
});

describe('the journal (Infinite 2026-12-11)', () => {
  it('notes how a card came out, and leaves a marker with its picture', () => {
    const dealt = advance(walking(), fix(400, 6, false));
    const first = choose(dealt.saved.tale!, dealt.adventurer!, 0, {}, () => 0.99);
    // A two-stage card settles after its second beat (BRDC-STORY-004); a monster after its fight.
    const settled = first.tale.current?.phase === 'then' ? follow(first.tale, first.adventurer, 0, () => 0.99) : first;
    const j = noteResult(dealt.saved.journal ?? [], settled.tale);
    expect(j[0]?.result).toMatch(/^(pass|fail|beaten|escaped|standing)$/);
    const marks = marksOf(j, T0 + 7 * 60_000);
    expect(marks).toHaveLength(1);
    expect(marks[0]?.art).toMatch(/art\/.+\.svg$/);
    expect(marks[0]?.when).toMatch(/^Today /);
  });
});
