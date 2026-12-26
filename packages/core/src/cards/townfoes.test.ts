import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { createAdventurer } from './adventurer.js';
import { TOWN_FOES } from './content/townfoes.js';
import { OMENS } from './content/omens.js';
import { MONSTERS } from './content/encounters.js';
import { FOES } from './content/foes.js';
import { TOLL_STEPS, mightText } from './foefx.js';
import { worstMiss } from './peril.js';
import { beginTale, choose, optionDice, taleCard } from './tale.js';
import { SPECIAL_TEXT, foeOf, waysOf } from './ways.js';
import type { Adventurer, TaleState } from './types.js';

/** BRDC-MONSTER-002: ten monsters, and each changes one rule of the fight. */
const SIX = 0.95, ONE = 0;
const fixed = (...xs: number[]) => { let i = 0; return () => xs[Math.min(i++, xs.length - 1)]!; };
const hero = (over: Partial<Adventurer> = {}): Adventurer => ({ ...createAdventurer('', 'watchman', 'd'), mind: 6, mindUp: 3, items: [], tales: 1, ...over });
const at = (id: string, more: object = {}): TaleState => ({
  ...beginTale({ cls: 'watchman', seed: 's', day: 'd', zone: 'northern', fast: true, now: 0, distanceM: 0 }),
  encounters: 3, wardUsed: true, current: { cardId: id, phase: 'choose', diff: 1, events: [], ...more },
});
const fightOf = (s: { tale: TaleState }) => s.tale.current!.fight!;

describe('the town’s ten (BRDC-MONSTER-002)', () => {
  it('ten, in three sizes, each with its own rule, words, omen and picture', () => {
    expect(TOWN_FOES).toHaveLength(10);
    const rules = [...FOES, ...TOWN_FOES].map((c) => c.foe?.special).filter(Boolean);
    expect(new Set(rules).size).toBe(rules.length);
    const tier = (n: number) => TOWN_FOES.filter((c) => foeOf(c).tier === n).length;
    expect([tier(1), tier(2), tier(3)]).toEqual([4, 3, 3]);
    for (const c of TOWN_FOES) {
      expect(SPECIAL_TEXT[c.foe!.special!].length, c.id).toBeGreaterThan(20);
      expect(OMENS[c.id], c.id).toBeTruthy();
      const art = new URL(`../../../../apps/game/public/art/${c.id}.svg`, import.meta.url);
      expect(existsSync(art), c.id).toBe(true);
      expect(readFileSync(art, 'utf8'), c.id).toContain('viewBox="0 0 267 120"');
    }
    expect(new Set([...MONSTERS, ...FOES, ...TOWN_FOES].map((c) => c.title)).size).toBe(MONSTERS.length + FOES.length + 10);
  });

  it('the notice grows: a Mind more every round', () => {
    const one = choose(at('overdue-notice'), hero(), 0, {}, fixed(ONE));
    expect(one.adventurer.mind).toBe(5);
    const two = choose(one.tale, one.adventurer, 0, {}, fixed(ONE));
    expect(two.adventurer.mind).toBe(3);
    expect(mightText(foeOf(taleCard('overdue-notice')!), { round: 3 })).toBe('3');
  });
  it('the icicle breaks on a guard', () => {
    const s = choose(at('icicle-chorister'), hero(), 1, {}, fixed(SIX));
    expect(fightOf(s).wounds).toBe(1);
    expect(s.adventurer.mind).toBe(6);
  });
  it('the shy thing is attacked with Attention', () => {
    expect(waysOf(taleCard('reading-room-thing')!)[0]!.attr).toBe('attention');
    const reader = hero({ attrs: { courage: 1, attention: 4, composure: 1 } });
    expect(optionDice(at('reading-room-thing'), reader, taleCard('reading-room-thing')!, 0)).toBe(5);
  });
  it('the goose takes steps before Mind, while there are any', () => {
    const rich = choose(at('toll-goose'), hero({ steps: TOLL_STEPS + 10 }), 0, {}, fixed(ONE));
    expect([rich.adventurer.steps, rich.adventurer.mind]).toEqual([10, 6]);
    const poor = choose(rich.tale, rich.adventurer, 0, {}, fixed(ONE));
    expect([poor.adventurer.steps, poor.adventurer.mind]).toEqual([10, 5]);
  });
  it('the magnet takes the dice of everything carried', () => {
    const armed = hero({ items: ['ice-pick', 'crowbar', 'soldiers-belt'] });
    const card = taleCard('mill-magnet')!;
    expect(optionDice(at('mill-magnet'), armed, card, 0)).toBe(optionDice(at('mill-magnet'), hero(), card, 0));
    expect(optionDice(at('slush-heap'), armed, taleCard('slush-heap')!, 0)).toBe(optionDice(at('slush-heap'), hero(), taleCard('slush-heap')!, 0) + 3);
  });
  it('the conductor hears no spell, and it is not spent on him', () => {
    const s = choose(at('deaf-conductor'), hero({ spells: ['iron-word'] }), 0, { spell: true }, fixed(ONE));
    expect(s.tale.spellUsed).toBeFalsy();
    expect(s.tale.current!.faces).toHaveLength(3);
  });
  it('the slush mends a hit in a round without one', () => {
    const hit = choose(at('slush-heap'), hero(), 0, {}, fixed(SIX, SIX, ONE));
    expect(fightOf(hit).wounds).toBe(2);
    const miss = choose(hit.tale, hit.adventurer, 0, {}, fixed(ONE));
    expect(fightOf(miss).wounds).toBe(1);
  });
  it('the tram is here for one round: a clue a hit, and nothing follows', () => {
    const s = choose(at('last-tram'), hero(), 0, {}, fixed(SIX, SIX, ONE));
    expect(s.tale.current!.phase).toBe('result');
    expect(s.tale.current!.pass).toBe(false);
    expect([s.tale.clues, s.tale.follower, s.adventurer.mind]).toEqual([2, false, 4]);
  });
  it('the double strikes as hard as you do, and not at all when you miss', () => {
    const hard = choose(at('ice-double'), hero(), 0, {}, fixed(SIX, SIX, ONE));
    expect(hard.adventurer.mind).toBe(4);
    const soft = choose(at('ice-double'), hero(), 0, {}, fixed(ONE));
    expect(soft.adventurer.mind).toBe(6);
    expect(worstMiss(at('ice-double'), taleCard('ice-double')!)).toBe(3);
  });
  it('the queue never strikes; the Shadow moves', () => {
    const s = choose(at('queue-itself'), hero(), 0, {}, fixed(ONE));
    expect([s.adventurer.mind, s.tale.shadow]).toEqual([6, 1]);
  });
  it('a large one is no last monster: beating it does not win the tale', () => {
    const s = choose(at('queue-itself', { fight: { wounds: 3, toughness: 4, round: 1 } }), hero(), 0, {}, fixed(SIX));
    expect(s.tale.current!.pass).toBe(true);
    expect(s.tale.bossBeaten).toBeUndefined();
  });
});
