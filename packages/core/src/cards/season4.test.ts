/**
 * Season 4 to the end: solo Mind loss, the snowstorm, a familiar route's free Mythos card,
 * the aurora on spells, the Reckoning in a tale, and the ending — level-ups and the
 * Chronicles (BRDC-STEPCOIN-001, BRDC-WINTER-001, BRDC-FAST-001, BRDC-ADVENTURER-001).
 */
import { describe, expect, it } from 'vitest';
import { MIND_BASE, createAdventurer, maxMind } from './adventurer.js';
import { CHRONICLE_CAP, chronicleOf, heirlooms, inscribe } from './chronicle.js';
import { preludeOf } from './content/keep.js';
import { stormLine } from './deals.js';
import { cardEffect, gainedWithEffect, verdictOf } from './hints.js';
import { endTale } from './ending.js';
import { mythosCost } from './pace.js';
import { actNeed, MYTHOS_HELD, beginTale, canMythos, choose, drawEncounter, follow, spellDice, taleCard, type Step } from './tale.js';
import type { Adventurer, TaleState } from './types.js';

const fixed = (...xs: number[]) => {
  let i = 0;
  return () => xs[i++ % xs.length]!;
};
const SIX = 0.9, ONE = 0.0;
const hero = (over: Partial<Adventurer> = {}): Adventurer => ({
  ...createAdventurer('Agnes', 'dockworker', '2026-12-01'), attrs: { courage: 2, attention: 2, composure: 2 }, mind: 7, mindUp: 4, items: [], tales: 1, ...over,
});
const tale = (over: Partial<TaleState> = {}): TaleState => ({
  ...beginTale({ cls: 'dockworker', seed: 's4', day: '2026-12-01', zone: 'northern', fast: true, now: 0, distanceM: 0 }),
  ...over,
});
const withCard = (id: string, over: Partial<TaleState> = {}, diff = 1): TaleState =>
  tale({ ...over, current: { cardId: id, phase: 'choose', diff, events: [] } });
/** A failed own option on a scene that hurts (the 0.9 picks Mind over a wound). */
const blow = (s: Step): Step => {
  const t = { ...s.tale, streak: 0, current: { cardId: 'ticket-stub', phase: 'choose' as const, diff: 1, events: [] } };
  const first = choose(t, s.adventurer, 0, {}, fixed(ONE, ONE, ONE, 0.9));
  return follow(first.tale, first.adventurer, 0, fixed(0.5)); // the second beat missed too: the harm lands (BRDC-STORY-004)
};

describe('a blow costs what it says (BRDC-BALANCE-001)', () => {
  it('four blows of one cost four Mind', () => {
    let s: Step = { tale: tale(), adventurer: hero({ mind: 7 }) };
    const minds: number[] = [];
    for (let i = 0; i < 4; i++) {
      s = blow(s);
      minds.push(s.adventurer.mind);
    }
    expect(minds).toEqual([6, 5, 4, 3]);
  });
});

describe('a winter snowstorm (BRDC-WINTER-001)', () => {
  it('marks the card and says which way is shelter; a find has no storm', () => {
    let tested: Step | null = null;
    let found: Step | null = null;
    for (let i = 0; i < 300 && !(tested && found); i++) {
      const s = drawEncounter(tale(), hero(), `snow${i}`, 0, 0, 0, fixed(0.5), { storm: true });
      const kind = taleCard(s.tale.current!.cardId)!.kind;
      if (kind === 'find') found ??= s;
      else if (taleCard(s.tale.current!.cardId)!.diff === 1) tested ??= s;
    }
    expect(tested!.tale.current!.storm).toBe(true);
    expect(tested!.tale.current!.events[0]).toBe(stormLine(taleCard(tested!.tale.current!.cardId)!));
    expect(found!.tale.current!.storm).toBeUndefined();
  });
});

describe('a route walked before (BRDC-FAST-001)', () => {
  it('may put a free Mythos card in the hand, never more than two, never on a new road', () => {
    let gained = 0;
    for (let i = 0; i < 60; i++) {
      const s = drawEncounter(tale(), hero(), `road${i}`, 0, 0, 0, fixed(0.5), { familiar: 5 });
      gained += (s.adventurer.mythos ?? 0) - (taleCard(s.tale.current!.cardId)!.boon?.mythos ?? 0);
      // A find of its own may be a Mythos card (`puddle-card`); the road itself gives none.
      const fresh = drawEncounter(tale(), hero(), `road${i}`, 0, 0, 0, fixed(0.5));
      expect(fresh.adventurer.mythos ?? 0).toBe(taleCard(fresh.tale.current!.cardId)!.boon?.mythos ?? 0);
      expect(fresh.tale.current!.events.join()).not.toMatch(/road remembers/);
      const full = drawEncounter(tale(), hero({ mythos: MYTHOS_HELD }), `road${i}`, 0, 0, 0, fixed(0.5), { familiar: 5 });
      expect(full.adventurer.mythos).toBe(MYTHOS_HELD + (taleCard(full.tale.current!.cardId)!.boon?.mythos ?? 0));
    }
    expect(gained).toBeGreaterThan(15);
    expect(gained).toBeLessThan(45);
  });
  it('a held Mythos card is played before steps are spent', () => {
    const a = hero({ mythos: 1, steps: 5000 });
    expect(canMythos(tale(), hero())).toBe(false);
    expect(canMythos(tale(), a)).toBe(true);
    const s = choose(withCard('ticket-stub'), a, 0, { mythos: true }, fixed(SIX));
    expect(s.adventurer.mythos).toBe(0);
    expect(s.adventurer.steps).toBe(5000);
    expect(s.tale.shadow).toBe(1);
    const bought = choose(withCard('ticket-stub'), hero({ steps: 5000 }), 0, { mythos: true }, fixed(SIX));
    expect(bought.adventurer.steps).toBe(5000 - mythosCost(true));
  });
});

describe('the aurora on spells (BRDC-WINTER-001)', () => {
  it('a die more at its height, a die fewer when quiet, never under one', () => {
    const card = taleCard('ticket-stub')!;
    const a = hero({ spells: ['table-rap'] });
    expect(spellDice(tale(), a, card)).toBe(2);
    expect(spellDice(tale({ aurora: 1 }), a, card)).toBe(3);
    expect(spellDice(tale({ aurora: -1 }), a, card)).toBe(1);
    expect(beginTale({ cls: 'medium', seed: 'x', day: 'd', zone: 'northern', fast: true, now: 0, distanceM: 0, aurora: 1 }).aurora).toBe(1);
  });
});

describe('the Reckoning in a tale (BRDC-DOOM-004)', () => {
  const awake = (over: Partial<TaleState> = {}) => tale({ reckoning: true, ...over });
  it('opens with its own prelude', () => {
    const t = beginTale({ cls: 'surveyor', seed: 's', day: 'd', zone: 'tropical', fast: true, now: 0, distanceM: 0, reckoning: true });
    expect(t.prelude).toBe('it-is-awake');
    expect(preludeOf(t.prelude)?.title).toBe('It Is Awake');
    expect(t.reckoning).toBe(true);
  });
  it('a won monster hurts it by its successes, a finished act by a seal', () => {
    const t = { ...awake({ clues: 0 }), current: { cardId: 'stamp', phase: 'choose' as const, diff: 2, events: [] } };
    const s = choose(t, hero(), 0, {}, fixed(SIX));
    expect(s.tale.current!.pass).toBe(true);
    const hits = s.tale.current!.successes!;
    expect(s.tale.dealt).toBe(hits * 100 + (s.tale.actsDone ? 200 : 0));
    expect(choose(withCard('stamp', {}, 2), hero(), 0, {}, fixed(SIX)).tale.dealt).toBeUndefined();
  });
  it('the epilogue counts it', () => {
    expect(endTale(awake({ dealt: 300 }), hero(), fixed(0.5)).events).toContain('This tale dealt the Ancient One 300.');
  });
});

describe('clues for the town (BRDC-MYSTERY-001)', () => {
  it('every clue found in a tale is gathered, spent or not', () => {
    const s = choose(withCard('ticket-stub', { clues: actNeed(0) - 1 }), hero(), 0, {}, fixed(SIX));
    expect(s.tale.actsDone).toBe(1);
    expect(s.tale.gathered).toBe(1);
  });
});

describe('the ending', () => {
  it('tells the night and leaves the level to be chosen (BRDC-GROW-002)', () => {
    const e = endTale(tale(), hero({ xp: 11, attrs: { courage: 3, attention: 1, composure: 2 } }), fixed(0.5));
    expect(e.events[0]).toMatch(/^Tonight: \+2 XP · 0 acts/);
    expect(e.xp).toBe(2);
    expect(e.adventurer.levels).toBe(0);
    expect(e.levelReady).toBe(true);
  });
  it('a story that reaches its last insanity goes to the Chronicles', () => {
    const e = endTale(tale(), hero({ ended: true, insanity: 5 }), fixed(0.5));
    expect(e.storyOver).toBe(true);
    expect(endTale(tale(), hero(), fixed(0.5)).storyOver).toBeUndefined();
  });
  it('counts acts across tales', () => {
    const s = choose(withCard('ticket-stub', { clues: actNeed(0) - 1 }), hero({ acts: 4 }), 0, {}, fixed(SIX));
    expect(s.adventurer.acts).toBe(5);
  });
});

describe('the Chronicles (SEASON4-RULES §4)', () => {
  it('writes the story as one line and hands one item on', () => {
    const a = { ...hero({ items: ['crowbar', 'ice-pick'], skills: ['steady-breath'], tales: 9, acts: 7, levels: 2, madness: ['saved-chair'] }), born: '2026-12-01' };
    const c = chronicleOf(a, '2026-12-20');
    expect(c).toMatchObject({ name: 'Agnes', cls: 'dockworker', born: '2026-12-01', ended: '2026-12-20', tales: 9, acts: 7, levels: 2, madness: ['saved-chair'] });
    expect(heirlooms(a)).toEqual(['crowbar', 'ice-pick']);
    const book = inscribe([], c, 'ice-pick');
    expect(book[0]!.passed).toBe('ice-pick');
    expect(inscribe(Array.from({ length: CHRONICLE_CAP }, () => c), c)).toHaveLength(CHRONICLE_CAP);
  });
  it('the next adventurer starts with the heirloom beside their own card', () => {
    const b = createAdventurer('', 'dockworker', '2026-12-21', 'ice-pick');
    expect(b.items).toEqual(['crowbar', 'ice-pick']);
    expect(b.heirloom).toBe('ice-pick');
    expect(createAdventurer('', 'dockworker', '2026-12-21', 'crowbar').items).toEqual(['crowbar']);
    expect(createAdventurer('', 'medium', '2026-12-21', 'ice-pick').items).toEqual(['ice-pick']);
    expect(createAdventurer('', 'medium', '2026-12-21', 'table-rap').items).toEqual([]);
    expect(createAdventurer('', 'medium', '2026-12-21').born).toBe('2026-12-21');
    expect(maxMind(b)).toBe(MIND_BASE + 1 - 1);
  });
});

describe('play-test 2026-12-05: the card says what it means', () => {
  it('a new adventurer’s first two cards ask one success, storm or not', () => {
    const fresh = hero({ tales: 0 });
    for (let i = 0; i < 40; i++) {
      const first = drawEncounter(tale(), fresh, `gentle${i}`, 0, 0, 0, fixed(0.5), { storm: true });
      if (first.tale.current!.phase === 'choose') expect(first.tale.current!).toMatchObject({ diff: 1 });
      expect(first.tale.current!.storm).toBeUndefined();
      const third = drawEncounter(tale({ encounters: 2 }), fresh, `gentle${i}`, 0, 0, 0, fixed(0.5), { storm: true });
      if (third.tale.current!.phase === 'choose') expect(third.tale.current!.storm).toBe(true);
    }
  });
  it('the result lists only what the choice changed; arrival news stays with the arrival', () => {
    const t = tale({ shadow: 5 });
    const drawn = drawEncounter(t, hero(), 'arrive', 0, 0, 0, fixed(0.5));
    const p = drawn.tale.current!;
    if (p.phase !== 'choose') return;
    expect(p.events).toContain('The Shadow turns a page. Something follows you.');
    expect(p.arrived).toBe(p.events.length);
    const after = choose(drawn.tale, drawn.adventurer, 0, {}, fixed(ONE, ONE, ONE, ONE, 0.9)).tale.current!;
    expect(after.events.slice(0, after.arrived)).toEqual(p.events);
    expect(after.events.slice(after.arrived ?? 0)).not.toContain('The Shadow turns a page. Something follows you.');
  });
  it('every Mind loss names its cause, a miss names the Shadow, a Mythos names its price', () => {
    const missed = choose(withCard('ticket-stub', { streak: 0 }), hero(), 0, {}, fixed(ONE, ONE, ONE, 0.9));
    const miss = follow(missed.tale, missed.adventurer, 0, fixed(0.5)).tale.current!;
    expect(miss.events).toContain('Shadow +1.');
    expect(miss.events.some((e) => /^(−1 Mind|No Mind lost to) .*scene/.test(e) || e === '−1 Mind (the scene)')).toBe(true);
    const bought = choose(withCard('ticket-stub'), hero({ steps: 5000 }), 0, { mythos: true }, fixed(SIX)).tale.current!;
    expect(bought.events).toContain('Mythos played: −750 steps, Shadow +1.');
  });
  it('says what a kept card does', () => {
    expect(cardEffect('crowbar')).toBe('+1 die to Courage');
    expect(cardEffect('ice-pick')).toBe('+1 die against monsters');
    expect(gainedWithEffect('ice-pick')).toBe('Ice Pick (+1 die against monsters)');
    expect(verdictOf({ actsDone: 0, agendas: 0 }).line).toBe('A short tale: no act finished, and the Shadow never turned.');
  });
});
