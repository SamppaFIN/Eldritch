import { describe, expect, it } from 'vitest';
import { createAdventurer, maxMind } from './adventurer.js';
import { ENCOUNTERS } from './content/encounters.js';
import { ANCHOR_CARDS } from './content/anchors.js';
import { OMENS, omenOf } from './content/omens.js';
import { THENS } from './content/thens.js';
import { PLACE_CARDS } from './places.js';
import { beginTale, choose, taleCard } from './tale.js';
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
