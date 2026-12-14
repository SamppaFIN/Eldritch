import { describe, expect, it } from 'vitest';
import { createAdventurer } from './adventurer.js';
import { chronicleOf, legendOf } from './chronicle.js';
import { RENOWN, cleanLegend, placeOf, rankLegends, renownOf } from './hall.js';
import { noteNemesis } from './nemesis.js';
import type { Adventurer } from './types.js';

const told = () => {
  let a: Adventurer = { ...createAdventurer('Agnes', 'librarian', '2026-12-01'), tales: 9, acts: 14, levels: 3 };
  a = noteNemesis(a, 'boss-envoy', true);
  return chronicleOf(a, '2026-12-14');
};

describe('the Hall of Fame (BRDC-HALL-004)', () => {
  it('a told story keeps how many last monsters it beat', () => {
    expect(told().beaten).toBe(1);
  });
  it('renown: an act 10, a tale 5, a level grown 15, a last monster 60', () => {
    const l = legendOf(told(), 'dev1');
    expect(l.renown).toBe(14 * RENOWN.act + 9 * RENOWN.tale + 2 * RENOWN.level + RENOWN.beaten);
    expect(l.id).toBe('dev1:2026-12-01:librarian');
    expect(l.season).toBe('s4');
  });
  it('what the Worker is sent is checked, and the renown worked out again', () => {
    const l = legendOf(told(), 'dev1');
    expect(cleanLegend({ ...l, renown: 999999 })!.renown).toBe(l.renown);
    expect(cleanLegend({ ...l, name: '' })).toBeNull();
    expect(cleanLegend({ ...l, cls: '<script>' })).toBeNull();
    expect(cleanLegend(null)).toBeNull();
    expect(cleanLegend({ ...l, acts: -5, tales: 'x' })!.renown).toBe(renownOf({ acts: 0, tales: 0, levels: 3, beaten: 1 }));
  });
  it('ranked by renown, the earlier story first on a tie', () => {
    const a = { ...legendOf(told(), 'a'), renown: 100, ended: '2026-12-10' };
    const b = { ...legendOf(told(), 'b'), renown: 100, ended: '2026-12-09' };
    const c = { ...legendOf(told(), 'c'), renown: 300 };
    expect(rankLegends([a, b, c]).map((l) => l.playerId)).toEqual(['c', 'b', 'a']);
    expect(placeOf([a, b, c], a.id)).toBe(3);
    expect(placeOf([a, b], 'nope')).toBe(0);
  });
});
