/**
 * The reward is a choice: one of three (BRDC-GROW-001, issue #19).
 *
 * `reward()` still deals the card the dice chose, so a player who never looks keeps a
 * working pack. Beside it the tale offers two others of other kinds; taking one swaps it
 * in, and the pack becomes the player's own deck (Dominion, Slay the Spire). With no room
 * left with you, a new card goes home (`hand.ts`).
 */
import { REWARD_EXCLUDED, healMind, reward } from './adventurer.js';
import { KEEP_CARDS } from './content/keep.js';
import { gain, holds, kindOf, lose } from './hand.js';
import { hashString } from './rng.js';
import type { Adventurer, TaleOffer, TaleState } from './types.js';

/** Two other cards beside the one dealt, each of another kind where it can be. */
export function alternatives(a: Adventurer, gained: string): string[] {
  const own = kindOf(gained);
  const h = hashString(`${gained}:${a.xp}:${a.acts ?? 0}:${a.tales}:${a.items.join()}:${a.skills.join()}:${a.spells.join()}`);
  const out: string[] = [];
  for (const kind of ['item', 'skill', 'spell'] as const) {
    if (kind === own || out.length >= 2) continue;
    const pool = KEEP_CARDS.filter((c) => c.kind === kind && !REWARD_EXCLUDED.has(c.id) && (kind === 'skill' || !holds(a, c.id)));
    if (pool.length) out.push(pool[(h + out.length * 7) % pool.length]!.id);
  }
  if (out.length < 2 && gained !== 'mind') out.push('mind');
  return out;
}

/** Put a card in the pack: with you, or home. */
function add(a: Adventurer, id: string): { adventurer: Adventurer; healed?: number; home?: boolean } {
  if (kindOf(id) !== 'mind') return gain(a, id);
  const next = healMind(a, 1);
  return { adventurer: next, healed: next.mind - a.mind };
}

/** Take back what the offer put in the pack. */
function undo(a: Adventurer, o: TaleOffer): Adventurer {
  const next = kindOf(o.gained) === 'mind' ? { ...a, mind: Math.max(1, a.mind - (o.healed ?? 0)) } : lose(a, o.gained, !!o.home);
  return o.extra ? lose(next, o.extra, !!o.extraHome) : next;
}

/** Deal a reward and set the choice beside it. */
export function grant(tale: TaleState, a: Adventurer, rng: () => number): { tale: TaleState; adventurer: Adventurer; gained: string } {
  const got = reward(a, rng);
  const offer: TaleOffer = { gained: got.gained, others: alternatives(a, got.gained) };
  if (got.home) offer.home = true;
  if (got.extra) offer.extra = got.extra;
  if (got.extraHome) offer.extraHome = true;
  if (got.gained === 'mind') offer.healed = got.adventurer.mind - a.mind;
  return { tale: { ...tale, offer, kept: [...(tale.kept ?? []), got.gained] }, adventurer: got.adventurer, gained: got.gained };
}

/** Swap the dealt card for one of the others; the dealt one joins the others, so it can come back. */
export function takeOffer(t: TaleState, a: Adventurer, id: string): { tale: TaleState; adventurer: Adventurer } {
  const o = t.offer;
  if (!o || !o.others.includes(id)) return { tale: t, adventurer: a };
  const put = add(undo(a, o), id);
  const offer: TaleOffer = { gained: id, others: o.others.map((x) => (x === id ? o.gained : x)) };
  if (put.healed !== undefined) offer.healed = put.healed;
  if (put.home) offer.home = true;
  const kept = [...(t.kept ?? [])];
  const at = kept.lastIndexOf(o.gained);
  if (at >= 0) kept[at] = id;
  return { tale: { ...t, offer, kept }, adventurer: put.adventurer };
}
