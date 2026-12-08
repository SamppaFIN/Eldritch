import { describe, expect, it } from 'vitest';
import { cellAt } from './cells.js';
import { walkedCells } from './walked.js';

describe('walkedCells (issue #13)', () => {
  it('opens the cell underfoot and its ring, wherever the walk starts', () => {
    const p = { lat: 60.17, lng: 24.94 };
    const open = walkedCells([p]);
    expect(open).toContain(cellAt(p));
    expect(open).toHaveLength(7);
  });

  it('grows along the walk and counts each cell once', () => {
    const line = Array.from({ length: 20 }, (_, i) => ({ lat: 61.47 + i * 0.0002, lng: 23.72 }));
    const open = walkedCells(line);
    expect(new Set(open).size).toBe(open.length);
    expect(open.length).toBeGreaterThan(7);
  });

  it('nothing walked, nothing open', () => {
    expect(walkedCells([])).toEqual([]);
  });
});
