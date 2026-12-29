import { describe, expect, it } from 'vitest';
import { ENCOUNTERS, beginTale, createAdventurer, drawEncounter, threadLine } from './index.js';
import { LINKS } from './content/threads.js';
import { THREAD_SHARE, answers, threaded } from './thread.js';
import type { Adventurer } from './types.js';

const card = (id: string) => ENCOUNTERS.find((c) => c.id === id)!;

/** Seven days of eight cards: each deck card with the earlier one it answers. */
function story(seed: number): { id: string; thread?: string; day: number }[] {
  let a: Adventurer = createAdventurer('T', 'librarian', '2026-12-01');
  const out: { id: string; thread?: string; day: number }[] = [];
  let x = seed;
  const rng = () => (x = (x * 48271) % 2147483647) / 2147483647;
  for (let day = 1; day <= 7; day += 1) {
    let t = beginTale({ cls: a.cls, seed: `t${seed}`, day: `2026-12-0${day}`, zone: 'northern', fast: true, now: day, distanceM: 0, chapter: Math.min(day, 6), told: a.tales });
    for (let n = 0; n < 8; n += 1) {
      const s = drawEncounter(t, { ...a, mind: 9 }, `${seed}:${day}:${n}`, n * 165_000, n * 140, 0, rng);
      const p = s.tale.current!;
      out.push({ id: p.cardId, day, ...(p.thread ? { thread: p.thread } : {}) });
      ({ adventurer: a } = s);
      t = { ...s.tale, current: null, actsDone: Math.min(2, Math.floor(n / 3)) };
    }
    a = { ...a, tales: a.tales + 1, horror: 0, insanity: 0 };
  }
  return out;
}

describe('the red thread (BRDC-STORY-015)', () => {
  it('links two deck cards, once, in a line short enough to stand above the ways', () => {
    const pairs = new Set<string>();
    for (const [a, b, line] of LINKS) {
      expect(card(a), a).toBeDefined();
      expect(card(b), b).toBeDefined();
      expect(a).not.toBe(b);
      const key = [a, b].sort().join();
      expect(pairs.has(key), key).toBe(false);
      pairs.add(key);
      expect(line.split(/\s+/).length, line).toBeLessThanOrEqual(14);
      expect(line, line).toMatch(/[.!?]$/);
    }
    expect(new Set(LINKS.map((l) => l[2])).size).toBe(LINKS.length);
  });

  it('reads the same from either side', () => {
    expect(threadLine('unskied-track', 'reindeer-tracks')).toBe('You have seen prints like these.');
    expect(threadLine('reindeer-tracks', 'unskied-track')).toBe('You have seen prints like these.');
    expect(threadLine('reindeer-tracks', 'stamp')).toBeUndefined();
  });

  it('answers a day before rather than today, and never the card just before', () => {
    expect(answers('queue-itself', ['bus-shelter', 'polar-thermos'], ['polar-thermos'])).toBe('bus-shelter');
    expect(answers('queue-itself', ['polar-thermos', 'stamp'], ['polar-thermos', 'stamp'])).toBe('polar-thermos');
    expect(answers('queue-itself', ['polar-thermos'], ['polar-thermos'])).toBeUndefined();
    expect(answers('queue-itself')).toBeUndefined();
  });

  it('looks for an answer on its turn only, and leaves the deck alone when there is none', () => {
    const pool = [card('stamp'), card('queue-itself')];
    expect(threaded(pool, ['bus-shelter'], [], 0)).toEqual([card('queue-itself')]);
    expect(threaded(pool, ['bus-shelter'], [], THREAD_SHARE)).toBe(pool);
    expect(threaded(pool, [], [], 0)).toBe(pool);
  });

  it('a card only ever answers one that was met before it, and a story has several such moments', () => {
    let said = 0;
    let older = 0;
    for (let seed = 1; seed <= 20; seed += 1) {
      const cards = story(seed);
      cards.forEach((c, i) => {
        if (!c.thread) return;
        said += 1;
        const before = cards.slice(0, i).find((x) => x.id === c.thread);
        expect(before, `${c.id} answers ${c.thread}`).toBeDefined();
        expect(cards[i - 1]!.day === c.day && cards[i - 1]!.id === c.thread).toBe(false);
        if (before!.day < c.day) older += 1;
      });
      const lines = cards.filter((c) => c.thread).map((c) => threadLine(c.id, c.thread!));
      expect(new Set(lines).size, 'no line twice in a story').toBe(lines.length);
    }
    expect(said / 20).toBeGreaterThan(12);
    expect(older / said).toBeGreaterThan(0.6);
  });
});
