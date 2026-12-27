/**
 * A walk ended is a day's tale set down, not told out (BRDC-FAST-007, Infinite 2026-12-27:
 * *"Jos laitan End Walk, niin peli jotenkin tuntuu alkavan alusta"*). The same day's next walk
 * picks it up: the act, its clues, the Shadow, what was used and what was seen. A new day opens
 * the next chapter, and what was set down is gone.
 *
 * What an ended walk paid stays paid (`TaleState.settled`), so a day in five short walks pays
 * the same as a day in one.
 *
 * Pure.
 */
import { isBoss } from './bosses.js';
import { chapterOf } from './story.js';
import type { Adventurer, TaleState } from './types.js';

/** Chapter 7 without its last monster: it is told again, not counted (play-test v0.25.0). */
export const unmetFinale = (t: Pick<TaleState, 'chapter' | 'seen'>): boolean => t.chapter === 7 && !t.seen.some(isBoss);

/**
 * The tale as it waits for the day's next walk, or `null` when it is told for good: the last
 * monster met, or the walker's own story over. `paid`: a Horror was the price of ending it.
 */
export function setDown(t: TaleState, over: boolean, paid: { horror: boolean; clean: boolean }): TaleState | null {
  if (over || t.bossBeaten || (t.chapter === 7 && !unmetFinale(t))) return null;
  const { offer: _offer, xpEarned: _xp, kept: _kept, gathered: _gathered, dealt: _dealt, ...rest } = t;
  return {
    ...rest,
    // A card left on the table is still there; a read outcome is not.
    current: t.current && t.current.phase !== 'result' ? t.current : null,
    horrorThisTale: t.horrorThisTale + (paid.horror ? 1 : 0),
    settled: {
      acts: t.actsDone,
      ...(paid.horror || t.settled?.lost ? { lost: true } : {}), ...(paid.clean || t.settled?.clean ? { clean: true } : {}),
    },
  };
}

/** Does the tale set down go on, if this walker walks on `day`? `free`: test mode, a chapter for every tale. */
export function goesOn(kept: TaleState | null | undefined, a: Adventurer, day: string, free = false): kept is TaleState {
  if (!kept || free || a.ended || kept.cls !== a.cls || kept.id.slice(0, 10) !== day) return false;
  const back = chapterOf(reopened(kept, a));
  return back.n === (kept.chapter ?? back.n) && back.cycle === (kept.cycle ?? 1);
}

/** The tale is open again: it is not counted as told until it ends. */
const reopened = (kept: TaleState, a: Adventurer): Adventurer =>
  ({ ...a, tales: Math.max(0, a.tales - 1), ...(unmetFinale(kept) && a.retold ? { retold: a.retold - 1 } : {}) });

/** Pick it up where it was set down; the next card comes at the walk's own pace, from here. */
export function pickUp(kept: TaleState, a: Adventurer, now: number, distanceM: number): { tale: TaleState; adventurer: Adventurer } {
  return {
    adventurer: reopened(kept, a),
    tale: { ...kept, again: true, lastAt: now, lastDistanceM: distanceM, ...(a.relics?.length ? { relics: [...a.relics] } : {}) },
  };
}
