import { describe, expect, it } from 'vitest';
import { FEATURES, MODULES, hasFeature, moduleById, moduleFromQuery, playedModule } from './module.js';

describe('the platform (BRDC-PLAT-001)', () => {
  it('has the four seasons, each with a unique id and number', () => {
    expect(MODULES.map((m) => m.id)).toEqual(['s1', 's2', 's3', 's4']);
    expect(new Set(MODULES.map((m) => m.n)).size).toBe(MODULES.length);
  });

  it('builds the realm season on season: each civ season keeps everything the last had', () => {
    const civ = MODULES.filter((m) => m.ruleset === 'civ');
    for (let i = 1; i < civ.length; i++) {
      for (const f of civ[i - 1]!.features) expect(hasFeature(civ[i]!, f)).toBe(true);
      expect(civ[i]!.features.length).toBeGreaterThan(civ[i - 1]!.features.length);
    }
  });

  it('keeps the card season clear of the realm', () => {
    const s4 = moduleById('s4')!;
    expect(s4.ruleset).toBe('cards');
    expect(hasFeature(s4, 'claim')).toBe(false);
    expect(hasFeature(s4, 'tale')).toBe(true);
  });

  it('names only known features', () => {
    for (const m of MODULES) for (const f of m.features) expect(FEATURES).toContain(f);
  });

  it('reads ?season= by number or id', () => {
    expect(moduleFromQuery('?season=2')?.id).toBe('s2');
    expect(moduleFromQuery('?season=s3')?.id).toBe('s3');
    expect(moduleFromQuery('?season=9')).toBeUndefined();
    expect(moduleFromQuery('')).toBeUndefined();
  });

  it('plays the pick, or else the live season’s newest module', () => {
    expect(playedModule('s1', 'cards').id).toBe('s1');
    expect(playedModule(null, 'cards').id).toBe('s4');
    expect(playedModule(null, 'civ').id).toBe('s3');
    expect(playedModule('nope', 'civ').id).toBe('s3');
  });
});
