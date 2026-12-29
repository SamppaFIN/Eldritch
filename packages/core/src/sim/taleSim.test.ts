import { describe, expect, it } from 'vitest';
import { simulate } from './taleSim.js';

/**
 * The balance, held (BRDC-BALANCE-001). Few walkers, so the bounds are wider than the targets;
 * `pnpm sim:tale` gives the steady numbers. If one of these fails after a rule change, run it
 * and tune the constants in `adventurer.ts` and `tale.ts`, not these bounds.
 *
 * 400 careful walkers, not 150: any new card deals every evening anew, and 150 swing by 7 points
 * either way (BRDC-STORY-015: 2 000 walkers said 28.6 % ± 2, the 150 here 24.7 %).
 */
describe('how hard Season 4 is, over whole campaigns', () => {
  const CAREFUL = 400;
  const careful = simulate({ who: 'careful', cards: 8, walkers: CAREFUL, days: 10 });
  const random = simulate({ who: 'random', cards: 8, walkers: 60, days: 10 });
  const share = (n: number, of: number) => n / of;

  it('a careful player wins well over half of the evenings they do not lose, and still loses some', () => {
    expect(share(careful.won, careful.evenings)).toBeGreaterThan(0.48);
    expect(share(careful.won, careful.evenings)).toBeLessThan(0.75);
    expect(share(careful.lost, careful.evenings)).toBeGreaterThan(0.08);
  });
  it('about half of the walkers do not see chapter 7 told, and nobody dies on the first evening', () => {
    expect(share(careful.deadBySeven, CAREFUL)).toBeGreaterThan(0.25);
    expect(share(careful.deadBySeven, CAREFUL)).toBeLessThan(0.65);
    expect(careful.deadFirst + random.deadFirst).toBe(0);
  });
  it('skill decides: rolling for it wins far less and dies far more', () => {
    expect(share(random.won, random.evenings)).toBeLessThan(share(careful.won, careful.evenings) - 0.25);
    expect(share(random.deadBySeven, 60)).toBeGreaterThan(share(careful.deadBySeven, CAREFUL) + 0.2);
  });
  it('the ways are a choice: always the sure one, or always the bold one, does worse (BRDC-STORY-011)', () => {
    const won = (who: 'sure' | 'bold') => { const m = simulate({ who, cards: 8, walkers: 60, days: 8 }); return share(m.won, m.evenings); };
    expect(won('sure')).toBeLessThan(share(careful.won, careful.evenings));
    expect(won('bold')).toBeLessThan(share(careful.won, careful.evenings));
    expect(share(careful.dominated, careful.choices)).toBeLessThan(0.4);
  });
  it('the last monster never comes before chapter 7 (BRDC-STORY-009)', () => {
    expect(careful.bossEarly + random.bossEarly).toBe(0);
    expect(careful.finales).toBeGreaterThan(20);
  });
  it('a story of seven days hardly ever tells the same card twice (BRDC-CARD-008)', () => {
    expect(share(careful.again, careful.dealt)).toBeLessThan(0.03);
  });
  it('no storm card is hopeless (BRDC-WINTER-002)', () => {
    const storm = simulate({ who: 'careful', cards: 8, walkers: 60, days: 8, storm: true });
    expect(storm.hopeless).toBe(0);
    expect(share(storm.won, storm.evenings)).toBeLessThan(share(careful.won, careful.evenings));
  });
});
