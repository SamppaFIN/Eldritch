/**
 * Experience from every card, and a level chosen at night (BRDC-GROW-002, issue #20).
 *
 * A passed test, a finished act, the last monster: each pays experience on the spot, and a
 * lost evening still pays the walk. Nothing is spent mid-walk; between walks the walker
 * chooses what grows — an attribute, or a steadier mind (Arkham LCG: upgrades between
 * scenarios). `levelUp` is kept for old saves and tests.
 */
import { ATTR_CAP, maxMind, xpForNext } from './adventurer.js';
import { nextTalent } from './talents.js';
import { ATTRIBUTES, type Adventurer, type Attribute, type TaleState } from './types.js';

export const XP_TEST = 1;
export const XP_ACT = 3;
export const XP_BOSS = 5;
/** Every walk pays at least this much, won or lost. */
export const XP_NIGHT = 2;
/** A steadier mind: up to this many levels may go to Mind. */
export const MIND_UP_CAP = 3;

/** An attribute, a steadier mind, or the calling's next talent (BRDC-GROW-003). */
export type LevelChoice = Attribute | 'mind' | 'talent';

export interface Earned {
  tale: TaleState;
  adventurer: Adventurer;
}

/** Pay experience now, and count it for the night's card. */
export const earn = (s: Earned, n: number): Earned => ({
  tale: { ...s.tale, xpEarned: (s.tale.xpEarned ?? 0) + n },
  adventurer: { ...s.adventurer, xp: s.adventurer.xp + n },
});

export const canLevel = (a: Adventurer): boolean => !a.ended && a.xp >= xpForNext(a) && levelChoices(a).length > 0;

/** Every point of experience the story has paid, the levels' price included. */
export const xpInAll = (a: Pick<Adventurer, 'xp' | 'levels'>): number =>
  Array.from({ length: a.levels }, (_, i) => xpForNext({ levels: i })).reduce((n, x) => n + x, a.xp);

/** What a level can raise: an attribute under the cap, or the mind. */
export function levelChoices(a: Adventurer): LevelChoice[] {
  const attrs: LevelChoice[] = ATTRIBUTES.filter((k) => a.attrs[k] < ATTR_CAP);
  const talent: LevelChoice[] = nextTalent(a) ? ['talent'] : [];
  return [...talent, ...attrs, ...((a.mindUp ?? 0) < MIND_UP_CAP ? (['mind'] as const) : [])];
}

/** Spend one level's experience on what the walker chose. */
export function raiseLevel(a: Adventurer, choice: LevelChoice): Adventurer {
  if (!canLevel(a) || !levelChoices(a).includes(choice)) return a;
  const spent = { ...a, xp: a.xp - xpForNext(a), levels: a.levels + 1 };
  if (choice === 'talent') {
    const t = nextTalent(a)!;
    return { ...spent, talents: [...(a.talents ?? []), t.id] };
  }
  if (choice === 'mind') return { ...spent, mindUp: (a.mindUp ?? 0) + 1, mind: a.mind + 1 };
  // Composure widens the mind at 3 and 5 (maxMind): the new point comes in full.
  const attrs = { ...a.attrs, [choice]: a.attrs[choice] + 1 };
  return { ...spent, attrs, mind: a.mind + maxMind({ ...a, attrs }) - maxMind(a) };
}
