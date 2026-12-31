import { describe, expect, it } from 'vitest';
import { createAdventurer } from './adventurer.js';
import { RELICS, giveRelic, hasRelic } from './relics.js';
import { STREAK_WEEK, dayWord, streakDots, walkDay } from './rhythm.js';
import { CHAPTERS, chapterOf, nextIsTomorrow, nextOpen, openChapter } from './story.js';
import { endTale } from './ending.js';
import { OVERNIGHT_MIND, rest } from './adventurer.js';
import { beginTale, taleActNeed, taleShadowThreshold } from './tale.js';
import type { Adventurer } from './types.js';

const hero = (over: Partial<Adventurer> = {}): Adventurer => ({ ...createAdventurer('Agnes', 'dockworker', '2026-12-01'), ...over });
const begin = (extra: object = {}) => beginTale({ seed: 's4', cls: 'dockworker', day: '2026-12-09', zone: 'northern', fast: false, now: 0, distanceM: 0, ...extra });

describe('the day’s rhythm (BRDC-GROW-004)', () => {
  it('the first walk of a day counts, the second does not', () => {
    const one = walkDay(hero(), '2026-12-09');
    expect(one.firstToday).toBe(true);
    expect(one.adventurer.streak).toEqual({ count: 1, last: '2026-12-09' });
    expect(walkDay(one.adventurer, '2026-12-09').firstToday).toBe(false);
  });
  it('one day off is forgiven, two are not', () => {
    const a = hero({ streak: { count: 3, last: '2026-12-06' } });
    expect(walkDay(a, '2026-12-08').adventurer.streak?.count).toBe(4);
    expect(walkDay(a, '2026-12-09').adventurer.streak?.count).toBe(1);
  });
  it('the seventh day brings a relic', () => {
    const w = walkDay(hero({ streak: { count: STREAK_WEEK - 1, last: '2026-12-08' } }), '2026-12-09');
    expect(w.adventurer.relics).toEqual([RELICS[0]!.id]);
    expect(w.events[0]).toMatch(/^A relic: /);
  });
  it('the first walk starts with no free clue: a die on its first card instead (BRDC-S4-005 §4)', () => {
    expect(begin({ firstToday: true }).clues).toBe(0);
    expect(begin({ firstToday: true }).firstToday).toBe(true);
  });
  it('a later round of the campaign turns the Shadow sooner, at most two steps', () => {
    expect(taleShadowThreshold(begin({ cycle: 2 }))).toBe(taleShadowThreshold(begin()) - 1);
    expect(taleShadowThreshold(begin({ cycle: 9 }))).toBe(taleShadowThreshold(begin()) - 2);
  });
  it('draws the streak as a week of dots', () => {
    expect(streakDots(3)).toBe('●●●○○○○');
    expect(streakDots(8)).toBe('●○○○○○○');
  });
});

describe('relics change a rule (BRDC-GROW-005)', () => {
  it('the clock turns the Shadow later; the ticket shortens the first act', () => {
    expect(taleShadowThreshold(begin({ relics: ['unwound-clock'] }))).toBe(taleShadowThreshold(begin()) + 1);
    expect(taleActNeed(begin({ relics: ['second-ticket'] }))).toBe(taleActNeed(begin()) - 1);
  });
  it('gives each relic once, then no more', () => {
    let a = hero();
    const events: string[] = [];
    for (let i = 0; i < RELICS.length + 1; i++) a = giveRelic(a, events);
    expect(a.relics).toHaveLength(RELICS.length);
    expect(hasRelic(a, 'grugs-ledger')).toBe(true);
    expect(events).toHaveLength(RELICS.length);
  });
});

describe('the campaign (BRDC-STORY-001)', () => {
  it('one chapter a tale, the last night colouring the next', async () => {
    const { chapterOf, CHAPTERS } = await import('./story.js');
    expect(chapterOf(hero()).n).toBe(1);
    expect(chapterOf(hero()).since).toBe('');
    const won = chapterOf(hero({ tales: 2, lastNight: { day: 'x', xp: 2, acts: 1, kept: [], won: true } }));
    expect(won.chapter.title).toBe('The Second Ticket');
    expect(won.since).toBe(CHAPTERS[2]!.held);
    const again = chapterOf(hero({ tales: 8, lastNight: { day: 'x', xp: 2, acts: 0, kept: [], won: false } }));
    expect(again.cycle).toBe(2);
    expect(again.since).toBe(CHAPTERS[1]!.lost);
  });
});

describe('one walking day, one chapter (BRDC-LORE-010)', () => {
  /** Open a tale on `day` and tell it to the end; the chapter it told. */
  const evening = (a0: Adventurer, day: string, free = false, seen: string[] = []) => {
    const { adventurer: a, again } = openChapter(a0, day, free);
    const n = chapterOf(a).n;
    const t = { ...begin({ day, chapter: n, again }), actsDone: 1, seen };
    return { n, again, a: endTale(t, a, () => 0.5).adventurer };
  };

  it('a second and a third walk on the same day stay in the day’s chapter', () => {
    const one = evening(hero(), '2026-12-09');
    const two = evening(one.a, '2026-12-09');
    const three = evening(two.a, '2026-12-09');
    expect([one.n, two.n, three.n]).toEqual([1, 1, 1]);
    expect([one.again, two.again, three.again]).toEqual([false, true, true]);
    expect(nextIsTomorrow(three.a, '2026-12-09')).toBe(true);
    // Told yesterday, the next one is open: no waiting for another tomorrow (BRDC-FAST-008).
    expect([nextIsTomorrow(three.a, '2026-12-10'), nextOpen(three.a, '2026-12-10'), nextOpen(three.a, '2026-12-09'), nextOpen(three.a, '2026-12-09', true)]).toEqual([false, true, false, true]);
    expect(evening(three.a, '2026-12-10').n).toBe(2);
  });
  it('two tales begun without a step between them are two tales (BRDC-SIM-004)', () => {
    expect(begin({ told: 1 }).id).not.toBe(begin({ told: 2 }).id);
    expect(begin({ told: 2 }).id.slice(0, 10)).toBe('2026-12-09');
  });
  it('days off do not skip a chapter', () => {
    const one = evening(hero(), '2026-12-09');
    expect(evening(one.a, '2026-12-20').n).toBe(2);
  });
  it('test mode opens a chapter for every tale', () => {
    const one = evening(hero(), '2026-12-09', true);
    expect(evening(one.a, '2026-12-09', true).n).toBe(2);
  });
  it('an old save opens in the chapter it was in', () => {
    const { chapterOn: _none, ...old } = hero({ tales: 4 });
    expect(evening(old as Adventurer, '2026-12-09').n).toBe(5);
  });
  it('a told finale lets the next round begin the same day; an untold one waits in chapter 7', () => {
    const last = hero({ tales: 6 });
    const told = evening(last, '2026-12-09', false, ['boss-deep']);
    expect(told.n).toBe(7);
    expect(chapterOf(openChapter(told.a, '2026-12-09').adventurer)).toMatchObject({ n: 1, cycle: 2 });
    const unmet = evening(last, '2026-12-09');
    expect(nextIsTomorrow(unmet.a, '2026-12-09')).toBe(false);
    expect(evening(unmet.a, '2026-12-09').n).toBe(7);
    expect(CHAPTERS).toHaveLength(7);
  });
  it('the next prelude says the epilogue’s own verdict', () => {
    const e = endTale({ ...begin({ day: '2026-12-09' }), actsDone: 2, agendas: 1 }, hero(), () => 0.5);
    expect(e.adventurer.lastNight?.line).toBe(e.verdict);
  });
  it('a past day is said in words', () => {
    expect(dayWord('2026-12-26', '2026-12-26')).toBe('Earlier today');
    expect(dayWord('2026-12-25', '2026-12-26')).toBe('Yesterday');
    expect(dayWord('2026-12-21', '2026-12-26')).toBe('On Monday');
    expect(dayWord('2026-12-14', '2026-12-26')).toBe('12 days ago');
  });
  it('the night says what it gave back', () => {
    expect(rest(hero({ mind: 1 }), '2026-12-02').rested).toEqual({ day: '2026-12-02', mind: OVERNIGHT_MIND });
    expect(rest(hero(), '2026-12-02').rested?.mind).toBe(0);
  });
});
