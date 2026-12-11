import { describe, expect, it } from 'vitest';
import { createAdventurer } from './adventurer.js';
import { ENCOUNTERS } from './content/encounters.js';
import { beginTale } from './begin.js';
import { RETRY_COST, retryBlock, retryPast } from './retry.js';
import type { Adventurer, TaleState } from './types.js';

const SIX = () => 0.9;
const ONE = () => 0;
const hero = (): Adventurer => ({ ...createAdventurer('Agnes', 'dockworker', '2026-12-01'), attrs: { courage: 2, attention: 2, composure: 2 }, mind: 7, items: [], tales: 1 });
const tale = (over: Partial<TaleState> = {}): TaleState => ({
  ...beginTale({ cls: 'dockworker', seed: 's', day: '2026-12-01', zone: 'northern', fast: true, now: 0, distanceM: 0 }),
  ...over,
});
const scene = ENCOUNTERS.find((c) => c.kind === 'scene' && c.options.length > 0)!;
const monster = ENCOUNTERS.find((c) => c.kind === 'monster')!;

describe('trying a past card again (Infinite 2026-12-11)', () => {
  it('costs clues and needs a free table', () => {
    const past = { cardId: scene.id, way: 0, diff: 1 };
    expect(retryBlock(null, past)).toBe('Only during a walk.');
    expect(retryBlock(tale({ clues: 1 }), past)).toBe(`Needs ${RETRY_COST} clues.`);
    expect(retryBlock(tale({ clues: 3, current: { cardId: scene.id, phase: 'choose', diff: 1, events: [] } }), past)).toMatch(/Finish the card/);
    expect(retryBlock(tale({ clues: 3 }), { ...past, cardId: monster.id })).toMatch(/cannot be tried again/);
    expect(retryBlock(tale({ clues: 3 }), past)).toBeNull();
  });

  it('a pass pays as the card pays; the card on the table stays', () => {
    const held = { cardId: monster.id, phase: 'result' as const, diff: 1, events: [], pass: true };
    const t = tale({ clues: 2, current: held });
    const r = retryPast(t, hero(), { cardId: scene.id, way: 0, diff: 1 }, SIX)!;
    expect(r.roll.pass).toBe(true);
    expect(r.step.tale.current).toBe(held);
    expect(r.step.tale.clues).toBeGreaterThanOrEqual(1); // −2, then the card's own clues back
    expect(r.events[0]).toBe(`−${RETRY_COST} clues: you go back to it.`);
    expect(r.message).toBe(scene.pass);
  });

  it('a miss costs only the clues', () => {
    const t = tale({ clues: 4, shadow: 2 });
    const a = hero();
    const r = retryPast(t, a, { cardId: scene.id, way: 0, diff: 1 }, ONE)!;
    expect(r.roll.pass).toBe(false);
    expect(r.step.tale.clues).toBe(2);
    expect(r.step.tale.shadow).toBe(2);
    expect(r.step.adventurer).toBe(a);
  });

  it('says no rather than half-doing it', () => {
    expect(retryPast(tale({ clues: 0 }), hero(), { cardId: scene.id, way: 0 }, SIX)).toBeNull();
  });
});

describe('playing a failed card again, whole, for steps (Infinite 2026-12-11)', () => {
  it('costs 750 steps, needs a free table, and puts the card back at its first choice', async () => {
    const { REPLAY_STEPS, replayBlock, replayPast } = await import('./retry.js');
    const past = { cardId: scene.id, way: 0, diff: 1, key: 'w:3' };
    expect(replayBlock(tale(), { ...hero(), steps: 10 }, past)).toBe(`Needs ${REPLAY_STEPS} steps.`);
    expect(replayBlock(tale(), { ...hero(), steps: 900 }, { ...past, cardId: 'snow-something' })).toMatch(/cannot be played again/);
    const r = replayPast(tale(), { ...hero(), steps: 900 }, past)!;
    expect(r.adventurer.steps).toBe(150);
    expect(r.tale.current).toMatchObject({ cardId: scene.id, phase: 'choose', replayOf: 'w:3' });
    expect(replayPast(tale(), { ...hero(), steps: 0 }, past)).toBeNull();
  });
});
