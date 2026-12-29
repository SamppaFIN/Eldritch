import { describe, expect, it } from 'vitest';
import { createAdventurer, maxMind } from './adventurer.js';
import { ENCOUNTERS } from './content/encounters.js';
import { mythosCost } from './pace.js';
import {
  follow, CLEAN_ACTS, acceptRoll, actNeed, addSteps, beginTale, canPress, choose, crossReference, dismiss, drawEncounter, gainedName,
  optionDice, pressOn, rerollWithClue, spellSuits, taleActNeed, taleCard, taleShadowThreshold, type Step,
} from './tale.js';
import { endTale } from './ending.js';
import type { ClassId } from './classes.js';
import type { Adventurer, TaleState } from './types.js';

const fixed = (...xs: number[]) => {
  let i = 0;
  return () => xs[i++ % xs.length]!;
};
/** Dice: a 6 is 5/6 → 0.9, a 1 is 0 → 0.0. */
const SIX = 0.9, ONE = 0.0;
/** A Dockworker with an even build and an empty bag: only the class tests below rely on a class rule. */
const hero = (over: Partial<Adventurer> = {}): Adventurer => ({
  ...createAdventurer('Agnes', 'dockworker', '2026-12-01'), attrs: { courage: 2, attention: 2, composure: 2 }, mind: 7, mindUp: 4, items: [], tales: 1, ...over,
});
const tale = (over: Partial<TaleState> = {}, cls: ClassId = 'dockworker'): TaleState => ({
  ...beginTale({ cls, seed: 's4', day: '2026-12-01', zone: 'northern', fast: true, now: 0, distanceM: 0 }),
  ...over,
});
const withCard = (id: string, over: Partial<TaleState> = {}, diff = 1): TaleState =>
  tale({ ...over, current: { cardId: id, phase: 'choose', diff, events: [] } });

describe('tale tracks', () => {
  it('acts need 4, 4, 5, 5…; the Shadow turns every five, sooner each round, never under three', () => {
    expect([0, 1, 2, 3, 9].map(actNeed)).toEqual([4, 4, 5, 5, 5]);
    expect([1, 2, 3, 9].map((cycle) => taleShadowThreshold(tale({ cycle })))).toEqual([5, 4, 3, 3]);
    expect(taleShadowThreshold(tale({ cycle: 9 }, 'smuggler'))).toBe(3);
  });
  it('begins with a prelude of the zone, or any prelude for an empty zone', () => {
    expect(['sky-takes-numbers', 'department-opens', 'choir-practice', 'two-tickets']).toContain(tale().prelude);
    expect(beginTale({ cls: 'medium', seed: 'x', day: 'd', zone: 'arctic', fast: false, now: 5, distanceM: 9 }).prelude).toBe('twenty-four-dusk');
  });
  it('steps accrue from metres, never from nothing', () => {
    expect(addSteps(hero(), 750).steps).toBe(1000);
    const a = hero();
    expect(addSteps(a, 0)).toBe(a);
  });
});

describe('drawing', () => {
  it('is the same card for the same season, place and count', () => {
    const a = drawEncounter(tale(), hero(), '8b1f', 60_000, 50, 0, fixed(0.5));
    const b = drawEncounter(tale(), hero(), '8b1f', 60_000, 50, 0, fixed(0.5));
    expect(a.tale.current?.cardId).toBe(b.tale.current?.cardId);
    expect(a.tale.encounters).toBe(1);
    expect(a.tale.shadow).toBe(1);
    expect(a.tale.lastDistanceM).toBe(50);
  });
  it('draws every kind across many places, never a card from the wrong zone', () => {
    const kinds = new Set<string>();
    for (let i = 0; i < 400; i++) {
      const s = drawEncounter(tale({ zone: 'arctic' }), hero(), `cell-${i}`, 0, 0, 13, fixed(0.5));
      const card = taleCard(s.tale.current!.cardId)!;
      kinds.add(card.kind);
      expect(['arctic', 'any']).toContain(card.zone);
    }
    expect(kinds.size).toBe(5);
  });
  it('a find pays at once; the Follower bites unless outwalked', () => {
    let found: Step | null = null;
    for (let i = 0; i < 200 && !found; i++) {
      const s = drawEncounter(tale(), hero(), `f${i}`, 0, 0, 0, fixed(0.5));
      if (taleCard(s.tale.current!.cardId)!.kind === 'find') found = s;
    }
    expect(found!.tale.current!.phase).toBe('result');
    const paid = found!.tale.current!;
    expect(!!paid.gained || !!taleCard(paid.cardId)!.boon).toBe(true);
    const bitten = drawEncounter(tale({ follower: true, lastDistanceM: 0 }), hero(), 'k', 0, 100, 0, fixed(0.5));
    expect(bitten.adventurer.mind).toBe(maxMind(hero()) - 1);
    const fled = drawEncounter(tale({ follower: true, lastDistanceM: 0 }), hero(), 'k', 0, 400, 0, fixed(0.5));
    expect(fled.tale.follower).toBe(false);
    expect(fled.tale.current!.events).toContain('You outwalked the Follower.');
  });
  it('the Shadow turns a page at its threshold: −1 Mind and a Follower', () => {
    const s = drawEncounter(tale({ shadow: 4 }), hero(), 'k', 0, 0, 0, fixed(0.5));
    expect(s.tale.agendas).toBe(1);
    expect(s.tale.follower).toBe(true);
    expect(s.tale.shadow).toBe(0);
  });
});

describe('choosing', () => {
  it('a pass on the own option gives clues and can open an act', () => {
    const s = choose(withCard('ticket-stub', { clues: actNeed(0) - 1 }), hero(), 0, {}, fixed(SIX));
    expect(s.tale.current!.pass).toBe(true);
    expect(s.tale.actsDone).toBe(1);
    expect(s.adventurer.xp).toBe(4); // the pass 1, the act 3 (BRDC-GROW-002)
    expect(s.tale.xpEarned).toBe(4);
    expect(s.tale.current!.phase).toBe('then'); // a second beat, not Deeper? (BRDC-STORY-004)
    expect(canPress(s.tale)).toBe(false);
  });
  it('the bold way needs one more success', () => {
    const s = choose(withCard('ticket-stub'), hero(), 1, {}, fixed(SIX, ONE, ONE));
    expect(s.tale.current!.need).toBe(2);
    expect(s.tale.current!.pass).toBe(false);
  });
  it('short by one with a clue in hand: reroll or accept', () => {
    const t = withCard('ticket-stub', { clues: 1 });
    const rolled = choose(t, hero(), 1, {}, fixed(SIX, ONE, ONE));
    expect(rolled.tale.current!.phase).toBe('rolled');
    const again = rerollWithClue(rolled.tale, rolled.adventurer, fixed(SIX));
    expect(again.tale.current!.pass).toBe(true);
    expect(again.tale.clues).toBe(3); // one spent, and the bold way pays two over the sure one (BRDC-STORY-011)
    const kept = acceptRoll(rolled.tale, rolled.adventurer, fixed(0.9, 0.9));
    expect(kept.tale.current!.pass).toBe(false);
    expect(kept.tale.clues).toBe(1);
    expect(rerollWithClue(t, hero(), fixed(0)).tale).toBe(t);
    expect(acceptRoll(t, hero(), fixed(0)).tale).toBe(t);
  });
  it('a failed scene wounds or hurts, and raises the Shadow', () => {
    // The harm waits for the second beat, and lands when that misses too (BRDC-STORY-004).
    const missed = choose(withCard('ticket-stub'), hero(), 0, {}, fixed(ONE));
    expect(missed.tale.current!.phase).toBe('then');
    expect(missed.adventurer.mind).toBe(maxMind(hero()));
    const wounded = follow(missed.tale, missed.adventurer, 0, fixed(0.1));
    expect(wounded.tale.wounds.attention).toBe(1);
    const hurt = follow(missed.tale, missed.adventurer, 0, fixed(0.5));
    expect(hurt.adventurer.mind).toBe(maxMind(hero()) - 1);
    expect(hurt.tale.streak).toBe(1);
    expect(hurt.tale.shadow).toBe(1);
  });
  it('monsters leave a Follower; horror and gates cost two', () => {
    const m = choose(withCard('stamp', {}, 2), hero(), 2, {}, fixed(ONE)); // flee, and miss
    expect(m.tale.follower).toBe(true);
    const h0 = choose(withCard('number-called', {}, 2), hero(), 0, {}, fixed(ONE));
    const h = follow(h0.tale, h0.adventurer, 0, fixed(ONE));
    expect(h.adventurer.mind).toBe(maxMind(hero()) - 2);
    const g = choose(withCard('frozen-window', { clues: actNeed(0) - 2 }, 2), hero(), 1, {}, fixed(SIX));
    expect(g.tale.actsDone).toBe(1); // its two clues finish the first act
    expect(g.tale.current!.gained).toBeDefined();
    const hp = choose(withCard('number-called', {}, 1), hero(), 0, {}, fixed(SIX));
    expect(hp.tale.clues).toBe(0);
  });
  it('a won Courage test drives the Follower off', () => {
    const s = choose(withCard('eighteen-metres', { follower: true }, 2), hero(), 0, {}, fixed(SIX));
    expect(s.tale.follower).toBe(false);
  });
  it('skill, spell and mythos add dice and pay their prices', () => {
    const a = hero({ skills: ['counting-steps'], spells: ['snow-word'], steps: 2000 });
    const t = withCard('ticket-stub');
    const base = optionDice(t, a, taleCard('ticket-stub')!, 0);
    const s = choose(t, a, 0, { skill: true, spell: true, mythos: true }, fixed(0.1, SIX));
    expect(s.tale.current!.faces!.length).toBe(base + 1 + 3 + 2); // the Snow-Word suits a scene: three dice
    expect(s.adventurer.skills).toEqual([]);
    expect(s.adventurer.steps).toBe(2000 - mythosCost(true));
    expect(s.tale.spellUsed).toBe(true);
    expect(s.tale.current!.events).toContain('−1 Mind (the spell’s price)');
    const poor = choose(t, hero({ steps: 10 }), 0, { mythos: true, spell: true, skill: true }, fixed(SIX));
    expect(poor.tale.current!.faces!.length).toBe(base);
  });
  it('pity: two failures in a row, one die more; a wound, one fewer', () => {
    const card = taleCard('ticket-stub')!;
    expect(optionDice(tale({ streak: 2 }), hero(), card, 0)).toBe(4);
    expect(optionDice(tale({ wounds: { attention: 1 } }), hero(), card, 0)).toBe(2);
  });
  it('ignores a choice with nothing to choose', () => {
    const t = tale();
    expect(choose(t, hero(), 0, {}, fixed(SIX)).tale).toBe(t);
    expect(choose(withCard('ticket-stub'), hero(), 9, {}, fixed(SIX)).tale.current!.phase).toBe('choose');
  });
});

describe('pressing on and ending', () => {
  it('Deeper? once, after a won scene: +1 clue or −1 Mind', () => {
    // Two-stage cards have their second beat instead; Deeper? stays for a result without one.
    const won = { tale: tale({ current: { cardId: 'ticket-stub', phase: 'result' as const, diff: 1, pass: true, optionIndex: 0, events: [] } }), adventurer: hero() };
    const deeper = pressOn(won.tale, won.adventurer, fixed(SIX, SIX, SIX, 0.1));
    expect(deeper.tale.current!.pressed).toBe(true);
    expect(canPress(deeper.tale)).toBe(false);
    const tooDeep = pressOn(won.tale, won.adventurer, fixed(ONE));
    expect(tooDeep.adventurer.mind).toBe(won.adventurer.mind - 1);
    expect(pressOn(tale(), hero(), fixed(SIX)).tale.current).toBeNull();
    expect(dismiss(deeper.tale).current).toBeNull();
  });
  it('the epilogue: reward if an act was done, a horror if the Shadow won', () => {
    const won = endTale(tale({ actsDone: 1 }), hero(), fixed(0.1, 0));
    expect(won.epilogue.won).toBe(true);
    expect(won.gained).toBe('counting-steps');
    expect(won.adventurer.tales).toBe(2);
    expect(won.verdict).toBe('1 act to the Shadow’s 0: you won this tale.');
    const lost = endTale(tale({ agendas: 2, actsDone: 0 }), hero(), fixed(0));
    expect(lost.epilogue.won).toBe(false);
    expect(lost.verdict).toBe('The Shadow turned 2× to your 0 acts: it wins this tale.');
    // An act finished does not make a tale the Shadow won read as won (play-test 2026-12-05).
    expect(endTale(tale({ agendas: 2, actsDone: 1 }), hero(), fixed(0.1, 0)).epilogue.won).toBe(false);
    expect(lost.adventurer.horror).toBe(1);
    expect(lost.adventurer.xp).toBe(2); // a lost walk still pays XP_NIGHT
    const clean = endTale(tale({ actsDone: CLEAN_ACTS }), hero({ horror: 2 }), fixed(0.95));
    expect(clean.adventurer.horror).toBe(1);
    const flipped = endTale(tale({ agendas: 1 }), hero({ horror: 2 }), fixed(0));
    expect(flipped.adventurer.insanity).toBe(1);
  });
  it('a whole simulated walk never breaks the rules', () => {
    let s: Step = { tale: tale(), adventurer: hero({ steps: 5000 }) };
    for (let i = 0; i < 40; i++) {
      s = drawEncounter(s.tale, s.adventurer, `w${i}`, i * 200_000, i * 200, 6, Math.random);
      if (s.tale.current!.phase === 'choose') s = choose(s.tale, s.adventurer, i % 2, { mythos: i % 5 === 0 }, Math.random);
      if (s.tale.current!.phase === 'rolled') s = i % 2 ? rerollWithClue(s.tale, s.adventurer, Math.random) : acceptRoll(s.tale, s.adventurer, Math.random);
      if (canPress(s.tale)) s = pressOn(s.tale, s.adventurer, Math.random);
      expect(s.adventurer.mind).toBeGreaterThan(0);
      expect(s.tale.horrorThisTale).toBeLessThanOrEqual(2);
      s = { ...s, tale: dismiss(s.tale) };
    }
    expect(ENCOUNTERS.length).toBeGreaterThan(15);
    expect(endTale(s.tale, s.adventurer, Math.random).epilogue).toBeDefined();
  });
});

describe('the six classes', () => {
  const draw = (t: TaleState, a: Adventurer, kind: string) => {
    for (let i = 0; i < 500; i++) {
      const s = drawEncounter(t, a, `c${i}`, 0, 0, 0, fixed(0.5));
      if (taleCard(s.tale.current!.cardId)!.kind === kind) return s;
    }
    throw new Error(kind);
  };
  it('weaknesses: Overdue, Measured Twice, Known to Management, Something Answered', () => {
    expect(tale({}, 'librarian').shadow).toBe(1);
    expect(taleActNeed(tale({}, 'surveyor'))).toBe(actNeed(0) + 1);
    expect(taleActNeed(tale({ actsDone: 1 }, 'surveyor'))).toBe(actNeed(1));
    expect(taleShadowThreshold(tale({}, 'smuggler'))).toBe(taleShadowThreshold(tale()) - 1);
    expect(draw(tale({}, 'medium'), hero({ cls: 'medium' }), 'horror').tale.current!.diff).toBeGreaterThanOrEqual(2);
  });
  it('Seen Worse turns the first blow of a walk', () => {
    const s = drawEncounter(tale({ follower: true }, 'watchman'), hero({ cls: 'watchman' }), 'k', 0, 10, 0, fixed(0.5));
    expect(s.adventurer.mind).toBe(hero({ cls: 'watchman' }).mind);
    expect(s.tale.wardUsed).toBe(true);
  });
  it('Deep Pockets: going deeper never costs Mind', () => {
    const won = choose(withCard('ticket-stub', {}), hero({ cls: 'smuggler' }), 0, {}, fixed(SIX));
    const t = { ...won.tale, cls: 'smuggler' as const };
    const s = pressOn(t, won.adventurer, fixed(ONE));
    expect(s.adventurer.mind).toBe(won.adventurer.mind);
  });
  it('Second Sitting: a spell never takes its price', () => {
    const a = hero({ cls: 'medium', spells: ['table-rap'] });
    const s = choose({ ...withCard('ticket-stub'), cls: 'medium' }, a, 0, { spell: true }, fixed(0.1, SIX));
    expect(s.tale.current!.events.some((e) => e.includes('spell’s price'))).toBe(false);
  });
  it('Fair Day’s Work, and items made against a kind of card', () => {
    const card = taleCard('stamp')!;
    expect(optionDice(tale({}, 'dockworker'), hero(), card, 0)).toBe(4);
    expect(optionDice(tale({}, 'medium'), hero(), card, 0)).toBe(3);
    expect(optionDice(tale({}, 'medium'), hero({ items: ['ice-pick'] }), card, 0)).toBe(4);
  });
  it('Cross-Reference: once a walk, every failed die of an Attention test again', () => {
    const a = hero({ cls: 'librarian' });
    const t = { ...withCard('ticket-stub'), cls: 'librarian' as const };
    const rolled = choose(t, a, 0, {}, fixed(ONE));
    expect(rolled.tale.current!.canAbility).toBe(true);
    const again = crossReference(rolled.tale, rolled.adventurer, fixed(SIX));
    expect(again.tale.current!.pass).toBe(true);
    expect(again.tale.abilityUsed).toBe(true);
    expect(crossReference(t, a, fixed(SIX)).tale).toBe(t);
  });
  it('Pace Count: a Follower falls behind after 150 m', () => {
    const s = drawEncounter(tale({ follower: true }, 'surveyor'), hero({ cls: 'surveyor' }), 'k', 0, 160, 0, fixed(0.5));
    expect(s.tale.follower).toBe(false);
    expect(spellSuits(hero({ spells: ['iron-word'] }), taleCard('stamp')!)).toBe(true);
    expect(gainedName('mind')).toBe('+1 Mind');
    expect(gainedName('crowbar')).toBe('Mara’s Crowbar (+1 die to Courage)');
  });
});
