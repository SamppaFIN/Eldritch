import { describe, expect, it } from 'vitest';
import { acceptRoll, beginTale, choose, createAdventurer, dismiss, drawEncounter, follow, maxMind } from '@es3/core';
import type { Adventurer, ClassId, TaleState } from '@es3/core';
import { changesOf } from './changes.js';

const labels = (events: string[]) => changesOf(events).map((c) => c.label);

/** The same tale every run: a small seeded generator. */
function dice(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

describe('what a card changed, added up (BRDC-UI2030-006)', () => {
  it('sums the same loss said twice, and keeps the signs', () => {
    expect(labels(['You miss.', '−1 Mind (its blow)', 'You miss.', '−1 Mind (its blow)', 'Shadow +1.'])).toEqual(['−2 Mind', 'Shadow +1']);
    expect(labels(['+1 clue', '+2 clues (the bold way opens the act)', 'Mind +1 (the act).'])).toEqual(['+3 clues', '+1 Mind']);
    expect(labels(['Mythos played: −1,500 steps, Shadow +1.'])).toEqual(['Shadow +1', '−1,500 steps']);
    expect(labels(['You hold. Its blow glances off; your next attack has +1 die.', '2 hits.'])).toEqual([]);
  });

  it('says what stays with you', () => {
    expect(labels(['The Shadow turns a page. Something follows you.'])).toEqual(['The Shadow turns', 'Followed']);
    expect(labels(['Your mind breaks: a horror card goes face down.', 'Three horrors turn over. One stays: madness (never the stairs).'])).toEqual(['Horror +1', 'Madness: never the stairs']);
    expect(labels(['A wound: −1 die to Composure for this walk.'])).toEqual(['Wound: −1 die, Composure']);
    expect(labels(['On its way down it eats your Old Coin. It leaves only the smell.'])).toEqual(['Lost: Old Coin']);
    expect(changesOf(['You outwalked the Follower.'])).toEqual([{ key: 'Follower gone', label: 'Follower gone', tone: 'good' }]);
  });

  it('leaves a finished act to its own line, whatever its story says', () => {
    expect(labels(['Act 1 complete: Something follows you, and it is +2 clues ahead.'])).toEqual([]);
  });

  it('agrees with the state over whole tales: clues, Mind, the Follower, Horror', () => {
    const at = (events: readonly string[], key: string): number => Number((changesOf(events).find((c) => c.key === key)?.label ?? '0').replace('−', '-').match(/-?\d+/)?.[0]);
    let cards = 0, hurtCards = 0;
    for (let seed = 1; seed <= 60; seed += 1) {
      const rng = dice(seed * 7919);
      const cls = (['librarian', 'dockworker', 'smuggler', 'soldier'] as ClassId[])[seed % 4]!;
      let a: Adventurer = createAdventurer('T', cls, '2026-12-01');
      let t: TaleState = beginTale({ cls, seed: `s${seed}`, day: '2026-12-01', zone: 'northern', fast: true, now: 0, distanceM: 0 });
      for (let n = 0; n < 8; n += 1) {
        const before = { t, a };
        ({ tale: t, adventurer: a } = drawEncounter(t, a, `k${seed}:${n}`, n * 120_000, n * 130, 0, rng));
        for (let r = 0; r < 8 && t.current && t.current.phase !== 'result'; r += 1) {
          const way = rng() < 0.5 ? 0 : 1;
          ({ tale: t, adventurer: a } = t.current.phase === 'choose' ? choose(t, a, way, {}, rng) : t.current.phase === 'rolled' ? acceptRoll(t, a, rng) : follow(t, a, way, rng));
        }
        const p = t.current;
        if (!p || p.phase !== 'result') break;
        cards += 1;
        const e = p.events;
        expect(at(e, 'clues'), e.join(' | ')).toBe((t.gathered ?? 0) - (before.t.gathered ?? 0));
        // Mind says it whole unless it broke, was already full, or came as the card's reward.
        // A find can take back the horror card the Follower dealt a moment before (BRDC-LORE-012).
        const turned = a.madness.length !== before.a.madness.length;
        const broke = a.horror > before.a.horror || turned || e.some((x) => x.startsWith('Your mind breaks'));
        if (a.horror < before.a.horror && !turned) expect(labels([...e]), e.join(' | ')).toContain('Horror eased');
        if (!broke && !t.offer && p.gained !== 'mind' && a.mind < maxMind(a) && before.a.mind < maxMind(a)) {
          if (a.mind < before.a.mind) hurtCards += 1;
          expect(at(e, 'mind'), e.join(' | ')).toBe(a.mind - before.a.mind);
        }
        if (broke) expect(labels([...e])).toContain('Horror +1');
        if (t.follower && !before.t.follower) expect(labels([...e])).toContain('Followed');
        t = dismiss(t);
      }
    }
    expect(cards).toBeGreaterThan(200);
    expect(hurtCards).toBeGreaterThan(20);
  });
});
