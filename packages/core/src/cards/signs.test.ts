import { describe, expect, it } from 'vitest';
import { createAdventurer } from './adventurer.js';
import { BOSSES } from './bosses.js';
import { omenOf } from './content/omens.js';
import { SIGNS, SIGN_BY, SIGN_CARDS, lessonDice, lessons, noteSign, signFor, signOf, signsSeen } from './signs.js';
import { beginTale, choose, drawEncounter, optionDice, taleCard } from './tale.js';
import type { Adventurer, TaleState } from './types.js';

const fixed = (x: number) => () => x;
const hero = (over: Partial<Adventurer> = {}): Adventurer => ({ ...createAdventurer('Agnes', 'watchman', '2026-12-01'), tales: 1, ...over });
const tale = (chapter: number, over: Partial<TaleState> = {}): TaleState => ({
  ...beginTale({ cls: 'watchman', seed: 's', day: '2026-12-01', zone: 'northern', fast: true, now: 0, distanceM: 0, chapter, cycle: 1, nemesis: 'boss-deep' }), ...over,
});

describe('the last monster shows itself a little at a time (BRDC-STORY-009)', () => {
  it('each last monster has six signs of its own, each with three ways, a title and a lesson of its own', () => {
    expect(Object.keys(SIGNS).sort()).toEqual(BOSSES.map((b) => b.id).sort());
    expect(SIGN_CARDS).toHaveLength(18);
    for (const key of ['title', 'text'] as const) expect(new Set(SIGN_CARDS.map((c) => c[key])).size).toBe(18);
    for (const c of SIGN_CARDS) {
      expect(c.options.map((o) => o.attr)[0]).toBe('composure');
      expect(c.options).toHaveLength(3);
      expect(taleCard(c.id)).toBe(c);
      expect(omenOf(c.id)).toBe(signOf(c.id)!.sign.lesson);
    }
  });
  it('comes once a chapter, after the first act or as the fifth card, in chapters 1–6 only', () => {
    expect(signFor(tale(1), hero())).toBeUndefined();
    expect(signFor(tale(1, { actsDone: 1 }), hero())!.id).toBe('sign-deep-1');
    expect(signFor(tale(4, { encounters: SIGN_BY - 1 }), hero())!.id).toBe('sign-deep-4');
    expect(signFor(tale(7, { actsDone: 3 }), hero())).toBeUndefined();
    const s = drawEncounter(tale(2, { actsDone: 1 }), hero(), 'here', 0, 0, 0, fixed(0.5));
    expect(s.tale.current!.cardId).toBe('sign-deep-2');
    expect(signsSeen(s.adventurer)).toEqual([2]);
    expect(signFor(s.tale, s.adventurer)).toBeUndefined();
  });
  it('a won sign is a lesson, and two lessons are a die against it on the last day', () => {
    const at = tale(1, { current: { cardId: 'sign-deep-1', phase: 'choose', diff: 1, events: [] } });
    const won = choose(at, hero(), 0, {}, fixed(0.9));
    expect(lessons(won.adventurer)).toEqual([1]);
    expect(won.tale.current!.events).toContain('You learned one of its ways: 1 held.');
    expect(lessons(choose(at, hero(), 0, {}, fixed(0)).adventurer)).toEqual([]);
    const learned = [1, 2, 3, 4].reduce((a, n) => noteSign(a, `sign-deep-${n}`, 1, 'held'), hero());
    expect(lessonDice(learned)).toBe(2);
    const boss = taleCard('boss-deep')!;
    expect(optionDice(tale(7), learned, boss, 0)).toBe(optionDice(tale(7), hero(), boss, 0) + 2);
    expect(optionDice(tale(7), learned, taleCard('stamp')!, 0)).toBe(optionDice(tale(7), hero(), taleCard('stamp')!, 0));
  });
  it('a new round of the campaign has a new monster, and starts with nothing learned', () => {
    const a = noteSign(noteSign(hero(), 'sign-deep-1', 1, 'held'), 'sign-deep-2', 1, 'held');
    expect(lessonDice(a, 1)).toBe(1);
    expect(lessonDice(a, 2)).toBe(0);
    expect(signFor(tale(1, { cycle: 2, actsDone: 1 }), a)!.id).toBe('sign-deep-1');
  });
});
