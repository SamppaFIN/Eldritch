import { describe, expect, it } from 'vitest';
import { createAdventurer, maxMind } from './adventurer.js';
import { handLimit, holds } from './hand.js';
import { KEEP_CARDS } from './content/keep.js';
import { STRIDE_M } from './pace.js';
import { SHOP_PRICES, SOUP_MIND, backOpen, buy, openBack, shelf, shopBlock, type Counter } from './shop.js';
import type { Adventurer } from './types.js';

const hero = (over: Partial<Adventurer> = {}): Adventurer => ({ ...createAdventurer('A', 'librarian', '2026-12-01'), steps: 20_000, ...over });
const DAY = '2026-12-26';

describe('the step shop (BRDC-STEPCOIN-002)', () => {
  it('four goods with a name, an effect and a price; the same all day, others tomorrow', () => {
    for (const counter of ['street', 'back'] as Counter[]) {
      const s = shelf(hero(), DAY, counter);
      expect(s).toHaveLength(4);
      expect(new Set(s.map((g) => g.id)).size).toBe(4);
      for (const g of s) expect(g.title.length * g.what.length * g.price).toBeGreaterThan(0);
      expect(shelf(hero(), DAY, counter)).toEqual(s);
      const week = [...Array(7)].map((_, i) => shelf(hero(), `2026-12-1${i}`, counter)[0]!.id);
      expect(new Set(week).size).toBeGreaterThan(2);
    }
  });
  it('a cheap thing is about a kilometre, a dear one about three; the back shelf is a fifth off', () => {
    const km = Object.values(SHOP_PRICES).map((p) => (p * STRIDE_M) / 1000);
    expect(Math.min(...km)).toBeCloseTo(1, 1);
    expect(Math.max(...km)).toBeCloseTo(2.9, 1);
    expect(shelf(hero(), DAY, 'back')[0]!.price).toBe(3120);
  });
  it('takes the steps and gives the thing: with you, or home when the hand is full', () => {
    const [item] = shelf(hero(), DAY, 'street');
    const got = buy(hero(), DAY, 'street', item!.id)!;
    expect(got.adventurer.steps).toBe(20_000 - item!.price);
    expect(got.adventurer.items).toContain(item!.id);
    // Still on show, once; the other three did not move.
    expect(shelf(got.adventurer, DAY, 'street')).toEqual(shelf(hero(), DAY, 'street'));
    expect(shopBlock(got.adventurer, DAY, item!)).toBe('Bought today');
    expect(buy(got.adventurer, DAY, 'street', item!.id)).toBeNull();
    const full = hero({ skills: Array(handLimit(hero()) - 1).fill('haggling') });
    const home = buy(full, DAY, 'street', item!.id)!;
    expect(home.home).toBe(true);
    expect(home.adventurer.home).toEqual([item!.id]);
  });
  it('says how many steps are missing, and how far that is', () => {
    const [item, , skill] = shelf(hero(), DAY, 'street');
    expect(shopBlock(hero({ steps: 900 }), DAY, skill!)).toBe('400 steps short · about 300 m');
    expect(shopBlock(hero({ steps: 0 }), DAY, item!)).toBe('3,900 steps short · about 2.9 km');
    expect(buy(hero({ steps: 900 }), DAY, 'street', skill!.id)).toBeNull();
  });
  it('soup mends, a candle returns a horror, and neither is sold for nothing', () => {
    const tired = hero({ mind: 1, horror: 1 });
    expect(buy(tired, DAY, 'street', 'soup')!.adventurer.mind).toBe(Math.min(maxMind(tired), 1 + SOUP_MIND));
    expect(buy(hero(), DAY, 'street', 'soup')).toBeNull();
    expect(buy(openBack(tired, DAY), DAY, 'back', 'candle')!.adventurer.horror).toBe(0);
    expect(buy(openBack(hero(), DAY), DAY, 'back', 'candle')).toBeNull();
  });
  it('the back shelf sells only to whom it was opened, today', () => {
    const id = shelf(hero(), DAY, 'back')[0]!.id;
    expect(buy(hero(), DAY, 'back', id)).toBeNull();
    const a = openBack(hero(), DAY);
    expect(backOpen(a, DAY)).toBe(true);
    expect(backOpen(a, '2026-12-27')).toBe(false);
    expect(buy(a, DAY, 'back', id)).not.toBeNull();
  });
  it('never offers what is held, or a calling’s own card', () => {
    const rich = hero({ home: KEEP_CARDS.filter((k) => k.kind === 'spell').slice(0, 12).map((k) => k.id) });
    for (let d = 10; d < 30; d += 1) for (const c of ['street', 'back'] as Counter[]) for (const g of shelf(rich, `2026-12-${d}`, c)) if (g.kind === 'item' || g.kind === 'spell') expect(holds(rich, g.id)).toBe(false);
  });
});
