import { describe, expect, it } from 'vitest';
import { CLASSES } from './classes.js';
import { createAdventurer, maxMind, xpForNext } from './adventurer.js';
import { levelChoices, raiseLevel } from './growth.js';
import { TALENTS, comingTalent, nextTalent, talentClues, talentDice } from './talents.js';
import type { Adventurer } from './types.js';

const hero = (over: Partial<Adventurer> = {}): Adventurer => ({ ...createAdventurer('Agnes', 'dockworker', '2026-12-01'), ...over });

describe('talents (BRDC-GROW-003)', () => {
  it('every calling has three, with unique ids', () => {
    for (const c of CLASSES) expect(TALENTS[c.id]).toHaveLength(3);
    const ids = Object.values(TALENTS).flat().map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('the first opens at level 2, not before', () => {
    expect(nextTalent(hero({ levels: 0 }))).toBeNull();
    expect(nextTalent(hero({ levels: 1 }))?.id).toBe('lift-with-legs');
    expect(levelChoices(hero({ levels: 1, xp: 999 }))[0]).toBe('talent');
    expect(comingTalent(hero())?.level).toBe(2);
  });
  it('learning one spends the level and does what it says', () => {
    const a = hero({ levels: 1, xp: xpForNext({ levels: 1 }) });
    const up = raiseLevel(a, 'talent');
    expect(up.talents).toEqual(['lift-with-legs']);
    expect(maxMind(up)).toBe(maxMind(a) + 1);
    const later = hero({ talents: ['lift-with-legs', 'union-break', 'heavy-cargo'] });
    expect(talentDice(later, 'scene', 'composure')).toBe(1);
    expect(talentDice(later, 'scene', 'courage')).toBe(0);
    expect(talentClues(later, 'monster')).toBe(1);
    expect(nextTalent({ ...later, levels: 9 })).toBeNull();
  });
});
