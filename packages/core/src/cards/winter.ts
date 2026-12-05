/**
 * Winter over the season (BRDC-WINTER-001, issue #4): a field on the season
 * (`Season.overlay`), never a hard-coded calendar. The open → reckoning → sealed round and
 * the Doom clock stay as they are; winter only changes the weather, the sky and the gates.
 *
 * - **Snowstorm.** The day's weather (`weather.ts`, unchanged) with more storms. In a storm
 *   the map sees only your own ground, as in fog, and every card's test needs one more success.
 * - **The aurora.** A six-day cycle from the season's seed and the UTC day — the day
 *   MOON-001 reads, not a new clock. At its height a spell rolls a die more; quiet, a die fewer.
 * - **Frozen gates.** A gate opens frozen and thaws in three days. Frozen, it cannot be
 *   sealed and adds no Doom.
 *
 * Pure.
 */
import { weatherAt, sightRings, type Weather } from '../rules/weather.js';
import { hashString } from './rng.js';

/** Extra snowstorm days on top of the weather's own storms (≈ 12 % → ≈ 20 %). */
export const SNOW_SHARE = 0.1;
export const THAW_MS = 72 * 3_600_000;
/** Legacy is worth more for a winter season (the season's `legacyMult`). */
export const WINTER_LEGACY_MULT = 1.3;
const DAY_MS = 86_400_000;

const utcDay = (now: number): string => new Date(now).toISOString().slice(0, 10);

/** The winter day's weather: the same on every phone, more often a storm. */
export function winterWeather(seed: string, now: number): Weather {
  const base = weatherAt(now);
  if (base === 'storm') return base;
  return hashString(`${seed}:snow:${utcDay(now)}`) / 4_294_967_296 < SNOW_SHARE ? 'storm' : base;
}

/** Rings past your ground the map shows in winter: a snowstorm hides them, as fog does. */
export const winterSight = (w: Weather): number => (w === 'storm' ? 0 : sightRings(w));

/** Successes a card's test needs on top of its own in this weather. */
export const stormDiff = (w: Weather): number => (w === 'storm' ? 1 : 0);

export interface AuroraDay {
  /** 0 … 5: where in its six days the aurora is. */
  day: number;
  name: string;
  /** Dice a spell gains (or loses) today. */
  spell: number;
}

const AURORA: readonly Omit<AuroraDay, 'day'>[] = [
  { name: 'The aurora at its height', spell: 1 },
  { name: 'The aurora fading', spell: 0 },
  { name: 'The aurora gone thin', spell: 0 },
  { name: 'The aurora quiet', spell: -1 },
  { name: 'The aurora stirring', spell: 0 },
  { name: 'The aurora rising', spell: 0 },
];

/** Today's place in the aurora's six days, from the season's seed. */
export function auroraOn(seed: string, now: number): AuroraDay {
  const day = (Math.floor(now / DAY_MS) + (hashString(`${seed}:aurora`) % 6)) % 6;
  return { day, ...AURORA[day]! };
}

/** A frozen gate thaws three days after it opened. */
export const gateThawed = (openedAt: number, now: number): boolean => now - openedAt >= THAW_MS;

/** Only a thawed gate can be sealed, and only a thawed one weighs on the Doom. */
export const gateCounts = (openedAt: number, now: number, winter: boolean): boolean => !winter || gateThawed(openedAt, now);

/** The season's Legacy multiplier: its own field, or 1. */
export const legacyMultOf = (s: { legacyMult?: number }): number => (s.legacyMult && s.legacyMult > 0 ? s.legacyMult : 1);
