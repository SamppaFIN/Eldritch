/**
 * The platform (BRDC-PLAT-001): one engine, games on top of it.
 *
 * The engine is what every season shares and no season owns: the map and its hexes (H3),
 * the walked trail and its anti-cheat, terrain, the save (`es3:*`) and the repository.
 * A **game module** is a ruleset plus the features it turns on. Seasons 1–4 are the first
 * four modules; a new game is a fifth entry here and a layer in the app (`docs/PLATFORM.md`).
 *
 * Infinite 2026-12-11: *"Tehdään tästä heksageneraattorin moottorista platformi, minkä
 * päälle voi rakentaa pelejä. Erotellaan eri seasonit, että ihmiset voivat testata näitä
 * neljää eri seasonia."*
 *
 * Pure.
 */
import type { Ruleset } from '../rules/season.js';

/**
 * Everything a module can switch on. The engine's own parts (map, hexes, trail, terrain,
 * save) are not features: every module has them.
 */
export const FEATURES = [
  // Season 1 — the realm on the ground.
  'claim', 'works', 'research', 'wonders', 'temples', 'anomalies',
  // Season 2 — Deep Awakens.
  'citizens', 'lore', 'rite-schools', 'masterworks', 'gates', 'doom', 'reckoning', 'investigator', 'tavern',
  // Season 3 — the Charter and the Mythos round.
  'charter', 'week', 'ambition', 'great-people', 'mysteries', 'eras', 'allies', 'conditions',
  // Season 4 — the card game for walks.
  'tale', 'pocket', 'journal', 'nemesis',
] as const;

export type Feature = (typeof FEATURES)[number];

export interface GameModule {
  /** Stable id: what is saved as the pick and written in `?season=`. */
  id: string;
  /** The season's number in the campaign, for seasons; a new game takes the next free one. */
  n: number;
  name: string;
  /** One line for the picker. */
  tagline: string;
  /** Which rules layer the app mounts: the realm (4X) or the tale (cards). */
  ruleset: Ruleset;
  /** The versions it was played in, for the picker's small print. */
  played: string;
  features: readonly Feature[];
}

const S1: readonly Feature[] = ['claim', 'works', 'research', 'wonders', 'temples', 'anomalies'];
const S2: readonly Feature[] = [...S1, 'citizens', 'lore', 'rite-schools', 'masterworks', 'gates', 'doom', 'reckoning', 'investigator', 'tavern'];
const S3: readonly Feature[] = [...S2, 'charter', 'week', 'ambition', 'great-people', 'mysteries', 'eras', 'allies', 'conditions'];
const S4: readonly Feature[] = ['tale', 'pocket', 'journal', 'nemesis'];

export const MODULES: readonly GameModule[] = [
  { id: 's1', n: 1, name: 'Awakening the Ground', tagline: 'Walk a loop, claim the land inside it, build on it.', ruleset: 'civ', played: 'v0.1–0.6 · Aug–Sep 2026', features: S1 },
  { id: 's2', n: 2, name: 'Deep Awakens', tagline: 'Citizens, the Lore, gates and the shared Doom.', ruleset: 'civ', played: 'v0.7–0.9 · Sep–Oct 2026', features: S2 },
  { id: 's3', n: 3, name: 'The Keeper’s Charter', tagline: 'The full realm: the Charter, the week, allies and the Mythos.', ruleset: 'civ', played: 'v0.10–0.11 · Oct–Nov 2026', features: S3 },
  { id: 's4', n: 4, name: 'The Tale', tagline: 'A card game for your walks. Hexes only map the ground.', ruleset: 'cards', played: 'v0.12– · Dec 2026', features: S4 },
];

export const moduleById = (id: string | null | undefined): GameModule | undefined => MODULES.find((m) => m.id === id);

export const hasFeature = (m: Pick<GameModule, 'features'>, f: Feature): boolean => m.features.includes(f);

/** `?season=1`…`4` (or a module id) names a module; anything else names none. */
export function moduleFromQuery(q: string): GameModule | undefined {
  const v = new URLSearchParams(q).get('season');
  if (!v) return undefined;
  return moduleById(v) ?? MODULES.find((m) => String(m.n) === v);
}

/**
 * The module this device plays: the player's own pick if there is one; otherwise the live
 * season's ruleset, whose newest module it is (cards → Season 4, the realm → Season 3).
 */
export function playedModule(pick: string | null | undefined, live: Ruleset): GameModule {
  const own = moduleById(pick);
  if (own) return own;
  const newest = [...MODULES].reverse().find((m) => m.ruleset === live);
  return newest ?? MODULES[MODULES.length - 1]!;
}
