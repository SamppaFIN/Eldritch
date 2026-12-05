import { describe, expect, it } from 'vitest';
import { createAdventurer, maxMind } from './adventurer.js';
import { foeLine } from './combat.js';
import { beginTale, choose, drawEncounter, taleCard } from './tale.js';
import { DEFAULT_FOE, ROUNDS, foeOf, waysOf } from './ways.js';
import type { Adventurer, TaleState } from './types.js';

const fixed = (...xs: number[]) => {
  let i = 0;
  return () => xs[i++ % xs.length]!;
};
const SIX = 0.9, ONE = 0.0;
const hero = (over: Partial<Adventurer> = {}): Adventurer => ({
  ...createAdventurer('Agnes', 'medium', '2026-12-01'), attrs: { courage: 2, attention: 2, composure: 2 }, mind: 7, items: [], tales: 1, ...over,
});
const fightAt = (id: string, over: Partial<TaleState> = {}): TaleState => ({
  ...beginTale({ cls: 'medium', seed: 's4', day: '2026-12-01', zone: 'northern', fast: true, now: 0, distanceM: 0 }),
  current: { cardId: id, phase: 'choose', diff: 1, events: [] }, ...over,
});

describe('monster fights (design plan 2026-12-05: "HIRVIÖTAISTELU")', () => {
  it('every monster is fought three ways: its own attack, hold, flee', () => {
    const ways = waysOf(taleCard('cultist-seven')!);
    expect(ways.map((w) => w.id)).toEqual(['attack', 'defend', 'flee']);
    expect(ways[0]!.label).toBe('Knock the ticket out of his hand');
    expect(foeOf(taleCard('stamp')!)).toEqual(DEFAULT_FOE);
  });

  it('enough hits beat it: clues by its toughness, no Follower', () => {
    const s = choose(fightAt('hungry-ghoul'), hero(), 0, {}, fixed(SIX));
    expect(s.tale.current!.phase).toBe('result');
    expect(s.tale.current!.pass).toBe(true);
    expect(s.tale.actsDone).toBe(1); // its two clues finish the first act at once
    expect(s.tale.follower).toBe(false);
  });

  it('a miss lets it strike, and the fight goes on to the next round', () => {
    const s = choose(fightAt('sleepless-guard'), hero(), 0, {}, fixed(ONE));
    expect(s.tale.current!.phase).toBe('choose');
    expect(s.tale.current!.fight!.round).toBe(2);
    expect(s.adventurer.mind).toBeLessThan(7);
    expect(foeLine(taleCard('sleepless-guard')!, s.tale.current!.fight)).toContain('round 2 of 3');
  });

  it('holding your ground turns the blow and braces the next attack', () => {
    const s = choose(fightAt('sleepless-guard'), hero(), 1, {}, fixed(SIX));
    expect(s.adventurer.mind).toBe(7);
    expect(s.tale.current!.fight!.braced).toBe(true);
  });

  it('a clean flight: nothing follows, nothing gained', () => {
    const s = choose(fightAt('hungry-ghoul'), hero(), 2, {}, fixed(SIX));
    expect(s.tale.current!.pass).toBe(false);
    expect(s.tale.follower).toBe(false);
    expect(s.tale.clues).toBe(0);
  });

  it('after three rounds it slips away and follows you', () => {
    let t = fightAt('sleepless-guard');
    let a = hero({ mind: maxMind(hero()) });
    for (let r = 0; r < ROUNDS; r += 1) ({ tale: t, adventurer: a } = choose(t, a, 1, {}, fixed(ONE)));
    expect(t.current!.phase).toBe('result');
    expect(t.follower).toBe(true);
  });

  it('specials: the cultist calls help, the ghoul eats, the fog cannot be hit', () => {
    const c = choose(fightAt('cultist-seven'), hero(), 0, {}, fixed(SIX, ONE, ONE)); // one hit of two
    expect(c.tale.current!.fight!.toughness).toBe(3);
    const g = choose(fightAt('hungry-ghoul'), hero({ items: ['ice-pick'] }), 0, {}, fixed(SIX));
    expect(g.adventurer.items).toEqual([]);
    const f = choose(fightAt('fog-gas'), hero(), 0, {}, fixed(SIX));
    expect(f.tale.current!.fight!.wounds).toBe(0);
    expect(f.adventurer.mind).toBe(7);
  });

  it('small monsters come first: no tier 2 before an act is done', () => {
    for (let i = 0; i < 60; i += 1) {
      const t = { ...fightAt('x'), current: null, seed: `t${i}` };
      const s = drawEncounter(t, hero(), `k${i}`, 0, 0, 0, fixed(0.5));
      const card = taleCard(s.tale.current!.cardId)!;
      if (card.kind === 'monster') expect(foeOf(card).tier).toBe(1);
    }
  });
});
