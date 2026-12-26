/** A tale opens (BRDC-FAST-001): its prelude, the class's marks, the day's first clue and relics. */
import { hasWeakness, type ClassId } from './classes.js';
import { PRELUDES, RECKONING_PRELUDE } from './content/keep.js';
import { seeded } from './rng.js';

import type { TaleState, ToneZone } from './types.js';

export interface BeginInput {
  cls: ClassId;
  seed: string;
  day: string;
  zone: ToneZone;
  fast: boolean;
  now: number;
  distanceM: number;
  /** Tales told before this one: two tales begun without a step between them still differ (BRDC-SIM-004). */
  told?: number;
  /** Dice the aurora gives spells today (winter only). */
  aurora?: number;
  /** The season is in its Reckoning. */
  reckoning?: boolean;
  /** Relics the adventurer carries in (`relics.ts`). */
  relics?: readonly string[];
  /** The day's first walk starts with a clue (`rhythm.ts`). */
  firstToday?: boolean;
  /** A second walk on the same day, in the day's own chapter (`story.ts`). */
  again?: boolean;
  /** The campaign's chapter (1–7) and round (BRDC-S4-005 §2). */
  chapter?: number;
  cycle?: number;
  /** This round's last monster (`nemesis.ts`). */
  nemesis?: string;
  /** News for the prelude: a relic from the streak. */
  news?: readonly string[];
}

export function beginTale(i: BeginInput): TaleState {
  const preludes = PRELUDES.filter((p) => p.zone === i.zone);
  const pool = preludes.length ? preludes : PRELUDES;
  const prelude = i.reckoning ? RECKONING_PRELUDE : pool[Math.floor(seeded(`${i.seed}:${i.day}:${i.now}:${i.told ?? 0}:prelude`)() * pool.length)]!;
  return {
    ...(i.aurora ? { aurora: i.aurora } : {}), ...(i.reckoning ? { reckoning: true } : {}),
    ...(i.relics?.length ? { relics: [...i.relics] } : {}), ...(i.firstToday ? { firstToday: true } : {}), ...(i.again ? { again: true } : {}), ...(i.news?.length ? { news: [...i.news] } : {}), ...(i.chapter ? { chapter: i.chapter } : {}), ...(i.nemesis ? { nemesis: i.nemesis } : {}), ...(i.cycle && i.cycle > 1 ? { cycle: i.cycle } : {}),
    id: `${i.day}:${i.now}${i.told ? `:${i.told}` : ''}`, cls: i.cls, abilityUsed: false, wardUsed: false, seed: i.seed, zone: i.zone, fast: i.fast,
    startedAt: i.now, startDistanceM: i.distanceM, prelude: prelude.id,
    shadow: hasWeakness(i.cls, 'overdue') ? 1 : 0, agendas: 0, clues: 0, actsDone: 0, encounters: 0, streak: 0,
    follower: false, wounds: {}, spellUsed: false, horrorThisTale: 0,
    lastAt: i.now, lastDistanceM: i.distanceM, seen: [], current: null,
  };
}
