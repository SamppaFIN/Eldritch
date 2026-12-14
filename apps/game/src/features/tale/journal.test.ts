import { describe, expect, it } from 'vitest';
import { ENCOUNTERS, beginTale } from '@es3/core';
import { kindWord, noteReplay, noteResult, noteRetry, replayable, resultWord, retryable, type JournalEntry } from './journal.js';
import { tally } from './TaleSince.js';

const tale = beginTale({ cls: 'dockworker', seed: 's', day: '2026-12-11', zone: 'northern', fast: true, now: 0, distanceM: 0 });
const scene = ENCOUNTERS.find((c) => c.kind === 'scene')!;
const find = ENCOUNTERS.find((c) => c.kind === 'find')!;
const failed: JournalEntry = { key: `${tale.id}:3`, cardId: scene.id, at: null, time: 0, result: 'fail', way: 0, diff: 1 };

describe('the journal, whole cards (play-test v0.25.0, Infinite 2026-12-11)', () => {
  it('names a card as it is: landmark, place, find', () => {
    expect(kindWord('anchor-plevna')).toBe('Landmark');
    expect(kindWord('place-shrine')).toBe('Place');
    expect(kindWord(scene.id)).toBe('Scene');
    expect(resultWord({ cardId: find.id, result: 'pass' })).toBe('Found');
    expect(resultWord({ cardId: 'place-shrine', result: 'pass' })).toBe('Rested');
    expect(resultWord({ cardId: scene.id })).toBe('Unresolved');
  });

  it('offers a try-again only for a test failed on this walk, once', () => {
    expect(retryable(failed, tale)).toBe(true);
    expect(retryable(failed, null)).toBe(false);
    expect(retryable({ ...failed, key: 'other-walk:3' }, tale)).toBe(false);
    expect(retryable({ ...failed, result: 'pass' }, tale)).toBe(false);
    const [after] = noteRetry([failed], failed.key, true, 'It works. And more.');
    expect(after).toMatchObject({ result: 'pass', retried: 'pass', line: 'It works.' });
    expect(retryable(after!, tale)).toBe(false);
  });

  it('a card played again for steps settles its own entry, once (Infinite 2026-12-11)', () => {
    expect(replayable(failed, tale)).toBe(true);
    const marked = noteReplay([failed], failed.key);
    expect(replayable(marked[0]!, tale)).toBe(false);
    const replayed = { ...tale, encounters: 7, current: { cardId: scene.id, phase: 'result' as const, diff: 1, events: [], pass: true, message: 'Better. Much.', optionIndex: 1, replayOf: failed.key } };
    const [after] = noteResult(marked, replayed);
    expect(after).toMatchObject({ key: failed.key, result: 'pass', retried: 'replay', way: 1 });
  });

  it('keeps tonight’s finds as a tally', () => {
    expect(tally(['Lamp', 'Coin', 'Lamp'])).toBe('Lamp ×2, Coin');
  });
});

describe('a past card goes back where it was opened (BRDC-JOURNAL-001)', () => {
  it('from the map: back to the map', async () => {
    const { openPast, closePast, peekResume } = await import('./journal.js');
    openPast('k1');
    expect(closePast()).toBe(false);
    expect(peekResume()).toBeNull();
  });
  it('from the Journal: back to the Journal, the Memory stays shut', async () => {
    const { openPast, closePast, peekResume } = await import('./journal.js');
    openPast('k1', { memoryAt: null });
    expect(closePast()).toBe(true);
    expect(peekResume()).toBeNull();
  });
  it('from the Memory: back to the same moment, once', async () => {
    const { openPast, closePast, peekResume, clearResume } = await import('./journal.js');
    openPast('k1', { memoryAt: 4 });
    expect(closePast()).toBe(true);
    expect(peekResume()).toBe(4);
    clearResume();
    expect(peekResume()).toBeNull();
    expect(closePast()).toBe(false);
  });
});

describe('a two-beat card keeps both beats (BRDC-JOURNAL-004)', () => {
  it('the first roll, the second, and the second beat’s way', () => {
    const drawn: JournalEntry = { key: `${tale.id}:4`, cardId: scene.id, at: null, time: 0 };
    const settled = { ...tale, encounters: 4, current: { cardId: scene.id, phase: 'result' as const, diff: 1, events: [], pass: true, message: 'Pressed on.', optionIndex: 0, thenIndex: 1, successes: 1, need: 2, first: { pass: true, faces: [6], successes: 1, need: 1, message: 'Yes.', optionIndex: 0 } } };
    const [after] = noteResult([drawn], settled as never);
    expect(after!.then).toEqual({ first: true, second: false, way: 1 });
  });
});
