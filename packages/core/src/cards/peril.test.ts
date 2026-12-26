import { describe, expect, it } from 'vitest';
import { HORROR_FLIP, INSANITY_END, createAdventurer, maxMind, underTheseRules } from './adventurer.js';
import { endTale } from './ending.js';
import { endCost, lastNerve, perilOf, worstMiss } from './peril.js';
import { HORROR_PER_TALE, beginTale, hurt, taleCard, taleShadowThreshold } from './tale.js';
import type { Adventurer, TaleState } from './types.js';

const hero = (over: Partial<Adventurer> = {}): Adventurer => ({ ...createAdventurer('Agnes', 'dockworker', '2026-12-01'), tales: 3, ...over });
const edge = (over: Partial<Adventurer> = {}) => hero({ horror: HORROR_FLIP - 1, insanity: INSANITY_END - 1, mind: 4, ...over });
const tale = (over: Partial<TaleState> = {}): TaleState => ({ ...beginTale({ cls: 'dockworker', seed: 's', day: '2026-12-01', zone: 'northern', fast: true, now: 0, distanceM: 0 }), ...over });
const horror = taleCard('number-called')!, scene = taleCard('ticket-stub')!, guard = taleCard('sleepless-guard')!;

describe('death is seen coming (BRDC-BALANCE-001)', () => {
  it('nothing warns a walker who can still take a Horror', () => {
    expect(perilOf(tale(), hero({ mind: 1 }), horror)).toBeNull();
    expect(lastNerve(hero())).toBe(false);
  });
  it('on the last nerve the card says so, and says when this very miss could end it', () => {
    expect(perilOf(tale(), edge(), scene)).toBe('near');
    expect(perilOf(tale(), edge({ mind: 2 }), horror)).toBe('now');
    expect(perilOf(tale(), edge({ mind: 2 }), guard)).toBe('now');
    expect(perilOf(tale(), edge({ mind: 2 }), scene)).toBe('near');
    // The Shadow about to turn costs one more.
    expect(worstMiss(tale({ shadow: taleShadowThreshold(tale()) - 1 }), scene)).toBe(2);
  });
  it('a break without a warning never ends a story: whatever kills was `near` before', () => {
    for (const a of [hero({ mind: 1 }), edge({ mind: 1 })]) {
      const s = hurt({ tale: tale(), adventurer: a }, 2, () => 0.5, [], 'a test');
      expect(s.adventurer.ended).toBe(lastNerve(a));
    }
  });
  it('a walk takes two Horrors at most, so the third break bends and does not kill', () => {
    const t = tale({ horrorThisTale: HORROR_PER_TALE });
    expect(perilOf(t, edge({ mind: 1 }), horror)).toBeNull();
    const events: string[] = [];
    const s = hurt({ tale: t, adventurer: edge({ mind: 1 }) }, 2, () => 0.5, events, 'the horror');
    expect(s.adventurer).toMatchObject({ mind: 1, ended: false });
    expect(events).toEqual(['Your mind bends but holds (the horror).']);
  });
  it('ending the walk behind the Shadow says its price, and it is the price', () => {
    expect(endCost(tale({ agendas: 1, actsDone: 1 }), edge())).toBeNull();
    expect(endCost(tale({ agendas: 2, actsDone: 1 }), hero())).toBe('horror');
    expect(endCost(tale({ agendas: 2, actsDone: 1 }), edge())).toBe('story');
    expect(endTale(tale({ agendas: 2, actsDone: 1 }), edge(), () => 0.5).storyOver).toBe(true);
    expect(endTale(tale({ agendas: 2, actsDone: 1 }), hero(), () => 0.5).adventurer.horror).toBe(1);
  });
  it('a first evening cannot kill: two Horrors are not a story’s worth', () => {
    expect(HORROR_PER_TALE).toBeLessThan(HORROR_FLIP * INSANITY_END);
  });
  it('a walker saved under gentler rules comes back alive, never past the edge', () => {
    const old = underTheseRules(hero({ mind: 9, horror: 2, insanity: 4 }));
    expect(old).toMatchObject({ mind: maxMind(old), horror: HORROR_FLIP - 1, insanity: INSANITY_END - 1, ended: false });
    const fine = hero();
    expect(underTheseRules(fine)).toBe(fine);
  });
});
