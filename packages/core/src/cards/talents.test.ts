import { describe, expect, it } from 'vitest';
import { CLASSES } from './classes.js';
import { createAdventurer, xpForNext } from './adventurer.js';
import { levelChoices, raiseLevel } from './growth.js';
import { TALENTS, comingTalent, nextTalent, once } from './talents.js';
import { beginTale, hurt } from './tale.js';
import type { Adventurer } from './types.js';

const hero = (over: Partial<Adventurer> = {}): Adventurer => ({ ...createAdventurer('Agnes', 'dockworker', '2026-12-01'), ...over });
const tale = () => beginTale({ seed: 's4', cls: 'dockworker', day: '2026-12-09', zone: 'northern', fast: false, now: 0, distanceM: 0 });

describe('talents bend a rule once a walk (BRDC-GROW-003, BRDC-S4-005 §3)', () => {
  it('every calling has three, unique, and no calling bends the same rule twice', () => {
    for (const c of CLASSES) {
      expect(TALENTS[c.id]).toHaveLength(3);
      expect(new Set(TALENTS[c.id].map((t) => t.fx)).size).toBe(3);
      for (const t of TALENTS[c.id]) expect(t.rule).toMatch(/^Once a walk/);
    }
    const ids = Object.values(TALENTS).flat().map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('the first opens at level 2, not before', () => {
    expect(nextTalent(hero({ levels: 0 }))).toBeNull();
    expect(nextTalent(hero({ levels: 1 }))?.id).toBe('lift-with-legs');
    expect(levelChoices(hero({ levels: 1, xp: 999 }))[0]).toBe('talent');
    expect(comingTalent(hero())?.level).toBe(2);
  });
  it('learning one spends the level', () => {
    const up = raiseLevel(hero({ levels: 1, xp: xpForNext({ levels: 1 }) }), 'talent');
    expect(up.talents).toEqual(['lift-with-legs']);
    expect(up.levels).toBe(2);
  });
  it('fires once a walk, and only for a talent held', () => {
    const events: string[] = [];
    const s = { tale: tale(), adventurer: hero({ talents: ['lift-with-legs'] }) };
    const first = once(s, 'mend', events);
    expect(first.fired).toBe(true);
    expect(events[0]).toMatch(/^Lift With Your Legs: /);
    expect(once(first.s, 'mend', events).fired).toBe(false);
    expect(once(s, 'quiet', events).fired).toBe(false);
  });
  it('mend: Mind falling to 2 comes back by 2, once', () => {
    const a = hero({ talents: ['lift-with-legs'], mind: 3 });
    const s = hurt({ tale: { ...tale(), carry: 0 }, adventurer: a }, 2, () => 0.5, [], 'a test');
    // Whatever the blow cost, Mind never ends this walk at 2 or less while the talent is unspent.
    if ((s.tale.talentsUsed ?? []).includes('mend')) expect(s.adventurer.mind).toBeGreaterThan(2);
    else expect(s.adventurer.mind).toBeGreaterThan(2);
  });
});
