import { describe, expect, it } from 'vitest';
import { createAdventurer } from './adventurer.js';
import { ENCOUNTERS } from './content/encounters.js';
import { beginTale, dismiss, drawEncounter } from './tale.js';

/** The deck's cards drawn over some days, a calm walker and one road; `remembers`: the days before are told to the deck. */
function walk(days: number, cards: number, remembers: boolean): string[][] {
  const met: string[] = [];
  return Array.from({ length: days }, (_, d) => {
    const a = { ...createAdventurer('', 'surveyor', '2026-12-01'), tales: d + 1 };
    let t = beginTale({ cls: 'surveyor', seed: 's4', day: `2026-12-0${d + 1}`, zone: 'northern', fast: true, now: d, distanceM: 0 });
    return Array.from({ length: cards }, (_, i) => {
      const s = drawEncounter(t, a, `${d}:${i}`, i, i, 0, () => 0.5, remembers ? { met: [...met] } : {});
      const id = s.tale.current!.cardId;
      t = { ...dismiss(s.tale), shadow: 0, light: true, actsDone: 1 };
      met.push(id);
      return id;
    });
  });
}
const again = (days: string[][]): number => {
  const all = days.flat();
  return all.length - new Set(all).size;
};

describe('the deck remembers the days before (BRDC-CARD-008)', () => {
  it('seven days of one story bring no card twice while its kind has new ones', () => {
    expect(again(walk(7, 8, false))).toBeGreaterThan(3);
    expect(again(walk(7, 8, true))).toBe(0);
  });

  it('when a whole kind is met, the cards met longest ago come first', () => {
    const met = ENCOUNTERS.map((c) => c.id);
    const latest = new Set(ENCOUNTERS.filter((c) => c.kind === 'scene' && (c.zone === 'northern' || c.zone === 'any')).map((c) => c.id).slice(-20));
    for (let i = 0; i < 60; i += 1) {
      const t = beginTale({ cls: 'surveyor', seed: `s${i}`, day: '2026-12-09', zone: 'northern', fast: true, now: 0, distanceM: 0 });
      const id = drawEncounter(t, createAdventurer('', 'surveyor', '2026-12-01'), 'k', 0, 0, 0, () => 0.5, { met }).tale.current!.cardId;
      expect(latest.has(id), id).toBe(false);
    }
  });
});
