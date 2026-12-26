import { describe, expect, it } from 'vitest';
import {
  ATTR_POINTS, HORROR_FLIP, INSANITY_END, ITEM_CAP, SKILL_CAP, SPELL_CAP, baseDice, buildProblem, createAdventurer,
  gainHorror, healMind, levelUp, loseMind, maxMind, rest, reward, xpForNext,
  MIND_BASE, OVERNIGHT_MIND,
} from './adventurer.js';
import { CLASSES } from './classes.js';
import { ANCHOR_CARDS } from './content/anchors.js';
import { ENCOUNTERS } from './content/encounters.js';
import { EPILOGUES, KEEP_CARDS, MADNESS, PRELUDES } from './content/keep.js';
import { FIRST_AFTER_M, FIRST_AFTER_MS, PACE_M, PACE_M_CALM, PACE_MS, encounterDue, hardShare, mythosCost, stepsFor, toneZone, untilNext } from './pace.js';
import { hashString, seeded, weighted } from './rng.js';
import type { Adventurer } from './types.js';

const fixed = (...xs: number[]) => {
  let i = 0;
  return () => xs[i++ % xs.length]!;
};
/** A Dockworker with an even build and an empty bag: no class rule touches these tests by accident. */
const hero = (over: Partial<Adventurer> = {}): Adventurer => ({
  ...createAdventurer('Agnes', 'dockworker', '2026-12-01'), attrs: { courage: 2, attention: 2, composure: 2 }, mind: 7, items: [], ...over,
});

describe('rng', () => {
  it('is deterministic per seed and in [0, 1)', () => {
    const a = seeded('s4:x'), b = seeded('s4:x'), c = seeded('s4:y');
    const xs = [a(), a(), a()];
    expect([b(), b(), b()]).toEqual(xs);
    expect(c()).not.toBe(xs[0]);
    for (const x of xs) expect(x >= 0 && x < 1).toBe(true);
    expect(hashString('')).toBe(2166136261);
  });
  it('weighted picks by share, last key as a floor', () => {
    const w = { a: 1, b: 3 } as const;
    expect(weighted(w, 0)).toBe('a');
    expect(weighted(w, 0.3)).toBe('b');
    expect(weighted(w, 0.9999)).toBe('b');
    expect(weighted({ a: 0, b: 0 }, 0.5)).toBe('b');
  });
});

describe('pace', () => {
  const t = { encounters: 0, startedAt: 0, startDistanceM: 100, lastAt: 0, lastDistanceM: 100 };
  it('first card after a minute and 50 m', () => {
    expect(encounterDue(t, FIRST_AFTER_MS - 1, 100 + FIRST_AFTER_M)).toBe(false);
    expect(encounterDue(t, FIRST_AFTER_MS, 100 + FIRST_AFTER_M - 1)).toBe(false);
    expect(encounterDue(t, FIRST_AFTER_MS, 100 + FIRST_AFTER_M)).toBe(true);
  });
  it('then every 2¾ min and 130 m — standing still brings nothing', () => {
    const later = { ...t, encounters: 1, lastAt: 1000, lastDistanceM: 500 };
    expect(encounterDue(later, 1000 + PACE_MS, 500 + PACE_M)).toBe(true);
    expect(encounterDue(later, 1000 + PACE_MS * 10, 500)).toBe(false);
    expect(encounterDue(later, 1000 + PACE_MS, 500 + PACE_M_CALM)).toBe(false);
    expect(encounterDue(later, 1000 + PACE_MS, 500 + PACE_M_CALM, true)).toBe(true);
  });
  it('how far off the next card is: the slower clock sets the share', () => {
    expect(untilNext(t, 30_000, 100 + 50)).toEqual({ ms: 30_000, m: 0, share: 0.5 });
    expect(untilNext(t, FIRST_AFTER_MS * 2, 100 + 10)).toEqual({ ms: 0, m: 40, share: 0.2 });
    const later = { ...t, encounters: 1, lastAt: 1000, lastDistanceM: 500 };
    expect(untilNext(later, 1000 + PACE_MS, 500 + PACE_M).share).toBe(1);
    expect(untilNext(later, 1000, 500 + PACE_M_CALM, true)).toMatchObject({ ms: PACE_MS, m: 0, share: 0 });
    expect(untilNext(later, 0, 0).share).toBe(0);
  });
  it('steps, mythos price and the season ramp', () => {
    expect(stepsFor(750)).toBe(1000);
    expect(stepsFor(-5)).toBe(0);
    expect(mythosCost(true)).toBe(750);
    expect(mythosCost(false)).toBe(500);
    expect(hardShare(0)).toBeCloseTo(0.4);
    expect(hardShare(13)).toBeCloseTo(0.85);
    expect(hardShare(99)).toBeCloseTo(0.85);
    expect(hardShare(-3)).toBeCloseTo(0.4);
  });
  it('tone zones by latitude', () => {
    expect(toneZone(61.47)).toBe('northern'); // Härmälä
    expect(toneZone(61.2)).toBe('northern'); // Anchorage
    expect(toneZone(69.6)).toBe('arctic');
    expect(toneZone(48.8)).toBe('temperate');
    expect(toneZone(1.3)).toBe('tropical');
    expect(toneZone(-23.7)).toBe('southern'); // Alice Springs
  });
});

describe('adventurer', () => {
  it('a build shares exactly six points, each 1–4', () => {
    expect(buildProblem({ courage: 2, attention: 2, composure: 2 })).toBeNull();
    expect(buildProblem({ courage: 4, attention: 1, composure: 1 })).toBeNull();
    expect(buildProblem({ courage: 3, attention: 3, composure: 3 })).toContain(`${ATTR_POINTS}`);
    expect(buildProblem({ courage: 5, attention: 0, composure: 1 })).toContain('1–4');
  });
  it('every class is a legal build with its starting card in the right place', () => {
    for (const c of CLASSES) {
      expect(buildProblem(c.attrs), c.id).toBeNull();
      const a = createAdventurer('', c.id, 'd');
      expect(a.name).toBe(c.name);
      expect([...a.items, ...a.skills, ...a.spells]).toEqual([c.start, ...(c.alsoStart ?? [])]);
      expect(a.mind).toBe(maxMind(a));
    }
    const medium = createAdventurer('  Elias  ', 'medium', 'd');
    expect(medium.name).toBe('Elias');
    expect(medium.mind).toBe(MIND_BASE + 3);
    expect(medium.spells).toEqual(['table-rap']);
    expect(maxMind(createAdventurer('', 'dockworker', 'd'))).toBe(MIND_BASE + 1 - 1); // Night Shift
  });
  it('dice: attribute + 1, plus items for that attribute', () => {
    const a = hero({ items: ['number-1882', 'thermos', 'ice-pick'] });
    expect(baseDice(a, 'attention')).toBe(4);
    expect(baseDice(a, 'courage')).toBe(4);
    expect(baseDice(a, 'composure')).toBe(3);
  });
  it('mind breaks into horror, three horrors into madness, five into the end', () => {
    let a = hero({ mind: 2 });
    let c = loseMind(a, 1, fixed(0));
    expect(c.adventurer.mind).toBe(1);
    expect(c.broke).toBe(false);
    c = loseMind(c.adventurer, 3, fixed(0));
    expect(c.broke).toBe(true);
    expect(c.adventurer.mind).toBe(Math.ceil(maxMind(a) / 2));
    expect(c.adventurer.horror).toBe(1);
    a = { ...c.adventurer, horror: HORROR_FLIP - 1 };
    const flip = gainHorror(a, fixed(0));
    expect(flip.adventurer.horror).toBe(0);
    expect(flip.adventurer.insanity).toBe(1);
    expect(flip.madness).toBe(MADNESS[0]!.id);
    const end = gainHorror({ ...a, insanity: INSANITY_END - 1, madness: MADNESS.map((m) => m.id) }, fixed(0.99));
    expect(end.adventurer.ended).toBe(true);
    expect(loseMind({ ...a, ended: true }, 3, fixed(0)).broke).toBe(false);
    expect(loseMind(a, 0, fixed(0)).adventurer).toBe(a);
  });
  it('past the walk’s horror cap the mind holds at 1', () => {
    const c = loseMind(hero({ mind: 1 }), 2, fixed(0), false);
    expect(c.adventurer.mind).toBe(1);
    expect(c.adventurer.horror).toBe(0);
  });
  it('rest once per day; horror never heals', () => {
    const a = hero({ mind: 2, horror: 2, restDay: '2026-12-01' });
    expect(rest(a, '2026-12-01')).toBe(a);
    const b = rest(a, '2026-12-02');
    expect(b.mind).toBe(2 + OVERNIGHT_MIND);
    expect(b.horror).toBe(2);
    expect(healMind(hero(), 5).mind).toBe(maxMind(hero()));
    expect(rest(hero({ cls: 'watchman', mind: 2, restDay: 'x' }), 'y').mind).toBe(2 + OVERNIGHT_MIND - 1); // Day Sleeper
  });
  it('rewards fill skills, items, spells, then mind — never past the caps', () => {
    expect(reward(hero(), fixed(0.1, 0)).gained).toBe('counting-steps');
    expect(reward(hero(), fixed(0.5, 0)).gained).toBe('number-1882');
    expect(reward(hero(), fixed(0.8, 0)).gained).toBe('complaint-triplicate');
    expect(reward(hero({ mind: 3 }), fixed(0.95)).gained).toBe('mind');
    const full = hero({ skills: Array(SKILL_CAP).fill('counting-steps'), items: KEEP_CARDS.filter((k) => k.kind === 'item').slice(0, ITEM_CAP).map((k) => k.id), spells: KEEP_CARDS.filter((k) => k.kind === 'spell').slice(0, SPELL_CAP).map((k) => k.id) });
    expect(full.items.length).toBe(ITEM_CAP);
    expect(full.spells.length).toBe(SPELL_CAP);
    expect(reward(full, fixed(0.1)).gained).toBe('mind');
    expect(reward(hero({ items: ['number-1882'] }), fixed(0.5, 0)).gained).not.toBe('number-1882');
  });
  it('levels raise the lowest attribute, at a rising price, up to the cap', () => {
    const a = levelUp(hero({ attrs: { courage: 3, attention: 1, composure: 2 }, xp: xpForNext({ levels: 0 }) + xpForNext({ levels: 1 }) }));
    expect(a.levels).toBe(2);
    // 1 → 2, then a tie at 2 goes to the first in order (attention before composure)
    expect(a.attrs).toEqual({ courage: 3, attention: 3, composure: 2 });
    expect(a.xp).toBe(0);
    const capped = levelUp(hero({ attrs: { courage: 5, attention: 5, composure: 5 }, xp: 999 }));
    expect(capped.levels).toBe(0);
  });
});

describe('content', () => {
  const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
  it('ids are unique across every kind of card', () => {
    const ids = [...ENCOUNTERS, ...ANCHOR_CARDS, ...PRELUDES, ...KEEP_CARDS, ...MADNESS, ...EPILOGUES].map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('a card reads in under 30 seconds: ≤ 45 words', () => {
    for (const c of [...ENCOUNTERS, ...PRELUDES]) expect(words(c.text), c.id).toBeLessThanOrEqual(45);
  });
  it('every test card has options; finds have none; an item helps one attribute or one kind of card', () => {
    for (const c of ENCOUNTERS) expect(c.kind === 'find' ? c.options.length === 0 : c.options.length > 0, c.id).toBe(true);
    for (const c of KEEP_CARDS.filter((k) => k.kind === 'item')) expect(Boolean(c.attr) !== Boolean(c.vs), c.id).toBe(true);
    for (const c of KEEP_CARDS.filter((k) => k.kind === 'spell')) expect(c.vs, c.id).toBeDefined();
    expect(EPILOGUES.some((e) => e.won) && EPILOGUES.some((e) => !e.won)).toBe(true);
    for (const c of CLASSES) expect(KEEP_CARDS.some((k) => k.id === c.start), c.id).toBe(true);
  });
  it('a full first batch: many cards of every kind (Infinite 2026-12-01)', () => {
    const n = (k: string) => ENCOUNTERS.filter((c) => c.kind === k).length;
    expect([n('scene'), n('monster'), n('horror'), n('find'), n('gate')]).toEqual([31, 15, 11, 8, 6]); // + the design plan's sarcastic monsters (foes.ts)
    const keep = (k: string) => KEEP_CARDS.filter((c) => c.kind === k).length;
    expect(keep('item')).toBeGreaterThanOrEqual(16);
    expect(keep('skill')).toBe(10);
    expect(keep('spell')).toBe(17); // + the design plan's five
    expect([MADNESS.length, PRELUDES.length, EPILOGUES.length, CLASSES.length, ANCHOR_CARDS.length]).toEqual([9, 8, 4, 10, 19]);
    for (const z of ['arctic', 'northern', 'temperate', 'tropical', 'southern'] as const) {
      expect(PRELUDES.some((p) => p.zone === z), z).toBe(true);
      expect(ENCOUNTERS.some((c) => c.kind === 'scene' && (c.zone === z || c.zone === 'any')), z).toBe(true);
    }
  });
  it('no name from the board games (BRDC-S4-000 §6)', () => {
    const all = JSON.stringify([ENCOUNTERS, ANCHOR_CARDS, PRELUDES, KEEP_CARDS, MADNESS, EPILOGUES]);
    expect(all).not.toMatch(/Arkham|Fantasy Flight|Asmodee|Eldritch Horror/i);
  });
});

describe('the design plan\'s four investigators ("PELAAJAT")', () => {
  it('Voss starts with three spells, Marsh with the bag, Rourke with the belt, Hale with the camera', () => {
    expect(createAdventurer('', 'occultist', 'd').spells).toHaveLength(3);
    expect(createAdventurer('', 'doctor', 'd').items).toEqual(['medical-bag']);
    expect(createAdventurer('', 'soldier', 'd').items).toEqual(['soldiers-belt']);
    expect(createAdventurer('', 'journalist', 'd').items).toEqual(['press-camera']);
  });
});
