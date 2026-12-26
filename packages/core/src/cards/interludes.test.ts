import { describe, expect, it } from 'vitest';
import { createAdventurer, maxMind } from './adventurer.js';
import { INTERLUDES } from './content/interludes.js';
import { INTERLUDE_CARDS, LIGHT_FROM, giveSmall } from './interludes.js';
import { prng } from '../sim/walk.js';
import { acceptRoll, beginTale, choose, dismiss, drawEncounter, follow, taleCard } from './tale.js';
import type { Adventurer, Small, TaleState } from './types.js';

/** BRDC-EVENT-003: a light moment, no dice, at most one a walk, and some of it comes back. */
const words = (s: string): number => s.split(/\s+/).filter(Boolean).length;
const hero = (over: Partial<Adventurer> = {}): Adventurer => ({ ...createAdventurer('', 'watchman', 'd'), mind: 3, tales: 3, steps: 1000, ...over });
const walk = (seed = 's'): TaleState => beginTale({ cls: 'watchman', seed, day: 'd', zone: 'northern', fast: true, now: 0, distanceM: 0, chapter: 2 });
const table = (id: string, more: Partial<TaleState> = {}): TaleState => ({ ...walk(), encounters: 4, current: { cardId: id, phase: 'choose', diff: 1, events: [] }, ...more });
const never = (): number => { throw new Error('no dice here'); };

describe('interludes (BRDC-EVENT-003)', () => {
  it('fourteen, short, with two answers that leave different things', () => {
    expect(INTERLUDES.length).toBeGreaterThanOrEqual(12);
    expect(new Set(INTERLUDES.map((i) => i.id)).size).toBe(INTERLUDES.length);
    for (const i of INTERLUDES) {
      expect(words(i.text), i.id).toBeLessThanOrEqual(45);
      const [a, b] = i.answers;
      expect(JSON.stringify([a.gives, a.later?.gives]), i.id).not.toBe(JSON.stringify([b.gives, b.later?.gives]));
      for (const x of i.answers) {
        expect(words(x.said), i.id).toBeLessThanOrEqual(45);
        // Nothing for nothing: an answer gives now, or later.
        expect(Object.keys(x.gives).length + (x.later ? 1 : 0), `${i.id}: ${x.label}`).toBeGreaterThan(0);
      }
    }
    expect(INTERLUDES.filter((i) => i.answers.some((x) => x.later)).length).toBeGreaterThanOrEqual(6);
  });

  it('an answer rolls nothing and does what it says', () => {
    const s = choose(table('car-park-angler'), hero(), 0, {}, never);
    expect(s.tale.current!.phase).toBe('result');
    expect(s.tale.current!.faces).toBeUndefined();
    expect(s.tale.current!.message).toContain('That is why I come here');
    expect(s.adventurer.mind).toBe(4);
    expect(s.adventurer.owed).toEqual([{ id: 'car-park-angler', way: 0, on: 3 }]);
    const c = choose(table('car-park-angler'), hero(), 1, {}, never);
    expect([c.tale.clues, c.adventurer.owed]).toEqual([1, undefined]);
  });

  it('nothing small can hurt: steps stop at none, the Shadow at zero', () => {
    const events: string[] = [];
    const s = giveSmall({ tale: { ...walk(), shadow: 1, follower: true }, adventurer: hero({ steps: 50 }) }, { steps: -200, shadow: -2, shake: true } satisfies Small, never, events);
    expect([s.adventurer.steps, s.tale.shadow, s.tale.follower]).toEqual([0, 0, false]);
    expect(events).toEqual(['−50 steps.', 'Shadow −1.', 'You walk alone again: the Follower is gone.']);
  });

  it('an answer comes back once, with the second card of a later walk', () => {
    const owed = [{ id: 'loyalty-card', way: 0, on: 2 }];
    const second = { ...walk(), encounters: 1, seen: ['terminal'] };
    const s = drawEncounter(second, hero({ owed, mind: 1 }), 'k', 0, 200, 0, prng(4));
    expect(s.tale.current!.back).toContain('FOR WAITING');
    expect(s.adventurer.mind).toBe(Math.min(maxMind(hero()), 4));
    expect(s.adventurer.owed).toEqual([]);
    // Not on the walk it was given.
    const same = drawEncounter(second, hero({ owed: [{ id: 'loyalty-card', way: 0, on: 3 }] }), 'k', 0, 200, 0, prng(4));
    expect(same.tale.current!.back).toBeUndefined();
    expect(same.adventurer.owed).toHaveLength(1);
  });

  it('400 evenings: at most one each, never early, no step of the Shadow, and oftener after something hard', () => {
    let with1 = 0, afterHard = 0, hard = 0, afterEasy = 0, easy = 0;
    const met = new Set<string>();
    for (let k = 0; k < 400; k += 1) {
      const rng = prng(k * 17 + 3);
      let a = hero();
      let t = walk(`e${k}`);
      let lights = 0;
      for (let i = 0; i < 8; i += 1) {
        a = { ...a, mind: 6, horror: 0 };
        const before = t;
        const last = t.seen.length ? taleCard(t.seen[t.seen.length - 1]!)!.kind : '';
        let s = drawEncounter(t, a, `${k}:${i}`, i, i * 300, 0, rng);
        const kind = taleCard(s.tale.current!.cardId)!.kind;
        if (i >= LIGHT_FROM && !before.light) {
          if (last === 'monster' || last === 'horror' || before.streak > 0) { hard += 1; if (kind === 'interlude') afterHard += 1; } else { easy += 1; if (kind === 'interlude') afterEasy += 1; }
        }
        if (kind === 'interlude') {
          lights += 1;
          met.add(s.tale.current!.cardId);
          expect(i).toBeGreaterThanOrEqual(LIGHT_FROM);
          expect(s.tale.shadow).toBe(before.shadow);
          expect(s.adventurer.mind).toBe(a.mind);
        }
        for (let guard = 0; s.tale.current?.phase !== 'result' && guard < 12; guard += 1) {
          const p = s.tale.current!.phase;
          s = p === 'then' ? follow(s.tale, s.adventurer, 0, rng) : p === 'rolled' ? acceptRoll(s.tale, s.adventurer, rng) : choose(s.tale, s.adventurer, 0, {}, rng);
        }
        t = dismiss(s.tale);
        a = s.adventurer;
      }
      expect(lights).toBeLessThanOrEqual(1);
      with1 += lights;
    }
    expect(with1 / 400).toBeGreaterThan(0.3);
    expect(with1 / 400).toBeLessThan(0.75);
    expect(afterHard / hard).toBeGreaterThan(2 * (afterEasy / easy));
    expect(met.size).toBe(INTERLUDE_CARDS.length);
  });

  it('every one comes before any comes again', () => {
    let a = hero();
    const order: string[] = [];
    for (let k = 0; order.length < INTERLUDE_CARDS.length && k < 5000; k += 1) {
      const s = drawEncounter({ ...walk(`o${k}`), encounters: 5, seen: ['hungry-ghoul'], streak: 1 }, a, `${k}`, 0, 200, 0, prng(k));
      if (taleCard(s.tale.current!.cardId)!.kind !== 'interlude') continue;
      order.push(s.tale.current!.cardId);
      a = { ...a, laughs: s.adventurer.laughs! };
    }
    expect(new Set(order).size).toBe(INTERLUDE_CARDS.length);
  });
});
