/**
 * What each way through a card costs and pays (BRDC-STORY-011).
 *
 * Before this, ways two and three always needed the same and paid the same, so one way was at
 * least as good as the others on most cards (play-test v0.42.0, finding 1). Now each has its own:
 *
 * 1. **The sure way** needs the card's own number and pays that many clues.
 * 2. **The bold way** needs one more and pays two clues over it, and a miss moves the Shadow at
 *    once. A horror pays only here; a frozen window gives its find only here.
 * 3. **The trade** needs what the sure way needs. It takes something first and gives something
 *    that is not a clue: a find, a Mythos card, Mind, or a quieter Shadow.
 *
 * In a snowstorm (BRDC-WINTER-002) one way is **shelter**: one success, always, and one clue.
 * The bold way needs one more than usual. Hard, never hopeless, and still a choice.
 *
 * Pure.
 */
import { healMind } from './adventurer.js';
import { hashString } from './rng.js';
import { waysOf, type WayId } from './ways.js';
import type { Adventurer, EncounterCard, TaleState, TradeId } from './types.js';
import type { Step } from './tale.js';

export interface Trade {
  /** What it takes, before the roll. */
  price: string;
  /** What it gives, on a pass. */
  prize: string;
}

/** The four trades. Prices are paid before the dice; prizes come only with a pass. */
export const TRADES: Readonly<Record<TradeId, Trade>> = {
  dig: { price: '−1 Mind', prize: 'a find' },
  dare: { price: 'followed', prize: 'a Mythos card' },
  rest: { price: 'Shadow +1', prize: '+3 Mind' },
  hush: { price: '−1 Mind', prize: 'Shadow −3' },
};
export const REST_MIND = 3;
export const HUSH_SHADOW = 3;
/** What the Shadow gains the moment a bold way misses. */
export const BOLD_SHADOW = 1;

export interface Deal {
  kind: 'sure' | 'bold' | 'trade';
  need: number;
  clues: number;
  find: boolean;
  trade?: TradeId;
}

/** The trade a card's third way offers: written on the card, or its attribute's own — two each, by card. */
export function tradeOf(card: Pick<EncounterCard, 'id' | 'kind' | 'options'>, index: number): TradeId | undefined {
  const o = card.options[index];
  if (!o || (index < 2 && !o.trade)) return undefined;
  if (o.trade) return o.trade;
  if (card.kind === 'gate') return 'hush';
  const second = hashString(`${card.id}:trade`) % 2 === 1;
  if (o.attr === 'composure') return second ? 'hush' : 'rest';
  if (o.attr === 'attention') return 'dare';
  return second ? 'dare' : 'dig';
}

/** What way `index` needs and pays on this card tonight. */
export function dealOf(card: Pick<EncounterCard, 'id' | 'kind' | 'options'>, index: number, diff: number, storm = false): Deal {
  const extra = storm ? 1 : 0;
  const horror = card.kind === 'horror';
  const gate = card.kind === 'gate';
  if (index === 0) {
    const need = storm ? 1 : diff;
    return { kind: 'sure', need, clues: horror ? 0 : storm ? 1 : gate ? 2 : diff, find: false };
  }
  const trade = tradeOf(card, index);
  if (trade) return { kind: 'trade', need: diff, clues: 0, find: trade === 'dig', trade };
  return { kind: 'bold', need: diff + 1 + extra, clues: horror || gate ? 2 : diff + 2, find: gate };
}

/** Successes way `index` needs. */
export const optionNeed = (card: Pick<EncounterCard, 'id' | 'kind' | 'options'>, index: number, diff: number, storm = false): number => dealOf(card, index, diff, storm).need;

/** What a way costs and pays, on one line: "+3 clues", "−1 Mind · win a find". */
export function dealText(d: Deal, kind: EncounterCard['kind']): string {
  if (d.trade) return `${TRADES[d.trade].price} · win ${TRADES[d.trade].prize}`;
  const clues = d.clues ? `+${d.clues} clue${d.clues === 1 ? '' : 's'}` : '';
  const risk = d.kind === 'bold' ? ` · a miss: Shadow +${BOLD_SHADOW}` : '';
  if (d.find) return `${clues} and a find${risk}`;
  return clues ? `${clues}${risk}` : kind === 'horror' ? 'no harm, no clue' : 'no clue';
}

/** Why a trade cannot be made now, or `null`. */
export function priceBlock(d: Deal, t: Pick<TaleState, 'follower'>, a: Pick<Adventurer, 'mind'>): string | null {
  if ((d.trade === 'dig' || d.trade === 'hush') && a.mind <= 1) return 'your last Mind';
  if (d.trade === 'dare' && t.follower) return 'something follows you already';
  return null;
}

/** The trade's price, before the dice. It never breaks a mind: `priceBlock` shuts that way. */
export function payPrice(s: Step, d: Deal, events: string[]): Step {
  if (d.trade === 'dig' || d.trade === 'hush') {
    events.push('−1 Mind (the price).');
    return { ...s, adventurer: { ...s.adventurer, mind: s.adventurer.mind - 1 } };
  }
  if (d.trade === 'rest') {
    events.push('Shadow +1 (the time it took).');
    return { ...s, tale: { ...s.tale, shadow: s.tale.shadow + 1 } };
  }
  if (d.trade === 'dare') {
    events.push('Something follows you (the price).');
    return { ...s, tale: { ...s.tale, follower: true } };
  }
  return s;
}

/** The trade's prize, on a pass. A find is dealt by `settle`, like any other. */
export function payTrade(s: Step, d: Deal, events: string[]): Step {
  if (d.trade === 'rest') {
    const a = healMind(s.adventurer, REST_MIND);
    const got = a.mind - s.adventurer.mind;
    events.push(got ? `Mind +${got}.` : 'Your Mind was already whole.');
    return { ...s, adventurer: a };
  }
  if (d.trade === 'hush') {
    const got = Math.min(HUSH_SHADOW, s.tale.shadow);
    if (got) events.push(`Shadow −${got}.`);
    return { ...s, tale: { ...s.tale, shadow: s.tale.shadow - got } };
  }
  if (d.trade === 'dare') {
    const mythos = (s.adventurer.mythos ?? 0) + 1;
    events.push(`A Mythos card, free (${mythos} held).`);
    return { ...s, adventurer: { ...s.adventurer, mythos } };
  }
  return s;
}

/* --- The snowstorm ------------------------------------------------------------- */

/** The way that is shelter in a storm: a card's first, a monster's last (flee, or hold where nobody can flee). */
export const shelterOf = (card: Pick<EncounterCard, 'kind' | 'options' | 'foe'>): number => (card.kind === 'monster' ? waysOf(card).length - 1 : 0);

/** Successes a way of a fight needs. An attack lands on any hit, storm or not. */
export function fightNeed(card: Pick<EncounterCard, 'kind' | 'options' | 'foe'>, index: number, diff: number, storm = false): number {
  const way: WayId | undefined = waysOf(card)[index]?.id;
  if (way === 'attack') return 1;
  return storm ? (index === shelterOf(card) ? 1 : diff + 1) : diff;
}

/** What the storm does to this card, in its own words. */
export function stormLine(card: Pick<EncounterCard, 'kind' | 'options' | 'foe'>): string {
  const ways = card.kind === 'monster' ? waysOf(card) : card.options;
  const harder = card.kind === 'monster' ? ways.find((_, i) => i === 1 && i !== shelterOf(card)) : ways[1];
  return `Snowstorm: “${ways[shelterOf(card)]!.label}” is shelter, one success is enough.${harder ? ` “${harder.label}” needs one more.` : ''}`;
}
