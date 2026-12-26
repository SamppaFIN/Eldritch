import { describe, expect, it } from 'vitest';
import { createAdventurer } from './adventurer.js';
import { CLASSES } from './classes.js';
import { ANCHOR_CARDS } from './content/anchors.js';
import { ENCOUNTERS } from './content/encounters.js';
import { BOSSES } from './bosses.js';
import { HUSH_SHADOW, REST_MIND, dealOf, dealText, fightNeed, priceBlock, shelterOf, stormLine, tradeOf } from './deals.js';
import { chanceOf } from './hints.js';
import { PLACE_CARDS } from './places.js';
import { beginTale, choose, taleCard } from './tale.js';
import type { Adventurer, TaleState } from './types.js';

const fixed = (...xs: number[]) => {
  let i = 0;
  return () => xs[i++ % xs.length]!;
};
const SIX = 0.9, ONE = 0;
const hero = (over: Partial<Adventurer> = {}): Adventurer => ({ ...createAdventurer('Agnes', 'dockworker', '2026-12-01'), attrs: { courage: 2, attention: 2, composure: 2 }, mind: 5, mindUp: 4, items: [], tales: 1, ...over });
const at = (id: string, over: Partial<TaleState> = {}): TaleState => ({
  ...beginTale({ cls: 'dockworker', seed: 's', day: '2026-12-01', zone: 'northern', fast: true, now: 0, distanceM: 0 }),
  ...over,
  current: { cardId: id, phase: 'choose', diff: 1, events: [] },
});
const ALL = [...ENCOUNTERS, ...ANCHOR_CARDS, ...PLACE_CARDS, ...BOSSES];
const TESTS = ALL.filter((c) => c.kind === 'scene' || c.kind === 'horror' || c.kind === 'gate');
/** A scene whose third way makes this trade. */
const trading = (trade: string) => TESTS.find((c) => c.kind === 'scene' && tradeOf(c, 2) === trade)!.id;

describe('each way has its own price and prize (BRDC-STORY-011)', () => {
  it('on every card no two ways read the same, and the bold way pays more than the sure one', () => {
    for (const c of TESTS) for (const diff of [1, 2]) {
      const lines = c.options.map((_, i) => dealText(dealOf(c, i, diff), c.kind));
      expect(new Set(lines).size, `${c.id}: ${lines.join(' / ')}`).toBe(lines.length);
      const [sure, bold] = [dealOf(c, 0, diff), dealOf(c, 1, diff)];
      if (bold.kind !== 'bold') continue;
      expect(bold.need).toBe(sure.need + 1);
      expect(bold.clues + (bold.find ? 1 : 0)).toBeGreaterThan(sure.clues);
    }
  });
  it('a horror and a window have a reason to take the harder way', () => {
    const horrors = TESTS.filter((c) => c.kind === 'horror' || c.kind === 'gate');
    expect(horrors.length).toBeGreaterThan(15);
    for (const c of horrors) expect(c.options.length, c.id).toBeGreaterThanOrEqual(2);
    expect(dealText(dealOf(taleCard('number-called')!, 0, 2), 'horror')).toBe('no harm, no clue');
    expect(dealText(dealOf(taleCard('number-called')!, 1, 2), 'horror')).toBe('+2 clues · a miss: Shadow +1');
    expect(dealText(dealOf(taleCard('frozen-window')!, 1, 2), 'gate')).toBe('+2 clues and a find · a miss: Shadow +1');
  });
  it('a bold miss moves the Shadow at once, whatever the second beat puts right', () => {
    const missed = choose(at('ticket-stub'), hero(), 1, {}, fixed(ONE));
    expect(missed.tale.shadow).toBe(1);
    expect(missed.tale.current!.events).toContain('You reached too far: Shadow +1.');
    expect(choose(at('ticket-stub'), hero(), 0, {}, fixed(ONE)).tale.shadow).toBe(0);
  });
  it('all four trades are in the deck', () => {
    const found = new Set(TESTS.map((c) => tradeOf(c, 2)));
    for (const t of ['dig', 'dare', 'rest', 'hush']) expect(found, t).toContain(t);
  });
});

describe('a trade takes first and gives on a pass', () => {
  it('dig: a Mind for a find', () => {
    // Three sixes, then a find that is a card, not a point of Mind.
    const won = choose(at(trading('dig')), hero(), 2, {}, fixed(SIX, SIX, SIX, 0.5));
    expect(won.adventurer.mind).toBe(4);
    expect(won.tale.clues).toBe(0);
    expect(won.tale.offer).toBeDefined();
    const missed = choose(at(trading('dig')), hero(), 2, {}, fixed(ONE));
    expect(missed.adventurer.mind).toBe(4);
    expect(missed.tale.offer).toBeUndefined();
  });
  it('dare: something follows you, and a Mythos card', () => {
    const id = trading('dare');
    const won = choose(at(id), hero(), 2, {}, fixed(SIX));
    expect(won.adventurer.mythos).toBe(1);
    // A pass in Courage would face the Follower down; the price of this trade stays.
    expect(won.tale.follower).toBe(true);
    expect(choose(at(id), hero(), 2, {}, fixed(ONE)).adventurer.mythos ?? 0).toBe(0);
  });
  it('rest: the Shadow moves, and Mind comes back', () => {
    const won = choose(at(trading('rest')), hero(), 2, {}, fixed(SIX));
    expect(won.adventurer.mind).toBe(5 + REST_MIND);
    expect(won.tale.shadow).toBe(1);
  });
  it('hush: a Mind for a quieter Shadow, never below nothing', () => {
    const won = choose(at('frozen-window', { shadow: 4 }), hero(), 2, {}, fixed(SIX));
    expect(won.adventurer.mind).toBe(4);
    expect(won.tale.shadow).toBe(4 - HUSH_SHADOW);
    expect(choose(at('frozen-window', { shadow: 1 }), hero(), 2, {}, fixed(SIX)).tale.shadow).toBe(0);
  });
  it('a price never breaks a mind: the way is shut instead', () => {
    const c = taleCard(trading('dig'))!;
    const deal = dealOf(c, 2, 1);
    expect(priceBlock(deal, { follower: false }, { mind: 1 })).toBe('your last Mind');
    const t = at(c.id);
    expect(choose(t, hero({ mind: 1 }), 2, {}, fixed(SIX)).tale).toBe(t);
  });
});

describe('a storm is hard, never hopeless (BRDC-WINTER-002)', () => {
  it('every card has a way of 30 % or more for every calling, wounded and with an empty bag', () => {
    for (const c of ALL.filter((x) => x.kind !== 'find')) for (const cls of CLASSES) for (const diff of [1, 2]) {
      const i = shelterOf(c);
      const need = c.kind === 'monster' ? fightNeed(c, i, diff, true) : dealOf(c, i, diff, true).need;
      expect(need, `${c.id} · ${cls.id}`).toBe(1);
      // One die is the least a walker ever rolls (`optionDice`).
      expect(chanceOf(1, need)).toBeGreaterThanOrEqual(0.3);
    }
  });
  it('the bold way, and holding your ground, are harder than on a calm night', () => {
    const c = taleCard('ticket-stub')!;
    expect(dealOf(c, 1, 1, true).need).toBe(dealOf(c, 1, 1).need + 1);
    // The trade is as it was: a storm leaves something to choose.
    expect(dealOf(c, 2, 1, true).need).toBe(dealOf(c, 2, 1).need);
    const m = taleCard('stamp')!;
    expect(fightNeed(m, 1, 2, true)).toBe(3);
    expect(fightNeed(m, 2, 2, true)).toBe(1);
    expect(fightNeed(m, 0, 2, true)).toBe(1);
  });
  it('the card says which way is shelter', () => {
    expect(stormLine(taleCard('ticket-stub')!)).toBe('Snowstorm: “Read the small print” is shelter, one success is enough. “Answer to the number” needs one more.');
    expect(stormLine(taleCard('stamp')!)).toContain('“Flee” is shelter');
    // Nobody outwalks the Envoy: holding your ground is the shelter there.
    expect(stormLine(taleCard('boss-envoy')!)).toContain('“Hold your ground” is shelter');
  });
});
