/**
 * The step shop (BRDC-STEPCOIN-002, Infinite 2026-12-26: a shop where things are bought with
 * steps). Two counters:
 *
 * - **The step counter**, always open from Places: an item, a spell, a skill and a bowl of soup.
 * - **The back shelf** of a shop found on the walk, open to whoever stands at its door or was
 *   dealt its card today: stranger things, a candle for a horror, a fifth off.
 *
 * Four goods each, the same all day, new the next. A cheap thing is a kilometre's walk, a dear
 * one three. Pure: the shelf is drawn from the walker and the day.
 */
import { REWARD_EXCLUDED, healMind, maxMind } from './adventurer.js';
import { KEEP_CARDS } from './content/keep.js';
import { gain, holds } from './hand.js';
import { STRIDE_M } from './pace.js';
import { cardEffect } from './hints.js';
import { hashString } from './rng.js';
import type { Adventurer, KeepKind } from './types.js';

export type Counter = 'street' | 'back';
export interface Good {
  /** A kept card's id, or `soup` / `candle`. */
  id: string;
  kind: KeepKind | 'mind';
  title: string;
  /** What it does, in a few words. */
  what: string;
  price: number;
}

/** In steps: 1,300 is about a kilometre, 3,900 about three. */
export const SHOP_PRICES = { skill: 1300, soup: 1300, spell: 2600, item: 3900, candle: 3900 } as const;
/** The back shelf's share of the price. */
export const BACK_SHARE = 0.8;
export const SOUP_MIND = 3;

const SHELF: Readonly<Record<Counter, readonly (KeepKind | 'soup' | 'candle')[]>> = {
  street: ['item', 'spell', 'skill', 'soup'],
  back: ['item', 'item', 'spell', 'candle'],
};
const TREAT = {
  soup: { title: 'Salmon Soup from the Terminal', what: `Mind +${SOUP_MIND}, now` },
  candle: { title: 'A Candle on the Ice', what: 'one horror card returned' },
} as const;

const today = (a: Adventurer, day: string): NonNullable<Adventurer['shop']> => (a.shop?.day === day ? a.shop : { day, bought: [] });
/** Bought today from either counter. */
export const boughtToday = (a: Adventurer, day: string): readonly string[] => today(a, day).bought;
/** The back shelf was opened to this walker today. */
export const backOpen = (a: Adventurer, day: string): boolean => !!today(a, day).back;
export const openBack = (a: Adventurer, day: string): Adventurer => ({ ...a, shop: { ...today(a, day), back: true } });

/** Four goods, the same all day: a thing already held is not offered, one bought today stays on show. */
export function shelf(a: Adventurer, day: string, counter: Counter): Good[] {
  const bought = boughtToday(a, day);
  const price = (n: number): number => (counter === 'back' ? Math.round((n * BACK_SHARE) / 10) * 10 : n);
  const order = (id: string): number => hashString(`${a.cls}:${a.born ?? ''}:${day}:${counter}:${id}`);
  const out: Good[] = [];
  for (const slot of SHELF[counter]) {
    if (slot === 'soup' || slot === 'candle') {
      out.push({ id: slot, kind: 'mind', ...TREAT[slot], price: price(SHOP_PRICES[slot]) });
      continue;
    }
    // The back shelf's items are the ones that do something besides their die, or know their enemy.
    const pool = KEEP_CARDS.filter((c) => c.kind === slot && !REWARD_EXCLUDED.has(c.id) && !out.some((g) => g.id === c.id)
      && (bought.includes(c.id) || slot === 'skill' || !holds(a, c.id))
      && (slot !== 'item' || counter === 'street' || !!c.vs || cardEffect(c.id).includes(';')));
    const card = [...pool].sort((x, y) => order(x.id) - order(y.id))[0];
    if (card) out.push({ id: card.id, kind: slot, title: card.title, what: cardEffect(card.id), price: price(SHOP_PRICES[slot]) });
  }
  return out;
}

/** Why it cannot be bought now, or null. */
export function shopBlock(a: Adventurer, day: string, g: Good): string | null {
  if (boughtToday(a, day).includes(g.id)) return 'Bought today';
  if (g.id === 'soup' && a.mind >= maxMind(a)) return 'Your Mind is whole';
  if (g.id === 'candle' && !a.horror) return 'No horror card to return';
  const short = g.price - a.steps;
  if (short > 0) return `${short.toLocaleString('en-GB')} steps short · about ${short * STRIDE_M < 1000 ? `${Math.ceil((short * STRIDE_M) / 10) * 10} m` : `${((short * STRIDE_M) / 1000).toFixed(1)} km`}`;
  return null;
}

/** Pay the steps and take it: with you, or home when the hand is full. */
export function buy(a: Adventurer, day: string, counter: Counter, id: string): { adventurer: Adventurer; home?: boolean } | null {
  const g = shelf(a, day, counter).find((x) => x.id === id);
  if (!g || shopBlock(a, day, g) || (counter === 'back' && !backOpen(a, day))) return null;
  const paid: Adventurer = { ...a, steps: a.steps - g.price, shop: { ...today(a, day), bought: [...boughtToday(a, day), id] } };
  if (id === 'soup') return { adventurer: healMind(paid, SOUP_MIND) };
  if (id === 'candle') return { adventurer: { ...paid, horror: paid.horror - 1 } };
  return gain(paid, id);
}
