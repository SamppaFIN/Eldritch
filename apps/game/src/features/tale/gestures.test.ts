import { describe, expect, it } from 'vitest';
import { WALK_KINDS, readStroke, type Pt } from './gestures.js';

const line = (x0: number, y0: number, x1: number, y1: number, ms = 300, n = 12): Pt[] =>
  Array.from({ length: n }, (_, i) => ({ x: x0 + ((x1 - x0) * i) / (n - 1), y: y0 + ((y1 - y0) * i) / (n - 1), t: (ms * i) / (n - 1) }));
const circle = (r = 60, n = 40): Pt[] => Array.from({ length: n + 1 }, (_, i) => ({ x: 200 + r * Math.cos((i / n) * 2 * Math.PI), y: 300 + r * Math.sin((i / n) * 2 * Math.PI), t: i * 20 }));

describe('Ele — strokes on a card (BRDC-UI2030-002)', () => {
  it('reads a sideways swipe, either way', () => {
    expect(readStroke(line(300, 400, 120, 410))).toBe('left');
    expect(readStroke(line(60, 400, 260, 380))).toBe('right');
  });
  it('ignores a scroll, a tap, a slow drag and a short flick', () => {
    expect(readStroke(line(200, 600, 210, 200))).toBeNull();
    expect(readStroke(line(200, 400, 202, 401))).toBeNull();
    expect(readStroke(line(60, 400, 260, 400, 2500))).toBeNull();
    expect(readStroke(line(60, 400, 260, 400, 1400))).toBe('right'); // a slow, gloved swipe still counts
    expect(readStroke(line(100, 400, 150, 400))).toBeNull();
    expect(readStroke([])).toBeNull();
  });
  it('reads a circle, and not a half one', () => {
    expect(readStroke(circle())).toBe('circle');
    expect(readStroke(circle().slice(0, 21))).toBeNull();
  });
  it('sets a walk up for its kind', () => {
    expect(WALK_KINDS.dog).toMatchObject({ calm: true, pocket: true, narrator: true });
    expect(WALK_KINDS.evening.pocket).toBe(false);
  });
});

describe('a card settles before it listens (BRDC-UI2030-003)', () => {
  it('a stroke in the first half second is not read', async () => {
    const { settled, SETTLE_MS } = await import('./gestures.js');
    expect(settled(1000 + SETTLE_MS - 1, 1000)).toBe(false);
    expect(settled(1000 + SETTLE_MS, 1000)).toBe(true);
  });
});
