import { describe, expect, it } from 'vitest';
import { beginTale } from '@es3/core';
import { lightOf, needsYou, sunElevation } from './ambient.js';

const tale = beginTale({ cls: 'dockworker', seed: 's', day: '2026-12-11', zone: 'northern', fast: true, now: 0, distanceM: 0 });
const TAMPERE = { lat: 61.4978, lng: 23.761 };

describe('Tila OS phase A (BRDC-UI2030-001)', () => {
  it('follows the sun in Tampere: midday is day, midnight is night, a December 15.00 is dusk', () => {
    const at = (h: number, m = 0) => Date.UTC(2026, 11, 11, h - 2, m); // Helsinki is UTC+2
    expect(lightOf(sunElevation(Date.UTC(2026, 5, 21, 10), TAMPERE.lat, TAMPERE.lng))).toBe('day');
    expect(lightOf(sunElevation(at(0), TAMPERE.lat, TAMPERE.lng))).toBe('night');
    expect(lightOf(sunElevation(at(15, 15), TAMPERE.lat, TAMPERE.lng))).toBe('dusk');
    expect(lightOf(sunElevation(at(19), TAMPERE.lat, TAMPERE.lng))).toBe('night');
  });

  it('says only the one thing that needs you now', () => {
    expect(needsYou(null, 0)).toBeNull();
    expect(needsYou(tale, 0)).toBeNull();
    expect(needsYou(tale, 3)).toBe('3 cards wait for you');
    expect(needsYou(tale, 1)).toBe('1 card waits for you');
    expect(needsYou({ ...tale, bossBeaten: 'The Envoy' }, 0)).toMatch(/won/);
    expect(needsYou({ ...tale, bossBeaten: 'The Envoy' }, 2)).toMatch(/2 cards/);
  });
});
