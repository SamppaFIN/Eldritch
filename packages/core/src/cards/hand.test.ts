import { describe, expect, it } from 'vitest';
import { createAdventurer, reward, underTheseRules } from './adventurer.js';
import { CLASSES } from './classes.js';
import { heirlooms } from './chronicle.js';
import { HAND_MAX, bestHand, gain, handLimit, handSize, holds, leaveHome, nextHandLevel, takeWith } from './hand.js';
import { KEEP_CARDS } from './content/keep.js';
import { optionDice, beginTale, taleCard } from './tale.js';
import type { Adventurer } from './types.js';

const hero = (over: Partial<Adventurer> = {}): Adventurer => ({ ...createAdventurer('A', 'dockworker', '2026-12-01'), ...over });
const ids = (kind: string, n: number) => KEEP_CARDS.filter((k) => k.kind === kind && k.id !== 'crowbar').slice(0, n).map((k) => k.id);

describe('with you, or at home (BRDC-HAND-002)', () => {
  it('one limit for all three kinds, by calling and level, never past ten', () => {
    expect(new Set(CLASSES.map((c) => c.hand)).size).toBeGreaterThan(1);
    for (const c of CLASSES) {
      const a = createAdventurer('', c.id, 'd');
      expect(handSize(a), c.id).toBeLessThan(handLimit(a));
      expect(handLimit({ ...a, levels: 99 })).toBe(HAND_MAX);
    }
    expect([0, 1, 2, 3].map((levels) => handLimit(hero({ levels })) - handLimit(hero()))).toEqual([0, 1, 1, 2]);
    expect(nextHandLevel(hero())).toBe(1);
    expect(nextHandLevel(hero({ levels: 1 }))).toBe(3);
    expect(nextHandLevel(hero({ levels: 9 }))).toBeNull();
  });
  it('a new card comes with you while there is room, and goes home after that: nothing is lost', () => {
    let a = hero();
    for (const id of ids('item', 9)) a = gain(a, id).adventurer;
    expect(handSize(a)).toBe(handLimit(a));
    expect(a.items[0]).toBe('crowbar');
    expect(handSize(a) + a.home!.length).toBe(10);
    expect(ids('item', 9).every((id) => holds(a, id))).toBe(true);
    // What is at home is never found again.
    for (let i = 0; i < 40; i += 1) expect(holds(a, reward(a, () => 0.41 + i / 140).gained)).toBe(false);
  });
  it('swaps one card at a time, and only what is with you works', () => {
    const a = hero({ items: ['crowbar'], home: ['ice-pick'] });
    const t = beginTale({ cls: 'dockworker', seed: 's', day: 'd', zone: 'northern', fast: true, now: 0, distanceM: 0 });
    const fight = taleCard('sleepless-guard')!;
    const with1 = takeWith(a, 'ice-pick');
    expect(with1).toMatchObject({ items: ['crowbar', 'ice-pick'], home: [] });
    expect(optionDice(t, with1, fight, 0)).toBe(optionDice(t, a, fight, 0) + 1);
    expect(leaveHome(with1, 'ice-pick')).toMatchObject({ items: ['crowbar'], home: ['ice-pick'] });
    const full = hero({ items: ids('item', handLimit(hero())), home: ['snow-word'] });
    expect(takeWith(full, 'snow-word')).toBe(full);
    expect(takeWith(a, 'amulet')).toBe(a);
    expect(leaveHome(a, 'amulet')).toBe(a);
  });
  it('an old save keeps everything: the best with you, the rest at home', () => {
    const old = hero({ items: ['crowbar', ...ids('item', 9)], spells: ids('spell', 6), skills: ids('skill', 8), heirloom: ids('item', 9)[8]! });
    const a = underTheseRules(old);
    expect(handSize(a)).toBe(handLimit(a));
    expect(handSize(a) + a.home!.length).toBe(24);
    expect(a.items).toEqual(expect.arrayContaining(['crowbar', old.heirloom!]));
    expect(a.spells.length).toBeGreaterThan(0);
    expect(underTheseRules(a)).toBe(a);
    expect(bestHand(a)).toEqual(a);
    expect(heirlooms(a)).toHaveLength(10);
  });
});
