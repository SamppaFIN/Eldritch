import { describe, expect, it } from 'vitest';
import { ENCOUNTERS, FINDS, MONSTERS, XP_FIRST, XP_STEP, createAdventurer, xpInAll } from '@es3/core';
import type { Adventurer } from '@es3/core';
import { countCards, dayLines, daysFrom } from './days.js';
import type { JournalEntry, JournalResult } from './journal.js';
import { QUIET_SKY, create, drawNow, endWalk, freshStory, type Story } from './taleFlow.js';

/** BRDC-STATS-002, Infinite 2026-12-27: *"Montako oot käynyt, päässyt läpi, mitä oot saanut?"* */
const A = { lat: 61.4729, lng: 23.7258 };
const T0 = new Date(2026, 11, 26, 17).getTime();
const DAY_MS = 86_400_000;
const e = (tale: string, n: number, cardId: string, result?: JournalResult, over: Partial<JournalEntry> = {}): JournalEntry =>
  ({ key: `${tale}:${n}`, cardId, at: null, time: 0, ...(result ? { result } : {}), ...over });
const SCENES = ENCOUNTERS.filter((c) => c.kind === 'scene').map((c) => c.id);
const SCENE = SCENES[0]!;
const hero = (over: Partial<Adventurer> = {}): Adventurer => ({ ...createAdventurer('', 'watchman', '2026-12-20'), ...over });
const story = (): Story => drawNow({ adventurer: hero(), saved: { tale: null, walkedM: 0, prevDistanceM: 0, clockMs: 0, prevAt: T0 }, ending: null, idleFrom: 0, chronicles: [], heirloom: null }, A, T0, QUIET_SKY);
const walked = (s: Story, entries: (id: string) => JournalEntry[], acts: number, cards: number): Story =>
  ({ ...s, saved: { ...s.saved, journal: [...(s.saved.journal ?? []), ...entries(s.saved.tale!.id)], tale: { ...s.saved.tale!, actsDone: acts, encounters: cards, xpEarned: 6 } } });

describe('the days behind you (BRDC-STATS-002)', () => {
  it('counts what asked for dice apart from what was only met', () => {
    const n = countCards([
      e('t', 1, SCENE, 'pass'), e('t', 2, SCENES[1]!, 'fail'), e('t', 3, MONSTERS[0]!.id, 'beaten'), e('t', 4, MONSTERS[1]!.id, 'escaped'),
      e('t', 5, FINDS[0]!.id, 'pass'), e('t', 6, 'place-shop', 'pass'), e('t', 7, SCENES[2]!),
    ]);
    expect(n).toEqual({ cards: 7, tests: 4, passed: 2, monsters: 2, beaten: 1, places: 1 });
  });

  it('a walk ended writes its day; gone on with, it writes the same day again', () => {
    const one = endWalk(walked(story(), (id) => [e(id, 1, SCENE, 'pass'), e(id, 2, SCENE, 'fail')], 1, 2), T0, () => 0.5);
    expect(one.saved.days).toHaveLength(1);
    expect(one.saved.days![0]).toMatchObject({ cards: 2, tests: 2, passed: 1, acts: 1, xp: 7, chapter: 1 });
    const on = drawNow(one, A, T0 + 60_000, QUIET_SKY);
    const two = endWalk({ ...on, saved: { ...on.saved, journal: [...on.saved.journal!, e(on.saved.tale!.id, 3, SCENE, 'pass')], tale: { ...on.saved.tale!, encounters: 3, xpEarned: 1 } } }, T0, () => 0.5);
    expect(two.saved.days).toHaveLength(1);
    expect(two.saved.days![0]).toMatchObject({ cards: 3, passed: 2, xp: 8 });
    const next = drawNow(two, A, T0 + DAY_MS, QUIET_SKY);
    expect(endWalk(walked(next, (id) => [e(id, 1, SCENE, 'pass')], 0, 1), T0 + DAY_MS, () => 0.5).saved.days).toHaveLength(2);
  });

  it('says the last day beside the whole story, and leaves out what never came up', () => {
    const row = { id: '2026-12-25:0', cards: 4, tests: 3, passed: 2, monsters: 0, beaten: 0, places: 0, acts: 1, xp: 9, kept: ['ice-pick'] };
    const lines = dayLines([row, { ...row, id: '2026-12-26:0', cards: 1, tests: 0, passed: 0, xp: 2, acts: 0, kept: [] }], hero({ acts: 1, xp: 11 }));
    expect(lines.map((l) => [l.label, l.day, l.all])).toEqual([
      ['Cards met', '1', '5'], ['Tests passed', '–', '2/3'], ['Acts finished', '0', '1'], ['Cards kept', '0', '1'], ['Experience', '+2', '11'],
    ]);
    expect(dayLines([], hero())).toEqual([]);
  });

  it('experience in all counts what the levels cost', () => {
    expect(xpInAll({ xp: 5, levels: 0 })).toBe(5);
    expect(xpInAll({ xp: 5, levels: 2 })).toBe(5 + 2 * XP_FIRST + XP_STEP);
  });

  it('a save from before the rows gets them from its journal', () => {
    const j = [
      e('2026-12-19:0', 1, SCENE, 'pass', { chapter: 1 }), // another walker's
      e('2026-12-24:0', 1, SCENE, 'pass', { chapter: 1, gained: 'crowbar' }), e('2026-12-24:0', 2, SCENE, 'fail', { chapter: 1, gained: 'mind' }),
      e('2026-12-24:9:1', 1, SCENE, 'pass', { chapter: 1 }),
      e('2026-12-25:0:2', 1, SCENE, 'pass', { chapter: 2 }), e('2026-12-26:0:3', 1, SCENE, 'pass', { chapter: 3 }),
    ];
    const a = hero({ lastNight: { day: '2026-12-25', xp: 5, acts: 1, kept: ['ice-pick'], won: true } });
    const rows = daysFrom(j, a, '2026-12-26:0:3');
    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({ id: '2026-12-24:9:1', cards: 3, passed: 2, kept: ['crowbar'] });
    expect(rows[0]!.acts).toBeUndefined();
    expect(rows[1]).toMatchObject({ cards: 1, acts: 1, xp: 5, kept: ['ice-pick'] });
    expect(daysFrom(j, null, undefined)).toEqual([]);
  });

  it('a new walker and a new season start with no days', () => {
    const one = endWalk(walked(story(), (id) => [e(id, 1, SCENE, 'pass')], 0, 1), T0, () => 0.5);
    expect(create(one, '', 'watchman', T0, A, QUIET_SKY).saved.days).toEqual([]);
    expect(freshStory(one).saved.days).toEqual([]);
  });
});
