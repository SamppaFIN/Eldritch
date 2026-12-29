/**
 * Whole campaigns of Season 4, played by the game's own rules (BRDC-BALANCE-001).
 *
 * Four players walk the same roads. *Careful* weighs each way's prize against what a miss
 * would cost her now, and spends her cards when it matters. *Sure* and *bold* always take way
 * one or two: if either did as well as careful, the ways would not be a choice. *Random* rolls
 * for it: if she did as well, skill would not matter. All but random keep their best cards with
 * them (`hand.ts`) and spend their steps at the counter (`shop.ts`).
 *
 * Pure: every walker has a seeded `rng`. `scripts/sim-tale.mjs` prints the table.
 */
import {
  CHAPTERS, CLASSES, HUSH_SHADOW, REST_MIND, SOUP_MIND, acceptRoll, addSteps, bestHand, buy, shelf, shopBlock, beginTale, canLevel, canMythos, chanceOf, choose, createAdventurer, dealOf, dismiss, drawEncounter,
  endTale, fightNeed, foeOf, follow, isBoss, levelChoices, maxMind, nemesisOf, openChapter, chapterOf, optionDice, priceBlock, raiseLevel, rest,
  riskOf, spellDice, taleActNeed, taleCard, taleShadowThreshold, thenDice, thenNeed, toughnessFor, walkDay, waysOf,
  type Adventurer, type ClassId, type Deal, type EncounterCard, type Extras, type TaleState,
} from '../cards/index.js';
import { prng } from './walk.js';

export type Player = 'careful' | 'sure' | 'bold' | 'random';
export interface Setup {
  who: Player;
  /** Cards an evening: 8 is about 25 minutes. */
  cards: number;
  walkers: number;
  /** Walking days followed; a story that is over stops sooner. */
  days?: number;
  /** Every evening is a snowstorm. */
  storm?: boolean;
  /** Every walker of one calling; otherwise all of them in turn. */
  cls?: ClassId;
}
export interface Tally {
  setup: Setup;
  evenings: number;
  won: number;
  lost: number;
  broke: number;
  bossEarly: number;
  finales: number;
  finalesWon: number;
  /** Walkers dead by the end of the first evening, of chapter 7, of the days followed. */
  deadFirst: number;
  deadBySeven: number;
  dead: number;
  /** Cards with ways to choose from, those where one way was best in every sense, those with no way at 30 %. */
  choices: number;
  dominated: number;
  hopeless: number;
  taken: [number, number, number];
  /** Cards dealt over the first seven days, and those the walker had met before (BRDC-CARD-008). */
  dealt: number;
  again: number;
}

const RISK = { likely: 0, even: 1, 'long shot': 2, 'needs help': 3 } as const;
const add = (dice: number, need: number): number => chanceOf(dice, need);

/** What a Mind point is worth to someone who has this many. */
const mindWorth = (mind: number): number => (mind <= 1 ? 3 : mind <= 2 ? 2.2 : mind <= 4 ? 1.1 : 0.6);
const shadowWorth = (t: TaleState): number => (taleShadowThreshold(t) - t.shadow <= 2 ? 0.9 : 0.4);

function harm(card: EncounterCard, t: TaleState, a: Adventurer): number {
  return shadowWorth(t) + (card.kind === 'scene' ? 0.8 : 1.6) * mindWorth(a.mind) * 0.75;
}
function prize(d: Deal, t: TaleState, a: Adventurer): number {
  const early = t.clues + d.clues >= taleActNeed(t) ? 0.6 : 0;
  return d.clues + early + (d.find ? 2 : 0)
    + (d.trade === 'rest' ? Math.min(REST_MIND, maxMind(a) - a.mind) * mindWorth(a.mind) : 0)
    + (d.trade === 'hush' ? Math.min(HUSH_SHADOW, t.shadow) * shadowWorth(t) : 0)
    + (d.trade === 'dare' ? 1.1 : 0);
}
function price(d: Deal, t: TaleState, a: Adventurer): number {
  return d.trade === 'dig' || d.trade === 'hush' ? mindWorth(a.mind) : d.trade === 'rest' ? shadowWorth(t) : d.trade === 'dare' ? 0.7 * mindWorth(a.mind) : 0;
}

/** Everything a way gives and takes, for saying whether one way beats another in every sense. */
const parts = (d: Deal): number[] => [d.clues, d.find ? 1 : 0, d.trade === 'rest' ? 1 : 0, d.trade === 'hush' ? 1 : 0, d.trade === 'dare' ? 1 : 0, d.trade ? -1 : 0];

function look(m: Tally, card: EncounterCard, t: TaleState, a: Adventurer): void {
  const p = t.current!;
  if (card.kind === 'monster') {
    const best = Math.max(...waysOf(card).map((_, i) => add(optionDice(t, a, card, i), fightNeed(card, i, p.diff, p.storm))));
    if (best < 0.3) m.hopeless += 1;
    return;
  }
  const ways = card.options.map((_, i) => {
    const d = dealOf(card, i, p.diff, p.storm);
    const dice = optionDice(t, a, card, i);
    return { d, chance: add(dice, d.need), risk: RISK[riskOf(dice, d.need)] };
  });
  m.choices += 1;
  if (ways.every((w) => w.chance < 0.3)) m.hopeless += 1;
  const beats = (x: (typeof ways)[number], y: (typeof ways)[number]) => x.risk <= y.risk && parts(x.d).every((v, k) => v >= parts(y.d)[k]!);
  if (ways.some((x) => ways.every((y) => x === y || beats(x, y)))) m.dominated += 1;
}

/** Which way, and which cards beside it. */
function decide(who: Player, card: EncounterCard, t: TaleState, a: Adventurer, rng: () => number): { i: number; extras: Extras } {
  const p = t.current!;
  if (card.kind === 'monster') {
    const ways = waysOf(card);
    if (who === 'random') return { i: Math.floor(rng() * ways.length), extras: {} };
    const foe = foeOf(card);
    const left = (p.fight?.toughness ?? toughnessFor(foe)) - (p.fight?.wounds ?? 0);
    const dice = optionDice(t, a, card, 0) + (p.fight?.braced ? 1 : 0);
    const extras: Extras = who === 'careful' ? { skill: a.skills.length > 0 && left > dice / 3, spell: left > dice / 3 && a.mind > 2, mythos: isBoss(card.id) && canMythos(t, a) } : {};
    if (who !== 'careful') return { i: 0, extras };
    // She reads the card: ice breaks on a guard, and a mirror is met braced.
    if (foe.special === 'brittle' && a.attrs.composure >= a.attrs.courage) return { i: 1, extras: {} };
    if (foe.special === 'mirrors' && !p.fight) return { i: 1, extras: {} };
    const rounds = left / Math.max(0.5, (dice + (extras.skill ? 1 : 0) + (extras.mythos ? 2 : 0)) / 3);
    const cost = Math.max(0, rounds - 1) * foe.might * 0.75;
    const away = ways.length - 1;
    const slip = add(optionDice(t, a, card, away), fightNeed(card, away, p.diff, p.storm));
    if (cost >= a.mind - 1 && slip >= 0.4) return { i: away, extras: {} };
    return { i: 0, extras };
  }
  const open = card.options.map((_, i) => i).filter((i) => !priceBlock(dealOf(card, i, p.diff, p.storm), t, a));
  if (who === 'random') return { i: open[Math.floor(rng() * open.length)]!, extras: {} };
  if (who === 'sure') return { i: 0, extras: {} };
  if (who === 'bold') return { i: open.includes(1) ? 1 : 0, extras: {} };
  const worth = (i: number, more: number): number => {
    const d = dealOf(card, i, p.diff, p.storm);
    const c = add(optionDice(t, a, card, i) + more, d.need);
    const reach = d.kind === 'bold' ? shadowWorth(t) : 0;
    return c * prize(d, t, a) - (1 - c) * (0.45 * harm(card, t, a) + reach) - price(d, t, a);
  };
  const best = open.reduce((x, y) => (worth(y, 0) > worth(x, 0) ? y : x), open[0]!);
  const gain = (more: number): number => worth(best, more) - worth(best, 0);
  const extras: Extras = { skill: a.skills.length > 0 && gain(1) > 0.35, spell: a.spells.length > 0 && !t.spellUsed && gain(spellDice(t, a, card)) > 0.7 };
  return { i: best, extras };
}

function then(who: Player, t: TaleState, a: Adventurer, rng: () => number): number {
  if (who === 'random') return rng() < 0.5 ? 0 : 1;
  if (who !== 'careful') return who === 'sure' ? 0 : 1;
  const card = taleCard(t.current!.cardId)!;
  const c = [0, 1].map((i) => add(thenDice(i), thenNeed(i)));
  if (t.current!.first!.pass) return c[1]! * 3.2 - (1 - c[1]!) * shadowWorth(t) > c[0]! - (1 - c[0]!) * shadowWorth(t) ? 1 : 0;
  return c[1]! * (1 + harm(card, t, a)) > c[0]! * harm(card, t, a) ? 1 : 0;
}

function grow(who: Player, a0: Adventurer, rng: () => number): Adventurer {
  let a = a0;
  while (canLevel(a)) {
    const all = levelChoices(a);
    a = raiseLevel(a, who === 'random' ? all[Math.floor(rng() * all.length)]! : all[0]!);
  }
  return a;
}

/** Before a walk: soup for a worn mind, then the dearest useful thing the purse allows, and the best hand of it all. */
function outfit(a0: Adventurer, day: string): Adventurer {
  let a = a0;
  const take = (id: string): void => { a = buy(a, day, 'street', id)?.adventurer ?? a; };
  if (maxMind(a) - a.mind >= SOUP_MIND) take('soup');
  for (const g of shelf(a, day, 'street')) if (g.kind !== 'mind' && !shopBlock(a, day, g)) take(g.id);
  return bestHand(a);
}

export function simulate(setup: Setup): Tally {
  const m: Tally = { setup, evenings: 0, won: 0, lost: 0, broke: 0, bossEarly: 0, finales: 0, finalesWon: 0, deadFirst: 0, deadBySeven: 0, dead: 0, choices: 0, dominated: 0, hopeless: 0, taken: [0, 0, 0], dealt: 0, again: 0 };
  const { who, cards, walkers, days = 21, storm = false, cls } = setup;
  for (let k = 0; k < walkers; k += 1) {
    const rng = prng(k * 7919 + cards * 31 + 5);
    let a = createAdventurer('', cls ?? CLASSES[k % CLASSES.length]!.id, '2026-01-01');
    const met: string[] = [];
    for (let d = 1; d <= days && !a.ended; d += 1) {
      const day = new Date(Date.UTC(2026, 0, 1 + d)).toISOString().slice(0, 10);
      a = openChapter(rest(a, day), day).adventurer;
      const today = walkDay(a, day);
      a = who === 'random' ? today.adventurer : outfit(today.adventurer, day);
      const ch = chapterOf(a);
      let metres = 0;
      let t = beginTale({ cls: a.cls, seed: `sim${k}`, day, zone: 'northern', fast: true, now: d, distanceM: 0, chapter: ch.n, cycle: ch.cycle, nemesis: nemesisOf(a).id, firstToday: today.firstToday, ...(a.relics ? { relics: a.relics } : {}), told: a.tales });
      for (let i = 0; i < cards && !a.ended; i += 1) {
        // One stretch in four is walked fast enough to lose a Follower.
        const stretch = rng() < 0.25 ? 240 : 140;
        metres += stretch;
        a = addSteps(a, stretch);
        if (who !== 'random' && a.home?.length) a = bestHand(a);
        let s = drawEncounter(t, a, `${k}:${d}:${i}`, i * 165_000, metres, 0, rng, { met, ...(storm ? { storm: true } : {}) });
        const id = s.tale.current!.cardId;
        if (d <= CHAPTERS.length) {
          m.dealt += 1;
          if (met.includes(id)) m.again += 1;
        }
        met.push(id);
        for (let guard = 0; s.tale.current && s.tale.current.phase !== 'result' && guard < 12; guard += 1) {
          const p = s.tale.current;
          const card = taleCard(p.cardId)!;
          if (p.phase === 'choose') {
            if (card.kind === 'interlude') {
              s = choose(s.tale, s.adventurer, rng() < 0.5 ? 0 : 1, {}, rng);
              continue;
            }
            if (!p.fight) look(m, card, s.tale, s.adventurer);
            const { i: way, extras } = decide(who, card, s.tale, s.adventurer, rng);
            if (card.kind !== 'monster') m.taken[way as 0 | 1 | 2] += 1;
            s = choose(s.tale, s.adventurer, way, extras, rng);
          } else if (p.phase === 'rolled') s = acceptRoll(s.tale, s.adventurer, rng);
          else s = follow(s.tale, s.adventurer, then(who, s.tale, s.adventurer, rng), rng);
        }
        t = dismiss(s.tale);
        a = s.adventurer;
      }
      const boss = t.seen.some(isBoss);
      if (boss && ch.n < CHAPTERS.length) m.bossEarly += 1;
      if (boss && ch.n === CHAPTERS.length) {
        m.finales += 1;
        if (t.bossBeaten) m.finalesWon += 1;
      }
      m.evenings += 1;
      if (t.bossBeaten || t.actsDone > t.agendas) m.won += 1;
      else if (t.agendas > t.actsDone) m.lost += 1;
      if (t.horrorThisTale) m.broke += 1;
      a = grow(who, endTale(t, a, rng).adventurer, rng);
      if (a.ended) {
        m.dead += 1;
        if (d === 1) m.deadFirst += 1;
        if (ch.cycle === 1) m.deadBySeven += 1;
      }
    }
  }
  return m;
}

const pct = (n: number, of: number): string => `${((100 * n) / Math.max(1, of)).toFixed(1)} %`.padStart(8);
const COLUMNS = ['won', 'lost', 'broke', 'dead day1', 'dead ≤ch7', 'dead', 'finale won', 'boss early', 'one best', 'hopeless', 'met before', 'way 1/2/3'] as const;
export const HEAD = `${'player'.padEnd(22)}${COLUMNS.map((c) => c.padStart(11)).join('')}`;
export function line(m: Tally): string {
  const { who, cards, walkers, storm, cls } = m.setup;
  const all = m.taken.reduce((x, y) => x + y, 0);
  const cells = [pct(m.won, m.evenings), pct(m.lost, m.evenings), pct(m.broke, m.evenings), pct(m.deadFirst, walkers), pct(m.deadBySeven, walkers), pct(m.dead, walkers), pct(m.finalesWon, m.finales), pct(m.bossEarly, m.evenings), pct(m.dominated, m.choices), pct(m.hopeless, m.choices), pct(m.again, m.dealt), m.taken.map((x) => Math.round((100 * x) / Math.max(1, all))).join('/')];
  return `${`${cls ?? who} · ${cards} cards${storm ? ' · storm' : ''}`.padEnd(22)}${cells.map((c) => c.padStart(11)).join('')}`;
}
