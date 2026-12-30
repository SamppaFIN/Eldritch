/**
 * Fast mode's pace, steps as coin, and the tone of a place (BRDC-FAST-001,
 * BRDC-STEPCOIN-001, BRDC-ROUTESEED-001). Numbers are the playtested ones
 * (`files/SEASON4-RULES.md` §3, §8).
 */
import type { ToneZone } from './types.js';

export const FIRST_AFTER_MS = 60_000;
export const FIRST_AFTER_M = 50;
export const PACE_MS = 165_000; // 2¾ min
export const PACE_M = 130;
/** The *calm pace* setting, for walkers under ~2.8 km/h. */
export const PACE_M_CALM = 80;
/** A window walked this far outpaces a Follower — about 5 km/h over 2¾ min, brisk, never a run. */
export const OUTWALK_M = 230;
/** The Surveyor's Pace Count (classes.ts). */
export const OUTWALK_M_SURVEYOR = 150;

export const STRIDE_M = 0.75;
export const MYTHOS_STEPS = 500;
export const FAST_MYTHOS_MULT = 1.5;

/** Steps for a stretch of accepted GPS distance; one function, so the APK's pedometer can replace it. */
export const stepsFor = (metres: number): number => Math.max(0, Math.round(metres / STRIDE_M));

/** How far a number of steps is, in words: `380 m`, `2.9 km`. */
export const walkOf = (steps: number): string => {
  const m = steps * STRIDE_M;
  return m < 1000 ? `${Math.ceil(m / 10) * 10} m` : `${(m / 1000).toFixed(1)} km`;
};

export const mythosCost = (fast: boolean): number => Math.round(MYTHOS_STEPS * (fast ? FAST_MYTHOS_MULT : 1));

export interface PaceInput {
  encounters: number;
  startedAt: number;
  startDistanceM: number;
  lastAt: number;
  lastDistanceM: number;
}

/** Is the next card due? Standing still never brings one. */
export function encounterDue(t: PaceInput, now: number, distanceM: number, calm = false): boolean {
  if (t.encounters === 0) return now - t.startedAt >= FIRST_AFTER_MS && distanceM - t.startDistanceM >= FIRST_AFTER_M;
  return now - t.lastAt >= PACE_MS && distanceM - t.lastDistanceM >= (calm ? PACE_M_CALM : PACE_M);
}

/** The latitude band that tunes the deck. */
/** How far off the next card is: time and metres still to go, and the share already behind. */
export interface UntilNext {
  ms: number;
  m: number;
  /** 0 … 1: the slower of the two clocks — a card needs both. */
  share: number;
}

export function untilNext(t: PaceInput, now: number, distanceM: number, calm = false): UntilNext {
  const first = t.encounters === 0;
  const needMs = first ? FIRST_AFTER_MS : PACE_MS;
  const needM = first ? FIRST_AFTER_M : calm ? PACE_M_CALM : PACE_M;
  const doneMs = now - (first ? t.startedAt : t.lastAt);
  const doneM = distanceM - (first ? t.startDistanceM : t.lastDistanceM);
  const clamp = (x: number) => Math.max(0, Math.min(1, x));
  return { ms: Math.max(0, needMs - doneMs), m: Math.max(0, needM - doneM), share: Math.min(clamp(doneMs / needMs), clamp(doneM / needM)) };
}

export function toneZone(lat: number): ToneZone {
  if (lat >= 66.5) return 'arctic';
  if (lat >= 55) return 'northern';
  if (lat >= 23.5) return 'temperate';
  if (lat > -23.5) return 'tropical';
  return 'southern';
}

/** The share of hard cards: 40 % at the season's start, 85 % when the Doom is full. */
export const hardShare = (doom: number): number => 0.4 + 0.45 * Math.min(1, Math.max(0, doom) / 13);
