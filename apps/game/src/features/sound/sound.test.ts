import { describe, expect, it } from 'vitest';
import { beginTale, choose, createAdventurer, omenOf, taleCard, thenOf } from '@es3/core';
import type { TaleState } from '@es3/core';
import { HZ } from './audio.js';
import { lore, passage } from './narrator.js';
import { DEFAULT_SETTINGS, loadSettings } from '../hud/settings.js';

const t0 = beginTale({ cls: 'dockworker', seed: 's', day: '2026-12-11', zone: 'northern', fast: true, now: 0, distanceM: 0 });
const at = (over: Partial<TaleState>): TaleState => ({ ...t0, ...over });

describe('sound (BRDC-SOUND-001)', () => {
  it('builds on 432, 528 and 963 Hz', () => {
    expect(HZ).toEqual({ ground: 432, mend: 528, sky: 963 });
  });

  it('music and the voice start off: Read aloud asks before every card is read (Infinite 2026-12-11)', () => {
    expect(DEFAULT_SETTINGS.music).toBe(false);
    expect(DEFAULT_SETTINGS.narrator).toBe(false);
    expect(loadSettings().narrator).toBe(false);
  });

  it('reads an opened card as lore: what it was, how it went, the rising dark, the true thing', () => {
    const card = taleCard('ticket-stub')!;
    const text = lore(card, 'Passed', 'It went well.');
    expect(text.startsWith(`${card.title}. ${card.text} Passed. It went well. The rising dark. ${omenOf(card.id)}`)).toBe(true);
    expect(text).toContain(`A true thing. ${card.truth}`);
  });

  it('reads what the card shows: its words and ways, the second beat, then the outcome and the rising dark', () => {
    const card = taleCard('ticket-stub')!;
    const t = at({ current: { cardId: card.id, phase: 'choose', diff: 1, events: [] } });
    const a = passage(t);
    expect(a).toContain(card.title);
    expect(a).toContain(card.options[0]!.label);
    const then = choose(t, { ...createAdventurer('A', 'dockworker', '2026-12-11'), tales: 1 }, 0, {}, () => 0.9);
    expect(passage(then.tale)).toContain(thenOf(card, true).text);
    const done = at({ current: { cardId: card.id, phase: 'result', diff: 1, events: [], pass: true, message: 'It went well.' } });
    expect(passage(done)).toBe(`It went well. The rising dark. ${omenOf(card.id)}`);
    expect(passage(at({ current: null }))).toBe('');
  });
});
