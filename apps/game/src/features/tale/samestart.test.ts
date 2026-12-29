import { describe, expect, it } from 'vitest';
import { createAdventurer } from '@es3/core';
import { taleAnchorSites } from './anchorSites.js';
import { QUIET_SKY, drawNow, endWalk, type Story } from './taleFlow.js';

const DAY = 86_400_000;
const T0 = Date.UTC(2026, 11, 1, 17);
const DOOR = taleAnchorSites().find((s) => s.id === 'statue')!.at;

/** A story of seven days that begins at the same door, beside a landmark, every day: the cards of each. */
function story(cards: number): string[][] {
  let s: Story = {
    adventurer: createAdventurer('', 'surveyor', '2026-12-01'), ending: null, idleFrom: 0, chronicles: [], heirloom: null,
    saved: { tale: null, walkedM: 0, prevDistanceM: 0, clockMs: 0, prevAt: T0 },
  };
  return Array.from({ length: 7 }, (_, d) => {
    const at = T0 + d * DAY;
    s = drawNow(s, DOOR, at, QUIET_SKY); // the day's tale opens
    const dealt = Array.from({ length: cards }, (_c, i) => {
      s = drawNow(s, DOOR, at + (i + 1) * 180_000, QUIET_SKY);
      const id = s.saved.tale!.current!.cardId;
      // Walked past, and nobody the worse for it: this is about which cards come.
      s = { ...s, adventurer: { ...s.adventurer!, mind: 5, horror: 0, ended: false }, saved: { ...s.saved, tale: { ...s.saved.tale!, current: null, shadow: 0, agendas: 0, follower: false } } };
      return id;
    });
    s = endWalk(s, at + 3_600_000, () => 0.5);
    return dealt;
  });
}

describe('every day from the same door (BRDC-PLACE-002, BRDC-CARD-008)', () => {
  it('no day begins with a card an earlier day began with, and no card of the story comes twice', () => {
    const days = story(8);
    for (const n of [0, 1, 2]) expect(new Set(days.map((d) => d[n])).size, `card ${n + 1}: ${days.map((d) => d[n]).join()}`).toBe(7);
    // A light moment is no card of the deck, and a sign belongs to its chapter.
    const all = days.flat();
    expect(all.length - new Set(all).size, all.filter((id, i) => all.indexOf(id) !== i).join()).toBe(0);
  });
});
