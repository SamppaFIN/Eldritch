import { describe, expect, it } from 'vitest';
import { dayLabel, dayStops, momentsOf, recall } from './timeline.js';
import type { JournalEntry } from './journal.js';

// Friday 11 December 2026, 18:00 local.
const NOW = new Date(2026, 11, 11, 18, 0).getTime();
const at = (d: number, h: number) => new Date(2026, 11, d, h, 0).getTime();
const journal: JournalEntry[] = [
  { key: 'a:1', cardId: 'ticket-stub', at: null, time: at(8, 19), result: 'pass' },
  { key: 'a:2', cardId: 'stamp', at: null, time: at(8, 19), result: 'standing' },
  { key: 'b:1', cardId: 'lending-library', at: null, time: at(10, 20), result: 'fail', chapter: 3 },
  { key: 'c:1', cardId: 'snow-something', at: null, time: at(11, 17), result: 'pass' },
];

describe('the memory: time is depth (Infinite 2026-12-11)', () => {
  it('lays the newest card nearest, and marks where each day begins', () => {
    const m = momentsOf(journal);
    expect(m.map((x) => x.entry.key)).toEqual(['c:1', 'b:1', 'a:2', 'a:1']);
    expect(m[0]!.result).toBe('Found');
    expect(dayStops(m, NOW)).toEqual([{ index: 0, label: 'Today' }, { index: 1, label: 'Yesterday' }, { index: 2, label: dayLabel(m[2]!.day, NOW) }]);
  });

  it('finds the moment a question means', () => {
    const m = momentsOf(journal);
    expect(m[recall(m, 'the stamp', NOW)]!.entry.key).toBe('a:2');
    expect(m[recall(m, 'what did I fail yesterday?', NOW)]!.entry.key).toBe('b:1');
    expect(m[recall(m, 'tiistaina', NOW)]!.entry.key).toMatch(/^a:/);
    expect(m[recall(m, 'monster', NOW)]!.entry.key).toBe('a:2');
    expect(m[recall(m, 'chapter 3 book', NOW)]!.entry.key).toBe('b:1');
    expect(recall(m, 'zebra', NOW)).toBe(-1);
    expect(recall(m, '?', NOW)).toBe(-1);
  });
});
