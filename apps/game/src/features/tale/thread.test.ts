import { describe, expect, it } from 'vitest';
import { threadNote, whenOf } from './thread.js';
import type { JournalEntry } from './journal.js';

// A Friday evening.
const NOW = new Date('2026-12-11T19:00:00').getTime();
const DAY = 86_400_000;
const entry = (cardId: string, ago: number, more: Partial<JournalEntry> = {}): JournalEntry => ({ key: `k:${cardId}`, cardId, at: null, time: NOW - ago * DAY, ...more });

describe('what a card remembers (BRDC-STORY-015)', () => {
  it('names the day as a person would', () => {
    expect(whenOf(NOW - 3_600_000, NOW)).toBe('Earlier today');
    expect(whenOf(NOW - DAY, NOW)).toBe('Yesterday');
    expect(whenOf(NOW - 3 * DAY, NOW)).toBe('On Tuesday');
    expect(whenOf(NOW - 6 * DAY, NOW)).toBe('On Saturday');
    // A week back the weekday would be today's own.
    expect(whenOf(NOW - 7 * DAY, NOW)).toBe('On 4 December');
  });

  it('says the way that was taken and how it went, from the journal', () => {
    const note = threadNote({ cardId: 'reindeer-tracks', thread: 'unskied-track' }, [entry('unskied-track', 3, { way: 1, result: 'fail' })], NOW);
    expect(note).toEqual({ line: 'You have seen prints like these.', past: 'On Tuesday: The Track Nobody Skied.', did: 'You chose “Follow it in”, and it went badly.' });
  });

  it('has a monster’s own words for how it ended', () => {
    const did = (result: JournalEntry['result']) => threadNote({ cardId: 'fence-mitten', thread: 'pocket-glove' }, [entry('pocket-glove', 1, { way: 0, ...(result ? { result } : {}) })], NOW)?.did;
    expect(did('beaten')).toBe('You beat it.');
    expect(did('escaped')).toBe('You got away.');
    expect(did('standing')).toBe('It was still standing when you left.');
  });

  it('keeps quiet about what the journal does not know', () => {
    expect(threadNote({ cardId: 'reindeer-tracks', thread: 'unskied-track' }, [], NOW)).toEqual({ line: 'You have seen prints like these.' });
    expect(threadNote({ cardId: 'reindeer-tracks' }, [], NOW)).toBeNull();
    expect(threadNote({ cardId: 'reindeer-tracks', thread: 'stamp' }, [], NOW)).toBeNull();
  });
});
