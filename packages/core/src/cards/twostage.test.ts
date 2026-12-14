import { describe, expect, it } from 'vitest';
import { createAdventurer, maxMind } from './adventurer.js';
import { ENCOUNTERS } from './content/encounters.js';
import { ANCHOR_CARDS } from './content/anchors.js';
import { OMENS, omenOf } from './content/omens.js';
import { THENS } from './content/thens.js';
import { PLACE_CARDS } from './places.js';
import { beginTale, choose, taleActNeed, taleCard } from './tale.js';
import { follow, thenNeed, thenOf, twoStage } from './twostage.js';
import type { Adventurer, TaleState } from './types.js';

const fixed = (...xs: number[]) => {
  let i = 0;
  return () => xs[i++ % xs.length]!;
};
const SIX = 0.9, ONE = 0;
const hero = (): Adventurer => ({ ...createAdventurer('Agnes', 'dockworker', '2026-12-01'), attrs: { courage: 2, attention: 2, composure: 2 }, mind: 7, items: [], tales: 1 });
const at = (id: string, over: Partial<TaleState> = {}): TaleState => ({
  ...beginTale({ cls: 'dockworker', seed: 's', day: '2026-12-01', zone: 'northern', fast: true, now: 0, distanceM: 0 }),
  ...over,
  current: { cardId: id, phase: 'choose', diff: 1, events: [] },
});

describe('two-stage encounters (BRDC-STORY-004)', () => {
  it('scenes, horrors and windows have a second beat; monsters and finds do not', () => {
    expect(twoStage(taleCard('ticket-stub')!)).toBe(true);
    expect(twoStage(taleCard('number-called')!)).toBe(true);
    expect(twoStage(taleCard('frozen-window')!)).toBe(true);
    expect(twoStage(taleCard('stamp')!)).toBe(false);
    expect(twoStage(taleCard('snow-something')!)).toBe(false);
  });

  it('a pass pays at once, then pressing on pays more', () => {
    const first = choose(at('ticket-stub'), hero(), 0, {}, fixed(SIX));
    expect(first.tale.current!.phase).toBe('then');
    expect(first.tale.current!.first!.pass).toBe(true);
    const clues = first.tale.clues + first.tale.actsDone * 2; // an act may have spent them
    const bold = follow(first.tale, first.adventurer, 1, fixed(SIX, SIX, SIX, 0.99));
    const p = bold.tale.current!;
    expect(p.phase).toBe('result');
    expect(p.pass).toBe(true);
    expect(p.message).toBe(thenOf(taleCard('ticket-stub')!, true).pass);
    expect(p.events).toContain(`+${thenNeed(1)} clues`);
    expect(bold.tale.clues + bold.tale.actsDone * 2).toBeGreaterThanOrEqual(clues);
  });

  it('pressing on and missing raises the Shadow, and the first reward stays', () => {
    const first = choose(at('ticket-stub', { clues: 0 }), hero(), 0, {}, fixed(SIX));
    const missed = follow(first.tale, first.adventurer, 1, fixed(ONE));
    expect(missed.tale.shadow).toBe(first.tale.shadow + 1);
    expect(missed.tale.current!.pass).toBe(true);
    expect(missed.tale.current!.message).toBe(thenOf(taleCard('ticket-stub')!, true).fail);
  });

  it('a miss holds its harm: putting it right turns it away', () => {
    const first = choose(at('number-called'), hero(), 0, {}, fixed(ONE));
    expect(first.tale.current!.phase).toBe('then');
    expect(first.adventurer.mind).toBe(maxMind(hero()));
    const saved = follow(first.tale, first.adventurer, 0, fixed(SIX));
    expect(saved.adventurer.mind).toBe(maxMind(hero()));
    expect(saved.tale.current!.pass).toBe(true);
    expect(saved.tale.current!.events).toContain('You put it right: no harm done.');
    const lost = follow(first.tale, first.adventurer, 0, fixed(ONE));
    expect(lost.adventurer.mind).toBe(maxMind(hero()) - 2);
    expect(lost.tale.current!.pass).toBe(false);
    expect(lost.tale.current!.first!.pass).toBe(false);
  });

  it('ignores a way that is not there, and a card not at its second beat', () => {
    const first = choose(at('ticket-stub'), hero(), 0, {}, fixed(SIX));
    expect(follow(first.tale, first.adventurer, 2, fixed(SIX)).tale).toBe(first.tale);
    const t = at('ticket-stub');
    expect(follow(t, hero(), 0, fixed(SIX)).tale).toBe(t);
  });

  it('every pool has steady and bold ways, and every card its omen', () => {
    for (const k of Object.values(THENS)) for (const t of [...k.pass, ...k.fail]) expect(t.ways).toHaveLength(2);
    const all = [...ENCOUNTERS, ...ANCHOR_CARDS, ...PLACE_CARDS, ...['boss-envoy', 'boss-deep', 'boss-dream'].map((id) => ({ id }))];
    const missing = all.filter((c) => !OMENS[c.id]).map((c) => c.id);
    expect(missing).toEqual([]);
    expect(omenOf('nobody')).toMatch(/queue/);
  });
});

describe('detail pages behind the tiles (Infinite 2026-12-12)', () => {
  it('every tile and chip of the top bar has one', async () => {
    const { TERM_DETAILS } = await import('./content/termDetails.js');
    for (const id of ['mind', 'shadow', 'act', 'steps', 'horror', 'insanity', 'follower', 'mythos'] as const) {
      const d = TERM_DETAILS[id]!;
      expect(d.rises.length).toBeGreaterThan(0);
      expect(d.eases.length).toBeGreaterThan(0);
      expect(d.edge.length).toBeGreaterThan(20);
      expect(d.lore.length).toBeGreaterThan(20);
    }
  });
});

describe('the second beat is a real choice (BRDC-STORY-005, 70 / 40)', () => {
  it('steady ≈70 %, bold ≈40 %, for everyone', async () => {
    const { thenChance, thenDice } = await import('./twostage.js');
    const { chanceOf } = await import('./hints.js');
    expect(thenChance(0)).toBe(70);
    expect(thenChance(1)).toBe(41);
    expect(thenDice(0)).toBe(3);
    expect(thenDice(1)).toBe(4);
    expect(chanceOf(1, 1)).toBeCloseTo(1 / 3);
  });
  it('a strong walker presses on no more surely than a weak one', () => {
    const strong = { ...hero(), attrs: { courage: 5, attention: 5, composure: 5 } };
    const first = choose(at('ticket-stub', { clues: 0 }), strong, 0, {}, fixed(SIX));
    // three misses on the steady way's three dice: a strong walker can miss too
    const missed = follow(first.tale, first.adventurer, 0, fixed(ONE));
    expect(missed.tale.current!.message).toBe(thenOf(taleCard('ticket-stub')!, true).fail);
    expect(missed.tale.current!.faces).toHaveLength(3);
  });
  it('only the bold way turns up a find', () => {
    const first = choose(at('ticket-stub', { clues: 0 }), hero(), 0, {}, fixed(SIX));
    const steady = follow(first.tale, first.adventurer, 0, fixed(SIX, SIX, SIX, 0));
    expect(steady.tale.current!.gained).toBe(first.tale.current!.gained);
    const bold = follow(first.tale, first.adventurer, 1, fixed(SIX, SIX, SIX, SIX, 0));
    expect(bold.tale.current!.gained).toBeDefined();
  });
});

describe('a bold night is not a thin one (BRDC-FAST-005)', () => {
  it('the bold way, early in an act, opens it a clue wider; later, as before', () => {
    const early = choose(at('ticket-stub', { clues: 0 }), hero(), 0, {}, fixed(SIX));
    const bold = follow(early.tale, early.adventurer, 1, fixed(SIX, SIX, SIX, SIX, 0.9));
    const opens = early.tale.clues * 2 < taleActNeed(early.tale);
    expect((bold.tale.gathered ?? 0) - (early.tale.gathered ?? 0)).toBe(opens ? 3 : 2);
    // Late in an act: the bold way pays its two, no more.
    const late = { ...early.tale, clues: taleActNeed(early.tale) - 1 };
    const boldLate = follow(late, early.adventurer, 1, fixed(SIX, SIX, SIX, SIX, 0.9));
    expect((boldLate.tale.gathered ?? 0) - (late.gathered ?? 0)).toBe(2);
    // At the very start of an act: three.
    const fresh = { ...early.tale, clues: 0 };
    const boldFresh = follow(fresh, early.adventurer, 1, fixed(SIX, SIX, SIX, SIX, 0.9));
    expect((boldFresh.tale.gathered ?? 0) - (fresh.gathered ?? 0)).toBe(3);
    const steady = follow(early.tale, early.adventurer, 0, fixed(SIX, SIX, SIX, 0.9));
    expect((steady.tale.gathered ?? 0) - (early.tale.gathered ?? 0)).toBe(1);
  });
});
