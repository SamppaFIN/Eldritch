import { KEEP_CARDS } from './content/keep.js';
import { describe, expect, it } from 'vitest';
import { createAdventurer } from './adventurer.js';
import { handLimit, handSize, kindOf } from './hand.js';
import { alternatives, grant, takeOffer } from './offer.js';
import { beginTale, dismiss } from './tale.js';
import type { Adventurer } from './types.js';

const hero = (over: Partial<Adventurer> = {}): Adventurer => ({
  ...createAdventurer('Agnes', 'dockworker', '2026-12-01'), attrs: { courage: 2, attention: 2, composure: 2 }, mind: 5, items: [], skills: [], spells: [], ...over,
});
const tale = () => beginTale({ seed: 's4', cls: 'dockworker', day: '2026-12-09', now: 0, distanceM: 0, zone: 'northern', fast: false });

describe('the reward is one of three (BRDC-GROW-001)', () => {
  it('offers two others of other kinds beside the dealt card', () => {
    const others = alternatives(hero(), 'ice-pick');
    expect(others).toHaveLength(2);
    expect(others.every((id) => kindOf(id) !== kindOf('ice-pick'))).toBe(true);
  });

  it('deals a card into the pack and keeps the choice on the tale', () => {
    const g = grant(tale(), hero(), () => 0.5);
    expect(g.tale.offer?.gained).toBe(g.gained);
    expect(g.tale.offer?.others).toHaveLength(2);
  });

  it('swaps the dealt card for another, and back', () => {
    const a0 = hero();
    const g = grant(tale(), a0, () => 0.5);
    const pick = g.tale.offer!.others[0]!;
    const s = takeOffer(g.tale, g.adventurer, pick);
    expect(s.tale.offer?.gained).toBe(pick);
    expect(s.tale.offer?.others).toContain(g.gained);
    const back = takeOffer(s.tale, s.adventurer, g.gained);
    expect(back.adventurer.items).toEqual(g.adventurer.items);
    expect(back.adventurer.skills).toEqual(g.adventurer.skills);
    expect(back.adventurer.spells).toEqual(g.adventurer.spells);
  });

  it('with no room left with you the choice goes home, and swapping leaves nothing behind (BRDC-HAND-002)', () => {
    const full = hero({ items: KEEP_CARDS.filter((k) => k.kind === 'item').slice(0, handLimit(hero())).map((k) => k.id) });
    const g = grant(tale(), full, () => 0.99);
    expect(g.gained).toBe('mind');
    const item = g.tale.offer!.others.find((id) => kindOf(id) === 'item')!;
    const s = takeOffer(g.tale, g.adventurer, item);
    expect(s.adventurer.items).toEqual(full.items);
    expect(s.adventurer.home).toEqual([item]);
    expect(s.tale.offer?.home).toBe(true);
    const other = s.tale.offer!.others.find((id) => id !== 'mind')!;
    const again = takeOffer(s.tale, s.adventurer, other);
    expect(again.adventurer.home).toEqual([other]);
    expect(handSize(again.adventurer)).toBe(handLimit(full));
    expect(s.adventurer.mind).toBe(full.mind);
  });

  it('ignores ids that were not offered, and the next card closes the choice', () => {
    const g = grant(tale(), hero(), () => 0.5);
    expect(takeOffer(g.tale, g.adventurer, 'nope').adventurer).toBe(g.adventurer);
    expect(dismiss(g.tale).offer).toBeUndefined();
  });
});
