/** Talents in play (BRDC-GROW-003, BRDC-S4-005 §3): the next to learn, and each bent rule, once a walk. */
import { TALENTS, TALENT_LEVELS, type Talent, type TalentFx } from './content/talents.js';
import type { Adventurer, TaleState } from './types.js';

export { TALENTS, TALENT_LEVELS, TALENT_RULE, type Talent, type TalentFx } from './content/talents.js';

export const talentOf = (id: string): Talent | undefined => Object.values(TALENTS).flat().find((x) => x.id === id);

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

interface Bent { tale: TaleState; adventurer: Adventurer }

/**
 * Bend a rule once a walk: if the adventurer has a talent for `fx` and has not used it this
 * tale, mark it used, say so, and return true.
 */
export function once<S extends Bent>(s: S, fx: TalentFx, events: string[]): { s: S; fired: boolean } {
  const t = (s.adventurer.talents ?? []).map(talentOf).find((x) => x?.fx === fx);
  if (!t || (s.tale.talentsUsed ?? []).includes(fx)) return { s, fired: false };
  events.push(`${t.name}: ${t.rule.replace(/^Once a walk, /, '').toLowerCase()}.`);
  return { s: { ...s, tale: { ...s.tale, talentsUsed: [...(s.tale.talentsUsed ?? []), fx] } }, fired: true };
}
