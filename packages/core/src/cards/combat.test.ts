import { BOSS_HITS } from './bosses.js';
import { describe, expect, it } from 'vitest';
import { createAdventurer, maxMind } from './adventurer.js';
import { foeLine } from './combat.js';
import { HOUSE_CALL, beginTale, choose, drawEncounter, taleCard } from './tale.js';
import { DEFAULT_FOE, ROUNDS, foeOf, waysOf } from './ways.js';
import { bossFor } from './bosses.js';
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
    expect(s.tale.clues).toBe(2);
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
    expect(f.tale.current!.phase).toBe('result'); // one round and a joke
    expect(f.tale.clues).toBe(0);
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

describe('the last monsters (design plan: "LOPPUHIRVIÖT")', () => {
  it('come once the second act is done, by the water the Lord of the Deep', () => {
    const t = { ...fightAt('x'), current: null };
    const last = { ...t, chapter: 7 };
    expect(bossFor(last, undefined)).toBeUndefined();
    expect(bossFor({ ...last, actsDone: 1 }, 'lake')!.id).toBe('boss-deep');
    expect(['boss-envoy', 'boss-dream']).toContain(bossFor({ ...last, actsDone: 1 }, 'forest')!.id);
    expect(bossFor({ ...last, actsDone: 1, seen: ['boss-deep'] }, 'lake')).toBeUndefined();
    // A slow evening meets it too: the fifth card at the latest.
    expect(bossFor({ ...last, encounters: 4 }, 'lake')!.id).toBe('boss-deep');
    for (let n = 1; n < 7; n += 1) expect(bossFor({ ...t, chapter: n, actsDone: 5, encounters: 9 }, 'lake')).toBeUndefined();
  });

  it('the Dream-Weaver is fought with Composure', () => {
    expect(waysOf(taleCard('boss-dream')!)[0]!.attr).toBe('composure');
  });

  it('the Envoy shifts: half the hits land unless you are armed for monsters', () => {
    const bare = choose(fightAt('boss-envoy'), hero({ attrs: { courage: 3, attention: 2, composure: 2 } }), 0, {}, fixed(SIX));
    expect(bare.tale.current!.fight!.wounds).toBe(2); // 4 sixes → 2 land
  });

  it('the Lord of the Deep dies only by the rite, and beating a last monster wins the tale', () => {
    // Hurt already, and struck again; without the rite it stays at one short.
    const strong = hero({ attrs: { courage: 5, attention: 2, composure: 2 }, mind: 9, levels: 4 });
    const hurt = { ...fightAt('boss-deep'), current: { ...fightAt('boss-deep').current!, fight: { wounds: BOSS_HITS - 5, toughness: BOSS_HITS, round: 1 } } };
    const noRite = choose(hurt, { ...strong, steps: 0 }, 0, {}, fixed(SIX));
    expect(noRite.tale.current!.phase).toBe('choose');
    expect(noRite.tale.current!.fight!.wounds).toBe(BOSS_HITS - 1);
    const rite = choose(hurt, { ...strong, mythos: 1 }, 0, {}, fixed(SIX));
    expect(rite.tale.current!.pass).toBe(true);
    expect(rite.tale.bossBeaten).toBe('The Lord of the Deep');
    expect(rite.adventurer.mythos).toBe(0);
  });

  it('the Envoy cannot be outwalked; the Dream-Weaver tires of a walker who holds (play-test v0.25.0)', () => {
    expect(waysOf(taleCard('boss-envoy')!).map((w) => w.id)).toEqual(['attack', 'defend']);
    expect(waysOf(taleCard('boss-deep')!).map((w) => w.id)).toContain('flee');
    const calm = hero({ attrs: { courage: 1, attention: 2, composure: 5 }, mind: 9 });
    const held = choose(fightAt('boss-dream'), calm, 1, {}, fixed(SIX));
    expect(held.tale.current!.fight!.wounds).toBe(1);
    expect(held.tale.current!.events).toContain('It tires of you: 1 hit.');
  });
});

describe('what the kit does (design plan: "ESINEET")', () => {
  it('the dagger finishes a ghoul in one blow; the silver cross keeps a cultist quiet', () => {
    const g = choose(fightAt('hungry-ghoul'), hero({ items: ['dagger'] }), 0, {}, fixed(SIX, ONE, ONE));
    expect(g.tale.current!.phase).toBe('result');
    expect(g.tale.current!.pass).toBe(true);
    const c = choose(fightAt('cultist-seven'), hero({ items: ['silver-cross'] }), 0, {}, fixed(SIX, ONE, ONE, ONE, ONE));
    expect(c.tale.current!.fight!.toughness).toBe(2);
    expect(c.adventurer.mind).toBe(7);
  });

  it('the medical bag mends before a break, once a walk', () => {
    const t = fightAt('sleepless-guard');
    const s = choose(t, hero({ mind: 1, items: ['medical-bag'] }), 0, {}, fixed(ONE));
    expect(s.adventurer.mind).toBeGreaterThan(0);
    expect(s.tale.spent).toContain('medical-bag');
  });
});

describe('investigator gifts', () => {
  it('house call: the doctor mends 1 Mind every fourth card', () => {
    const t = { ...beginTale({ cls: 'doctor', seed: 's4', day: 'd', zone: 'northern', fast: true, now: 0, distanceM: 0 }), encounters: HOUSE_CALL - 1 };
    const a = { ...createAdventurer('', 'doctor', 'd'), mind: 3, tales: 1 };
    expect(drawEncounter(t, a, 'k', 0, 0, 0, fixed(0.5)).adventurer.mind).toBe(4);
  });

  it('second take: a Mythos card also gives the journalist a clue', () => {
    const t = { ...beginTale({ cls: 'journalist', seed: 's4', day: 'd', zone: 'northern', fast: true, now: 0, distanceM: 0 }), current: { cardId: 'hungry-ghoul', phase: 'choose' as const, diff: 1, events: [] } };
    const a = { ...createAdventurer('', 'journalist', 'd'), mythos: 1, tales: 1 };
    const s = choose(t, a, 1, { mythos: true }, fixed(ONE));
    expect(s.tale.clues).toBe(1);
  });
});

describe('the pocket torch', () => {
  it('a won scene gives one clue more, once a walk', () => {
    const t = { ...beginTale({ cls: 'medium', seed: 's4', day: 'd', zone: 'northern', fast: true, now: 0, distanceM: 0 }), current: { cardId: 'philosopher-doubts', phase: 'choose' as const, diff: 1, events: [] } };
    const s = choose(t, hero({ items: ['pocket-torch'] }), 0, {}, fixed(SIX));
    expect(s.tale.clues).toBe(2); // one from the scene, one from the torch
    expect(s.tale.spent).toContain('pocket-torch');
  });
});

describe('Rourke and the old book', () => {
  it('the soldier gives up an item and the blow misses', () => {
    const t = { ...fightAt('sleepless-guard'), cls: 'soldier' as const };
    const s = choose(t, hero({ items: ['dagger', 'amulet'] }), 0, { sacrifice: true }, fixed(ONE));
    expect(s.adventurer.items).toEqual(['dagger']);
    expect(s.adventurer.mind).toBe(7);
  });
});

describe('Professor Voss', () => {
  it('casts two spells a walk', () => {
    const t = { ...fightAt('hungry-ghoul'), cls: 'occultist' as const };
    const a = { ...createAdventurer('', 'occultist', 'd'), tales: 1 };
    const one = choose(t, a, 1, { spell: true }, fixed(ONE));
    expect(one.tale.spellUsed).toBe(false);
    const two = choose(one.tale, one.adventurer, 1, { spell: true }, fixed(ONE));
    expect(two.tale.spellUsed).toBe(true);
  });
});

describe('the stopped pocket watch', () => {
  it('holds the Envoy to one shape: every hit lands', () => {
    const s = choose(fightAt('boss-envoy'), hero({ items: ['stopped-watch'], attrs: { courage: 3, attention: 2, composure: 2 } }), 0, {}, fixed(SIX));
    expect(s.tale.current!.fight!.wounds).toBe(5); // 5 dice (the watch is a Courage item too), 5 hits, none lost to his shapes
  });
});

describe('play-test 2026-12-09 fixes', () => {
  it("Grug's bridge keeps its own words: Courage attacks, Composure guards, Attention gets away", () => {
    const w = waysOf(taleCard('anchor-troll')!);
    expect(w.map((x) => x.label)).toEqual(['Argue the other side', 'Agree to disagree', 'Read the argument']);
    expect(w.map((x) => x.attr)).toEqual(['courage', 'composure', 'attention']);
  });

  it('a landmark find gives what it promises', () => {
    const t = beginTale({ cls: 'medium', seed: 's4', day: 'd', zone: 'northern', fast: true, now: 0, distanceM: 0 });
    const s = drawEncounter(t, hero(), 'k', 0, 0, 0, fixed(0.5), { anchor: { site: 'staff', day: 'd' } });
    expect(s.tale.current!.gained).toBe('counting-staff');
    expect(s.adventurer.items).toContain('counting-staff');
  });
});

describe('every calling has a fair way against every last monster (BRDC-COMBAT-010)', () => {
  it('the attack rolls the walker’s best attribute against a last monster, and only there', async () => {
    const { CLASSES } = await import('./classes.js');
    const { createAdventurer, baseDice } = await import('./adventurer.js');
    const { BOSSES } = await import('./bosses.js');
    const { wayAttr, waysOf } = await import('./ways.js');
    const { riskOf } = await import('./hints.js');
    for (const c of CLASSES) {
      const a = createAdventurer('X', c.id, '2026-12-01');
      const best = Math.max(...Object.values(a.attrs));
      for (const b of BOSSES) {
        const i = waysOf(b).findIndex((w) => w.id === 'attack');
        expect(a.attrs[wayAttr(b, a, i)]).toBe(best);
        expect(baseDice(a, wayAttr(b, a, i))).toBeGreaterThanOrEqual(3);
        expect(riskOf(baseDice(a, wayAttr(b, a, i)), 1)).not.toMatch(/long shot|needs help/);
      }
    }
  });
});

describe('a last monster you hurt flinches (BRDC-COMBAT-011)', () => {
  it('on a round you hit it, its blow lands one softer; on a miss, in full', () => {
    const walker = hero({ attrs: { courage: 2, attention: 4, composure: 1 } });
    const hit = choose(fightAt('boss-envoy'), walker, 0, {}, fixed(SIX));
    const miss = choose(fightAt('boss-envoy'), walker, 0, {}, fixed(ONE));
    expect(hit.tale.current!.events.join(' ')).toMatch(/flinches/);
    expect(miss.tale.current!.events.join(' ')).not.toMatch(/flinches/);
    expect(walker.mind - hit.adventurer.mind).toBeLessThan(walker.mind - miss.adventurer.mind);
  });
  it('an ordinary monster does not flinch', () => {
    const s = choose(fightAt('ghoul'), hero(), 0, {}, fixed(SIX));
    expect((s.tale.current?.events ?? []).join(' ')).not.toMatch(/flinches/);
  });
});
