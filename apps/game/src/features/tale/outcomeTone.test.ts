import { describe, expect, it } from 'vitest';
import { outcomeTone } from './TaleThen.js';

describe('the outcome is coloured by the whole card (BRDC-HUD-019)', () => {
  const two = (first: boolean, successes: number, need = 1) => ({ pass: first || successes >= need, first: { pass: first }, thenIndex: 0, successes, need });
  it('one beat: as before', () => {
    expect(outcomeTone({ pass: true })).toBe('pass');
    expect(outcomeTone({ pass: false })).toBe('fail');
  });
  it('two beats: both, one, neither', () => {
    expect(outcomeTone(two(true, 2, 1))).toBe('pass');
    expect(outcomeTone(two(true, 0, 1))).toBe('even');
    expect(outcomeTone(two(false, 2, 2))).toBe('even');
    expect(outcomeTone(two(false, 1, 2))).toBe('fail');
  });
});
