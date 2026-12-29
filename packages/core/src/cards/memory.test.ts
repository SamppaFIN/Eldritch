import { describe, expect, it } from 'vitest';
import { ENCOUNTERS, beginTale, createAdventurer, drawEncounter, taleCard } from './index.js';
import { noteMet, unmetFirst } from './memory.js';
import type { Adventurer } from './types.js';

const DECK = new Set(ENCOUNTERS.map((c) => c.id));

/** One walker's story, card by card, day by day: the ids of the deck's own cards. */
function story(seed: number, days: number, cards: number, forget = false): string[] {
  let a: Adventurer = createAdventurer('T', 'librarian', '2026-12-01');
  const out: string[] = [];
  let x = seed;
  const rng = () => (x = (x * 48271) % 2147483647) / 2147483647;
  for (let d = 1; d <= days; d += 1) {
    let t = beginTale({ cls: a.cls, seed: `m${seed}`, day: `2026-12-0${d}`, zone: 'northern', fast: true, now: d, distanceM: 0, chapter: Math.min(d, 6), told: a.tales });
    for (let n = 0; n < cards; n += 1) {
      if (forget) a = { ...a, met: [] };
      const s = drawEncounter(t, { ...a, mind: 9 }, `${seed}:${d}:${n}`, n * 165_000, n * 140, 0, rng);
      const id = s.tale.current!.cardId;
      if (DECK.has(id)) out.push(id);
      ({ adventurer: a } = s);
      t = { ...s.tale, current: null, actsDone: Math.min(2, Math.floor(n / 3)) };
    }
    a = { ...a, tales: a.tales + 1, horror: 0, insanity: 0 };
  }
  return out;
}
const again = (ids: string[]): number => 1 - new Set(ids).size / ids.length;

describe('the deck remembers the story (BRDC-CARD-008)', () => {
  it('deals a card not yet met before one that was', () => {
    const three = ENCOUNTERS.filter((c) => c.kind === 'scene').slice(0, 3);
    expect(unmetFirst(three, [three[0]!.id, three[2]!.id])).toEqual([three[1]]);
    expect(unmetFirst(three)).toEqual(three);
  });

  it('with every card met, brings back the ones met longest ago', () => {
    const four = ENCOUNTERS.filter((c) => c.kind === 'scene').slice(0, 4);
    const met = [four[2]!.id, four[0]!.id, four[3]!.id, four[1]!.id];
    expect(unmetFirst(four, met).map((c) => c.id)).toEqual([four[2]!.id, four[0]!.id]);
  });

  it('keeps one line a card, the newest last', () => {
    let a = createAdventurer('T', 'librarian', '2026-12-01');
    for (const id of ['x', 'y', 'x']) a = noteMet(a, id);
    expect(a.met).toEqual(['y', 'x']);
  });

  it('a week of eight cards a day: hardly a scene twice, and far less again than with a deck that forgets', () => {
    let kept = 0, lost = 0, scenes = 0, twice = 0;
    for (let seed = 1; seed <= 20; seed += 1) {
      const ids = story(seed, 7, 8);
      kept += again(ids);
      lost += again(story(seed, 7, 8, true));
      const s = ids.filter((id) => taleCard(id)?.kind === 'scene');
      scenes += s.length;
      twice += s.length - new Set(s).size;
    }
    expect(twice / scenes).toBeLessThan(0.02);
    expect(kept).toBeLessThan(lost / 3);
  });

  it('a card set by the place, the chapter or a laugh is not the deck’s', () => {
    const a = createAdventurer('T', 'librarian', '2026-12-01');
    const t = beginTale({ cls: a.cls, seed: 'p', day: '2026-12-01', zone: 'northern', fast: true, now: 0, distanceM: 0 });
    const rng = () => 0.5;
    expect(drawEncounter(t, a, 'k', 0, 0, 0, rng, { place: 'curio' }).adventurer.met).toBeUndefined();
    const deck = drawEncounter(t, a, 'k', 0, 0, 0, rng);
    expect(deck.adventurer.met).toEqual([deck.tale.current!.cardId]);
  });
});
