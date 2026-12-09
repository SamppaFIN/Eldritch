/** Talents in play (BRDC-GROW-003): what the learned ones add, and the next to learn. */
import { TALENTS, TALENT_LEVELS, type Talent } from './content/talents.js';
import type { Adventurer, Attribute, TaleEncounterKind } from './types.js';

export { TALENTS, TALENT_LEVELS, type Talent } from './content/talents.js';

export const talentOf = (id: string): Talent | undefined => Object.values(TALENTS).flat().find((x) => x.id === id);
const learned = (a: Pick<Adventurer, 'talents'>): Talent[] => (a.talents ?? []).map(talentOf).filter((x) => x !== undefined);

/** The calling's next talent, once the level it opens at is the one being chosen. */
export function nextTalent(a: Pick<Adventurer, 'cls' | 'talents' | 'levels'>): Talent | null {
  const n = a.talents?.length ?? 0;
  const t = TALENTS[a.cls][n];
  return t && a.levels + 1 >= TALENT_LEVELS[n]! ? t : null;
}

/** The calling's next talent and the level that opens it, for the Character view. */
export function comingTalent(a: Pick<Adventurer, 'cls' | 'talents'>): { talent: Talent; level: number } | null {
  const n = a.talents?.length ?? 0;
  const t = TALENTS[a.cls][n];
  return t ? { talent: t, level: TALENT_LEVELS[n]! } : null;
}

export const talentDice = (a: Pick<Adventurer, 'talents'>, kind: TaleEncounterKind, attr: Attribute): number =>
  learned(a).filter((x) => 'dice' in x.fx && (x.fx.dice.vs === kind || x.fx.dice.attr === attr)).length;
export const talentClues = (a: Pick<Adventurer, 'talents'>, kind: TaleEncounterKind): number =>
  learned(a).filter((x) => 'clue' in x.fx && x.fx.clue === kind).length;
export const talentMind = (a: Pick<Adventurer, 'talents'>): number => learned(a).filter((x) => 'mind' in x.fx).length;
