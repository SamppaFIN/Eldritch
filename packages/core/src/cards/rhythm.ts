/**
 * The day's rhythm (BRDC-GROW-004, issue #22; Pokémon GO): the first walk of a day brings
 * a clue to start with, and walking days in a row make a streak. The streak is gentle — one
 * day off (winter, a cold) does not break it — and every seventh day brings a relic.
 */
import { giveRelic } from './relics.js';
import type { Adventurer } from './types.js';

export const STREAK_WEEK = 7;
/** Days between two walks that still keep the streak: one day off is forgiven. */
export const STREAK_GAP = 2;
/** Dice the first card of a day's first walk gets (BRDC-S4-005 §4: a die, not a free clue). */
export const DAY_DICE = 1;

const DAY_MS = 86_400_000;
export const walkGap = (from: string, to: string): number => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS);

export interface WalkDay {
  adventurer: Adventurer;
  /** The first walk of this local day. */
  firstToday: boolean;
  events: string[];
}

/** Mark a walk on `day`: the streak grows, or starts again after a longer break. */
export function walkDay(a: Adventurer, day: string): WalkDay {
  const s = a.streak;
  if (s?.last === day) return { adventurer: a, firstToday: false, events: [] };
  const gap = s ? walkGap(s.last, day) : Infinity;
  const count = gap >= 1 && gap <= STREAK_GAP ? s!.count + 1 : 1;
  const events: string[] = [];
  let next: Adventurer = { ...a, streak: { count, last: day } };
  if (count % STREAK_WEEK === 0) next = giveRelic(next, events);
  return { adventurer: next, firstToday: true, events };
}

const WEEKDAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
/** A past day in words: "Earlier today", "Yesterday", "On Monday", "12 days ago" (BRDC-LORE-010). */
export function dayWord(day: string, today: string): string {
  const gap = walkGap(day, today);
  if (!Number.isFinite(gap) || gap < 0) return 'Last walk';
  if (gap === 0) return 'Earlier today';
  if (gap === 1) return 'Yesterday';
  return gap < 7 ? `On ${WEEKDAY[new Date(`${day}T00:00:00Z`).getUTCDay()]}` : `${gap} days ago`;
}

/** The streak as dots for the week: ●●●○○○○. */
export const streakDots = (count: number): string => {
  const inWeek = count === 0 ? 0 : ((count - 1) % STREAK_WEEK) + 1;
  return '●'.repeat(inWeek) + '○'.repeat(STREAK_WEEK - inWeek);
};
