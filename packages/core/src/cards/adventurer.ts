/**
 * The adventurer: a name, three attributes, a mind that breaks in three steps (BRDC-ADVENTURER-001,
 * `files/SEASON4-RULES.md` §1, §4, §5).
 *
 * Pure. Randomness comes in as `rng`.
 */
import { KEEP_CARDS, MADNESS } from './content/keep.js';
import { CLASSES, classOf, hasWeakness, type ClassId } from './classes.js';
import { bestHand, gain, handLimit, handSize, holds } from './hand.js';
import { ATTRIBUTES, type Adventurer, type Attribute, type KeepCard } from './types.js';

export const ATTR_POINTS = 6;
export const ATTR_MIN = 1;
export const ATTR_START_MAX = 4;
export const ATTR_CAP = 5;
/**
 * How hard the story is (BRDC-BALANCE-001), measured with `pnpm sim:tale`: a careful player with
 * eight cards an evening wins well over half of them, and about half of all walkers do not see
 * the seventh chapter told.
 */
export const MIND_BASE = 3;
/** A broken mind comes back to a third of itself. */
export const MIND_BACK = 1 / 3;
export const OVERNIGHT_MIND = 2;
export const HORROR_FLIP = 2;
export const INSANITY_END = 3;
/** Every card pays now (BRDC-GROW-002): about a level a walk at first, slower after. */
export const XP_FIRST = 12;
export const XP_STEP = 8;

/** Why a build is not allowed, or null. */
export function buildProblem(attrs: Record<Attribute, number>): string | null {
  const sum = ATTRIBUTES.reduce((s, a) => s + attrs[a], 0);
  if (ATTRIBUTES.some((a) => !Number.isInteger(attrs[a]) || attrs[a] < ATTR_MIN || attrs[a] > ATTR_START_MAX)) {
    return `Each attribute is ${ATTR_MIN}–${ATTR_START_MAX}.`;
  }
  if (sum !== ATTR_POINTS) return `Share exactly ${ATTR_POINTS} points (now ${sum}).`;
  return null;
}

/**
 * Composure widens the mind at 1, 3 and 5. One for one, a calling of Composure 1 died four times
 * as often as one of 3 (measured, BRDC-BALANCE-001).
 */
export const maxMind = (a: Pick<Adventurer, 'attrs' | 'cls' | 'mindUp'>): number =>
  MIND_BASE + Math.floor((a.attrs.composure + 1) / 2) + (a.mindUp ?? 0) - (hasWeakness(a.cls, 'night-shift') ? 1 : 0);

/** A new adventurer; `heirloom` is the item the last one passed down (SEASON4-RULES §4). */
export function createAdventurer(name: string, cls: ClassId, day: string, heirloom?: string): Adventurer {
  const def = classOf(cls);
  const problem = buildProblem(def.attrs);
  if (problem) throw new Error(problem);
  const start = KEEP_CARDS.find((c) => c.id === def.start);
  const trimmed = name.trim() || def.name;
  const base = { cls, attrs: { ...def.attrs } };
  const handed = heirloom && keepCard(heirloom)?.kind === 'item' ? heirloom : undefined;
  const items = [...new Set([...(start?.kind === 'item' ? [start.id] : []), ...(handed ? [handed] : [])])];
  return {
    name: trimmed.slice(0, 32),
    ...base,
    mind: maxMind(base),
    horror: 0,
    insanity: 0,
    madness: [],
    items,
    ...(handed ? { heirloom: handed } : {}),
    born: day,
    acts: 0,
    mythos: 0,
    skills: start?.kind === 'skill' ? [start.id] : [],
    spells: [...(start?.kind === 'spell' ? [start.id] : []), ...(def.alsoStart ?? [])],
    xp: 0,
    levels: 0,
    steps: 0,
    restDay: day,
    tales: 0,
    ended: false,
    anchors: {},
  };
}

const keepCard = (id: string): KeepCard | undefined => KEEP_CARDS.find((c) => c.id === id);

/** Dice for a test before the moment's extras (skill, spell, mythos, pity, wound). */
export function baseDice(a: Adventurer, attr: Attribute): number {
  const fromItems = a.items.filter((id) => keepCard(id)?.attr === attr).length;
  // Items that help against a kind of card count in the tale, where the card is known.
  return a.attrs[attr] + 1 + fromItems;
}

export interface MindChange {
  adventurer: Adventurer;
  /** The mind broke at least once: a horror card went face down. */
  broke: boolean;
  /** The horrors turned over: the madness card that stayed. */
  madness?: string;
}

/** A horror card face down; `HORROR_FLIP` turn over together and one stays as madness. */
export function gainHorror(a: Adventurer, rng: () => number): MindChange {
  const horror = a.horror + 1;
  if (horror < HORROR_FLIP) return { adventurer: { ...a, horror }, broke: true };
  const left = MADNESS.filter((m) => !a.madness.includes(m.id));
  const pool = left.length ? left : MADNESS;
  const card = pool[Math.floor(rng() * pool.length)] ?? MADNESS[0]!;
  const insanity = a.insanity + 1;
  return {
    adventurer: { ...a, horror: 0, insanity, madness: [...a.madness, card.id], ended: insanity >= INSANITY_END },
    broke: true,
    madness: card.id,
  };
}

/**
 * Lose mind. At zero it breaks — a horror card, and the mind comes back to a third — but
 * the walk always goes on. `allowHorror` is false once the walk has had its two.
 */
export function loseMind(a: Adventurer, n: number, rng: () => number, allowHorror = true): MindChange {
  if (n <= 0 || a.ended) return { adventurer: a, broke: false };
  const mind = a.mind - n;
  if (mind > 0) return { adventurer: { ...a, mind }, broke: false };
  if (!allowHorror) return { adventurer: { ...a, mind: 1 }, broke: false };
  const changed = gainHorror({ ...a, mind: Math.ceil(maxMind(a) * MIND_BACK) }, rng);
  return changed;
}

/** A walker saved under gentler rules keeps the story: never over the edge just by loading it. */
export function underTheseRules(a0: Adventurer): Adventurer {
  if (a0.ended) return a0;
  // A pack from before the hand had a limit: the best of it with you, the rest at home.
  const a = handSize(a0) > handLimit(a0) ? bestHand(a0) : a0;
  const mind = Math.min(a.mind, maxMind(a));
  const horror = Math.min(a.horror, HORROR_FLIP - 1);
  const insanity = Math.min(a.insanity, INSANITY_END - 1);
  return mind === a.mind && horror === a.horror && insanity === a.insanity ? a : { ...a, mind, horror, insanity };
}

export const healMind = (a: Adventurer, n: number): Adventurer => ({ ...a, mind: Math.min(maxMind(a), a.mind + n) });

/** The night's rest, once per calendar day. Horror and insanity never heal. */
export function rest(a: Adventurer, day: string): Adventurer {
  if (day === a.restDay) return a;
  const slept = healMind(a, OVERNIGHT_MIND - (hasWeakness(a.cls, 'insomnia') ? 1 : 0));
  return { ...slept, restDay: day, rested: { day, mind: slept.mind - a.mind } };
}

export interface Reward {
  adventurer: Adventurer;
  /** A kept card's id, or 'mind' for a point of mind back. */
  gained: string;
  /** There was no room with you: it went home. */
  home?: boolean;
  /** A spell that came with the card (the old book). */
  extra?: string;
  extraHome?: boolean;
}

/** A find, a finished act, a won tale: 40 % skill, 30 % item, 15 % spell, 15 % mind. */
// A calling's starting card, and what a landmark promises, are never a random find.
export const REWARD_EXCLUDED: ReadonlySet<string> = new Set([...CLASSES.map((c) => c.start), 'grug-trinket', 'counting-staff', 'wisdom-stone']);

export function reward(a: Adventurer, rng: () => number): Reward {
  const r = rng();
  const pick = (kind: KeepCard['kind']): string | null => {
    // A calling's own starting card stays with that calling: a Librarian never finds Mara's
    // crowbar on a birch (re-test 2026-12-05, finding 4).
    const pool = KEEP_CARDS.filter((c) => c.kind === kind && !REWARD_EXCLUDED.has(c.id) && (kind === 'skill' || !holds(a, c.id)));
    return pool.length ? pool[Math.floor(rng() * pool.length)]!.id : null;
  };
  const kinds: KeepCard['kind'][] = r < 0.4 ? ['skill'] : r < 0.7 ? ['item', 'spell'] : r < 0.85 ? ['spell'] : [];
  for (const kind of kinds) {
    const id = pick(kind);
    if (!id) continue;
    const got = gain(a, id);
    const out: Reward = { adventurer: got.adventurer, gained: id, ...(got.home ? { home: true } : {}) };
    // The old book "gives one random spell" (design plan, ESINEET).
    const book = id === 'old-book' ? pick('spell') : null;
    if (!book) return out;
    const more = gain(got.adventurer, book);
    return { ...out, adventurer: more.adventurer, extra: book, ...(more.home ? { extraHome: true } : {}) };
  }
  return { adventurer: healMind(a, 1), gained: 'mind' };
}

export const xpForNext = (a: Pick<Adventurer, 'levels'>): number => XP_FIRST + XP_STEP * a.levels;

/** Spend experience: each level raises the lowest attribute under the cap. */
export function levelUp(a: Adventurer): Adventurer {
  let next = a;
  while (next.xp >= xpForNext(next)) {
    const open = ATTRIBUTES.filter((k) => next.attrs[k] < ATTR_CAP);
    if (!open.length) return next;
    const lowest = open.reduce((lo, k) => (next.attrs[k] < next.attrs[lo] ? k : lo), open[0]!);
    next = {
      ...next,
      xp: next.xp - xpForNext(next),
      levels: next.levels + 1,
      attrs: { ...next.attrs, [lowest]: next.attrs[lowest] + 1 },
    };
  }
  return next;
}
