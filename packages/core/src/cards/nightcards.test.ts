import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { createAdventurer } from './adventurer.js';
import { NIGHT_BEATS } from './content/beats-night.js';
import { ENCOUNTERS, FINDS } from './content/encounters.js';
import { FOES } from './content/foes.js';
import { NIGHT_CARDS, NIGHT_FINDS, NIGHT_FOES } from './content/nightcards.js';
import { OMENS } from './content/omens.js';
import { TOWN_FOES } from './content/townfoes.js';
import { mightText } from './foefx.js';
import { twoStage } from './twostage.js';
import { beginTale, choose, drawEncounter, taleCard } from './tale.js';
import { prng } from '../sim/walk.js';
import { SPECIAL_TEXT, foeOf } from './ways.js';
import type { Adventurer, TaleState } from './types.js';

/** BRDC-LORE-012: twenty cards where the deck was thinnest. */
const SIX = 0.95, ONE = 0;
const fixed = (...xs: number[]) => { let i = 0; return () => xs[Math.min(i++, xs.length - 1)]!; };
const words = (s: string): number => s.split(/\s+/).filter(Boolean).length;
const hero = (over: Partial<Adventurer> = {}): Adventurer => ({ ...createAdventurer('', 'watchman', 'd'), mind: 6, mindUp: 3, items: [], tales: 1, ...over });
const walk = (more: Partial<TaleState> = {}): TaleState => ({ ...beginTale({ cls: 'watchman', seed: 's', day: 'd', zone: 'northern', fast: true, now: 0, distanceM: 0 }), encounters: 3, wardUsed: true, ...more });
const at = (id: string, more: Partial<TaleState> = {}): TaleState => walk({ current: { cardId: id, phase: 'choose', diff: 1, events: [] }, ...more });

describe('the night’s twenty (BRDC-LORE-012)', () => {
  it('twenty, for every zone, short, each with an omen and a picture of its own', () => {
    expect(NIGHT_CARDS).toHaveLength(20);
    expect(new Set(ENCOUNTERS.map((c) => c.title)).size).toBe(ENCOUNTERS.length);
    for (const c of NIGHT_CARDS) {
      expect(c.zone, c.id).toBe('any');
      expect(c.truth, c.id).toBeUndefined();
      expect(OMENS[c.id], c.id).toBeTruthy();
      expect(Math.max(words(c.text), words(c.pass), words(c.fail)), c.id).toBeLessThanOrEqual(45);
      const art = new URL(`../../../../apps/game/public/art/${c.id}.svg`, import.meta.url);
      expect(existsSync(art), c.id).toBe(true);
      expect(readFileSync(art, 'utf8'), c.id).toContain('viewBox="0 0 267 120"');
    }
  });

  it('every one with a second roll has second beats of its own', () => {
    expect(Object.keys(NIGHT_BEATS).sort()).toEqual(NIGHT_CARDS.filter(twoStage).map((c) => c.id).sort());
    // A horror is met with Composure first, a window with Attention.
    for (const c of NIGHT_CARDS) if (c.kind === 'horror' || c.kind === 'gate') expect(c.options[0]!.attr, c.id).toBe(c.kind === 'horror' ? 'composure' : 'attention');
  });

  it('the finds each leave something of their own, unlike the first eight', () => {
    expect(FINDS.every((c) => !c.boon && !c.gives)).toBe(true);
    const prizes = NIGHT_FINDS.map((c) => JSON.stringify([c.boon, c.gives]));
    expect(new Set(prizes).size).toBe(NIGHT_FINDS.length);
    const left = new Map<string, string>();
    for (let i = 0; i < 4000 && left.size < NIGHT_FINDS.length; i += 1) {
      const s = drawEncounter(walk(), hero({ mind: 3, horror: 1 }), `n${i}`, 0, 0, 0, prng(i));
      const p = s.tale.current!;
      if (NIGHT_FINDS.some((c) => c.id === p.cardId)) left.set(p.cardId, `${s.adventurer.mind - 3} mind, ${1 - s.adventurer.horror} horror, ${s.adventurer.mythos ?? 0} mythos, ${s.tale.clues} clues, ${p.gained ?? 'nothing'}`);
    }
    expect(Object.fromEntries(left)).toEqual({
      'warm-grating': '2 mind, 0 horror, 0 mythos, 0 clues, nothing',
      'doing-well': '0 mind, 1 horror, 0 mythos, 0 clues, nothing',
      'puddle-card': '0 mind, 0 horror, 1 mythos, 0 clues, nothing',
      'chalk-arrows': '0 mind, 0 horror, 0 mythos, 2 clues, nothing',
      'lantern-on-nail': '0 mind, 0 horror, 0 mythos, 0 clues, watchman-lantern',
    });
  });

  it('three small monsters, each with a rule nobody else has', () => {
    const rules = [...FOES, ...TOWN_FOES, ...NIGHT_FOES].map((c) => c.foe?.special).filter(Boolean);
    expect(new Set(rules).size).toBe(rules.length);
    for (const c of NIGHT_FOES) {
      expect(foeOf(c).tier, c.id).toBe(1);
      expect(SPECIAL_TEXT[c.foe!.special!].length, c.id).toBeGreaterThan(20);
    }
  });

  it('the glove takes a clue before Mind, while there is one', () => {
    const rich = choose(at('pocket-glove', { clues: 1 }), hero(), 0, {}, fixed(ONE));
    expect([rich.tale.clues, rich.adventurer.mind]).toEqual([0, 6]);
    const poor = choose(rich.tale, rich.adventurer, 0, {}, fixed(ONE));
    expect([poor.tale.clues, poor.adventurer.mind]).toEqual([0, 5]);
  });

  it('the polite one lets you go first: no blow in round one, not even for a failed escape', () => {
    const one = choose(at('after-you'), hero(), 0, {}, fixed(ONE));
    expect(one.adventurer.mind).toBe(6);
    expect(choose(one.tale, one.adventurer, 0, {}, fixed(ONE)).adventurer.mind).toBe(5);
    expect(choose(at('after-you'), hero(), 2, {}, fixed(ONE)).adventurer.mind).toBe(6);
    expect(mightText(foeOf(taleCard('after-you')!))).toBe('1');
  });

  it('the lantern burns down a hit a round, and can go out by itself', () => {
    const one = choose(at('snow-lantern'), hero(), 1, {}, fixed(ONE));
    expect(one.tale.current!.fight).toMatchObject({ wounds: 1, round: 2 });
    const two = choose(one.tale, one.adventurer, 0, {}, fixed(SIX, ONE));
    expect(two.tale.current!.fight).toMatchObject({ wounds: 3, round: 3 });
    const three = choose(two.tale, two.adventurer, 1, {}, fixed(SIX));
    expect(three.tale.current).toMatchObject({ phase: 'result', pass: true });
    // Never touched, it slips away at the end of the third round like any other.
    let s = { tale: at('snow-lantern'), adventurer: hero() };
    for (let i = 0; i < 3; i += 1) s = choose(s.tale, s.adventurer, 1, {}, fixed(ONE));
    expect(s.tale.current).toMatchObject({ phase: 'result', pass: false });
  });
});
