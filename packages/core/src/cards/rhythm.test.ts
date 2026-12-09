import { describe, expect, it } from 'vitest';
import { createAdventurer } from './adventurer.js';
import { RELICS, giveRelic, hasRelic } from './relics.js';
import { STREAK_WEEK, streakDots, walkDay } from './rhythm.js';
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
