/**
 * With you, or at home (BRDC-HAND-002, Infinite 2026-12-26: only so many of your own cards at
 * a time, and *"eri hahmoilla on eri määrä kykyjä"*).
 *
 * `items`, `spells` and `skills` are the hand: what is with you, and so what works. One limit
 * covers all three; it depends on the calling and grows with levels, never past ten. The rest
 * waits in `home`, does nothing, and is never lost.
 *
 * Pure.
 */
import { classOf } from './classes.js';
import { KEEP_CARDS } from './content/keep.js';
import type { Adventurer, KeepKind } from './types.js';

export const HAND_MAX = 10;
export const FIELD = { item: 'items', skill: 'skills', spell: 'spells' } as const;

export const kindOf = (id: string): KeepKind | 'mind' => (id === 'mind' ? 'mind' : KEEP_CARDS.find((c) => c.id === id)?.kind ?? 'item');
const fieldOf = (id: string): (typeof FIELD)[KeepKind] => FIELD[kindOf(id) as KeepKind];

/** How many cards this walker has with them at most: every odd level brings a place. */
export const handLimit = (a: Pick<Adventurer, 'cls' | 'levels'>): number => Math.min(HAND_MAX, classOf(a.cls).hand + Math.floor((a.levels + 1) / 2));
export const handSize = (a: Pick<Adventurer, 'items' | 'skills' | 'spells'>): number => a.items.length + a.spells.length + a.skills.length;
export const handRoom = (a: Adventurer): number => Math.max(0, handLimit(a) - handSize(a));
/** The level that brings the next place, or null at ten. */
export const nextHandLevel = (a: Pick<Adventurer, 'cls' | 'levels'>): number | null =>
  handLimit(a) >= HAND_MAX ? null : a.levels + (a.levels % 2 === 0 ? 1 : 2);

/** Held anywhere: with you or at home. */
export const holds = (a: Adventurer, id: string): boolean => (a[fieldOf(id)] as readonly string[]).includes(id) || (a.home ?? []).includes(id);

export const dropLast = (xs: readonly string[], id: string): string[] => {
  const i = xs.lastIndexOf(id);
  return i < 0 ? [...xs] : [...xs.slice(0, i), ...xs.slice(i + 1)];
};

/** A new card: with you if there is room, home if not. Nothing is pushed out. */
export function gain(a: Adventurer, id: string): { adventurer: Adventurer; home: boolean } {
  if (handRoom(a) < 1) return { adventurer: { ...a, home: [...(a.home ?? []), id] }, home: true };
  const f = fieldOf(id);
  return { adventurer: { ...a, [f]: [...a[f], id] }, home: false };
}

/** Take back a card just gained, from where it went. */
export function lose(a: Adventurer, id: string, fromHome: boolean): Adventurer {
  if (fromHome) return { ...a, home: dropLast(a.home ?? [], id) };
  const f = fieldOf(id);
  return { ...a, [f]: dropLast(a[f], id) };
}

/** Take a card from home, if there is room for it. */
export function takeWith(a: Adventurer, id: string): Adventurer {
  if (!(a.home ?? []).includes(id) || handRoom(a) < 1) return a;
  return gain({ ...a, home: dropLast(a.home ?? [], id) }, id).adventurer;
}

/** Leave a card home. */
export function leaveHome(a: Adventurer, id: string): Adventurer {
  if (!(a[fieldOf(id)] as readonly string[]).includes(id)) return a;
  return { ...lose(a, id, false), home: [...(a.home ?? []), id] };
}

/**
 * The strongest hand out of everything held: your own card and the heirloom first, then items,
 * which work on every test, a spell, and a skill or two. For saves from before the limit, and
 * for the simulator's careful player.
 */
export function bestHand(a: Adventurer): Adventurer {
  const own = classOf(a.cls);
  const all = [...a.items, ...a.spells, ...a.skills, ...(a.home ?? [])];
  const n: Record<KeepKind, number> = { item: 0, spell: 0, skill: 0 };
  const worth = (id: string): number => {
    if (id === own.start || own.alsoStart?.includes(id)) return 9;
    if (id === a.heirloom) return 8;
    const k = kindOf(id) as KeepKind;
    return k === 'item' ? 3 - 0.3 * n.item : k === 'spell' ? (n.spell === 0 ? 2.7 : 1.2 - 0.3 * n.spell) : 1.6 - 0.2 * n.skill;
  };
  const left = [...all];
  const hand: string[] = [];
  while (left.length && hand.length < handLimit(a)) {
    const best = left.reduce((x, y, i) => (worth(y) > worth(left[x]!) ? i : x), 0);
    const [id] = left.splice(best, 1);
    n[kindOf(id!) as KeepKind] += 1;
    hand.push(id!);
  }
  // Each kind keeps the order it was found in.
  const pick = (k: KeepKind): string[] => {
    const want = hand.filter((id) => kindOf(id) === k);
    return all.filter((id) => { const i = want.indexOf(id); if (i < 0) return false; want.splice(i, 1); return true; });
  };
  return { ...a, items: pick('item'), spells: pick('spell'), skills: pick('skill'), home: left };
}
