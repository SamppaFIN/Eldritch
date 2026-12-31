import { describe, expect, it } from 'vitest';
import { createAdventurer } from './adventurer.js';
import { endCost } from './peril.js';
import { endTale } from './ending.js';
import { goesOn, pickUp } from './resume.js';
import { chapterOf, nextIsTomorrow, openChapter } from './story.js';
import { beginTale } from './tale.js';
import type { Adventurer, TaleState } from './types.js';

/** BRDC-FAST-007: a walk ended is set down, and the same day's next walk goes on with it. */
const DAY = '2026-12-26';
const hero = (over: Partial<Adventurer> = {}): Adventurer => ({ ...createAdventurer('', 'dockworker', DAY), ...over });
const open = (a0: Adventurer, over: Partial<TaleState> = {}) => {
  const a = openChapter(a0, DAY).adventurer;
  const c = chapterOf(a);
  return { a, t: { ...beginTale({ cls: a.cls, seed: 's', day: DAY, zone: 'northern', fast: true, now: 0, distanceM: 0, chapter: c.n, cycle: c.cycle }), ...over } };
};
const end = (s: { a: Adventurer; t: TaleState }) => endTale(s.t, s.a, () => 0.5);
const mid = { actsDone: 1, clues: 2, shadow: 3, encounters: 6, seen: ['terminal'], spellUsed: true, wounds: { courage: 1 }, xpEarned: 7, gathered: 6, kept: ['ice-pick'] };

describe('the same day goes on (BRDC-FAST-007)', () => {
  it('picks up the act, the clues, the Shadow and what was used', () => {
    const e = end(open(hero(), mid));
    expect(goesOn(e.paused, e.adventurer, DAY)).toBe(true);
    const { tale, adventurer } = pickUp(e.paused!, e.adventurer, 900, 1200);
    expect(tale).toMatchObject({ actsDone: 1, clues: 2, shadow: 3, encounters: 6, seen: ['terminal'], spellUsed: true, wounds: { courage: 1 }, again: true, lastAt: 900, lastDistanceM: 1200 });
    expect(chapterOf(adventurer).n).toBe(1);
    expect(adventurer.tales).toBe(0);
    expect(chapterOf(end({ a: adventurer, t: tale }).adventurer).n).toBe(2);
    expect(nextIsTomorrow(e.adventurer, DAY)).toBe(true);
  });

  it('pays once: no second reward, night or Horror for the same acts', () => {
    const one = end(open(hero(), mid));
    expect(one.gained).toBeDefined();
    const up = pickUp(one.paused!, one.adventurer, 0, 0);
    const two = end({ a: up.adventurer, t: up.tale });
    expect([two.gained, two.xp, two.gathered]).toEqual([undefined, 0, 0]);
    expect(two.adventurer.xp).toBe(one.adventurer.xp);
    expect(two.adventurer.tales).toBe(1);
    // What the second walk earned on its cards is paid, and the day's ledger adds up.
    const three = end({ a: up.adventurer, t: { ...up.tale, actsDone: 2, encounters: 9, xpEarned: 4, gathered: 5, kept: ['crowbar'] } });
    expect([three.gained, three.xp, three.gathered]).toEqual([undefined, 4, 5]);
    expect(three.adventurer.lastNight).toMatchObject({ xp: one.xp + 4, acts: 2 });
    expect(three.adventurer.lastNight!.kept).toEqual([...one.adventurer.lastNight!.kept, 'crowbar']);
  });

  it('two short walks pay what one long walk does', () => {
    const long = end(open(hero(), { actsDone: 2, encounters: 9, xpEarned: 11, gathered: 11 }));
    const first = end(open(hero(), { actsDone: 1, encounters: 5, xpEarned: 7, gathered: 6 }));
    const up = pickUp(first.paused!, first.adventurer, 0, 0);
    const both = end({ a: up.adventurer, t: { ...up.tale, actsDone: 2, encounters: 9, xpEarned: 4, gathered: 5 } });
    expect(both.adventurer.xp).toBe(long.adventurer.xp);
    expect(first.gathered + both.gathered).toBe(long.gathered);
    expect([first.gained, both.gained].filter(Boolean)).toHaveLength([long.gained].length);
    // The act reward comes with the first act, if the first walk had none.
    const none = end(open(hero(), { encounters: 3 }));
    const later = pickUp(none.paused!, none.adventurer, 0, 0);
    expect(end({ a: later.adventurer, t: { ...later.tale, actsDone: 1, encounters: 6 } }).gained).toBeDefined();
  });

  it('a Shadow that won costs its Horror once, and says so before', () => {
    const s = open(hero(), { agendas: 1, encounters: 5 });
    expect(endCost(s.t, s.a)).toBe('horror');
    const one = end(s);
    expect(one.adventurer.horror).toBe(1);
    const up = pickUp(one.paused!, one.adventurer, 0, 0);
    expect(up.tale.horrorThisTale).toBe(1);
    expect(endCost(up.tale, up.adventurer)).toBeNull();
    expect(end({ a: up.adventurer, t: up.tale }).adventurer.horror).toBe(1);
  });

  it('a clean tale is washed once', () => {
    const one = end(open(hero({ horror: 1 }), { actsDone: 3, encounters: 12 }));
    expect(one.adventurer.horror).toBe(0);
    const up = pickUp(one.paused!, { ...one.adventurer, horror: 1 }, 0, 0);
    expect(end({ a: up.adventurer, t: up.tale }).adventurer.horror).toBe(1);
  });

  it('a card left on the table is still there; a read outcome is not', () => {
    const card = { cardId: 'terminal', phase: 'choose' as const, diff: 1, events: [] };
    expect(end(open(hero(), { current: card })).paused!.current).toEqual(card);
    expect(end(open(hero(), { current: { ...card, phase: 'result' } })).paused!.current).toBeNull();
  });

  it('not on another day, for another walker, in test mode, or for a story told', () => {
    const e = end(open(hero(), mid));
    expect(goesOn(e.paused, e.adventurer, '2026-12-27')).toBe(false);
    expect(goesOn(e.paused, { ...e.adventurer, cls: 'medium' }, DAY)).toBe(false);
    expect(goesOn(e.paused, e.adventurer, DAY, true)).toBe(false);
    expect(goesOn(e.paused, { ...e.adventurer, ended: true }, DAY)).toBe(false);
    expect(goesOn(null, e.adventurer, DAY)).toBe(false);
  });

  it('chapter 7 goes on until its last monster is met; after that it is told', () => {
    const e = end(open(hero({ tales: 6 }), { encounters: 3 }));
    const up = pickUp(e.paused!, e.adventurer, 0, 0);
    expect(goesOn(e.paused, e.adventurer, DAY)).toBe(true);
    expect([up.adventurer.tales, up.adventurer.retold, chapterOf(up.adventurer).n]).toEqual([6, 0, 7]);
    expect(end(open(hero({ tales: 6 }), { seen: ['boss-deep'] })).paused).toBeNull();
    expect(end(open(hero({ tales: 6 }), { seen: ['boss-deep'], bossBeaten: 'The Lord of the Deep' })).paused).toBeNull();
  });
});
