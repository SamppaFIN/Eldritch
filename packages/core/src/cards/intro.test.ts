import { describe, expect, it } from 'vitest';
import { createAdventurer } from './adventurer.js';
import { BOSSES } from './bosses.js';
import { STORY_PREMISE, walkIntro } from './intro.js';
import { NEMESIS_LORE, WAKES_UNKNOWN, nemesisOf, noteNemesis } from './nemesis.js';
import type { Adventurer } from './types.js';

const hero = (over: Partial<Adventurer> = {}): Adventurer => ({ ...createAdventurer('Agnes', 'medium', '2026-12-01'), ...over });

describe('the walk opens with the story and the monster (BRDC-STORY-006)', () => {
  it('every monster has its own way of waking', () => {
    for (const b of BOSSES) expect(NEMESIS_LORE[b.id]?.wakes.length).toBeGreaterThan(40);
  });
  it('the first walk: the premise, nothing told yet, a rumour, and six days to go', () => {
    const i = walkIntro(hero());
    expect(i.premise).toBe(STORY_PREMISE);
    expect(i.told).toEqual([]);
    expect(i.n).toBe(1);
    expect(i.monster.name).toBe('Something waits');
    expect(i.monster.line).toBe(NEMESIS_LORE[i.monster.id]!.whisper);
    expect(i.monster.wakes).toBe(WAKES_UNKNOWN);
    expect(i.monster.walksLeft).toBe(6);
    expect(i.monster.when).toBe('It wakes in 6 walking days');
  });
  it('chapter 2 names it; chapter 4 says how it wakes', () => {
    const a = hero({ tales: 1 });
    const id = nemesisOf(a).id;
    expect(walkIntro(a).told).toEqual(['The Queue Moves']);
    expect(walkIntro(a).monster.name).not.toBe('Something waits');
    expect(walkIntro(a).monster.line).toBe(NEMESIS_LORE[id]!.epithet);
    expect(walkIntro(a).monster.wakes).toBe(WAKES_UNKNOWN);
    expect(walkIntro(hero({ tales: 3 })).monster.wakes).toBe(NEMESIS_LORE[id]!.wakes);
  });
  it('meeting it early also tells how it wakes', () => {
    const a = hero({ tales: 1 });
    const met = noteNemesis(a, nemesisOf(a).id, false);
    expect(walkIntro(met).monster.wakes).toBe(NEMESIS_LORE[nemesisOf(a).id]!.wakes);
  });
  it('chapter 7: six chapters told, and it wakes tonight', () => {
    const i = walkIntro(hero({ tales: 6 }));
    expect(i.told).toHaveLength(6);
    expect(i.monster.walksLeft).toBe(0);
    expect(i.monster.prowls).toBeNull();
    expect(walkIntro(hero()).monster.prowls).toMatch(/^Until then it only shows itself\. Tonight: a sound\./);
    expect(i.monster.when).toBe('It wakes tonight');
    expect(walkIntro(hero({ tales: 5 })).monster.when).toBe('It wakes on your next walking day');
  });
});
