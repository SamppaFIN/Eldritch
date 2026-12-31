/**
 * Season 4's card game on the phone: what is saved, and the preview switch (BRDC-FAST-001).
 *
 * The preview is behind a flag until the season opens on the Worker with `ruleset: 'cards'`
 * (BRDC-RULESET-001): `?s4` turns it on for this device, `?s4=off` turns it off. Everyone
 * else keeps Season 3 exactly as it is.
 */
import type { QueuedCard } from './pocket.js';
import type { DayRow } from './days.js';
import type { JournalEntry } from './journal.js';
import { load, remove, saveNow, underTheseRules } from '@es3/core';
import type { Adventurer, Chronicle, RouteMemory, TaleState, TalePlace } from '@es3/core';

const FLAG = 'preview-s4';
const ADVENTURER = 'tale-adventurer';
const CURRENT = 'tale-current';
const CHRONICLES = 'tale-chronicles';
const HEIRLOOM = 'tale-heirloom';
const STORY_FOR = 'tale-for';
/** The demo walk keeps its own save: a demo never touches the real story (BRDC-FAST-001). */
export const DEMO_NS = 'demo-';

const search = () => (typeof location === 'undefined' ? '' : location.search);

/** Read `?s4` once, remember it, and answer whether the preview is on. `?s4=demo` counts. */
export function previewOn(q0: string = search()): boolean {
  const q = new URLSearchParams(q0);
  if (q.has('s4')) {
    if (q.get('s4') === 'off') remove(FLAG);
    else saveNow(FLAG, true);
  }
  return load<boolean>(FLAG, false);
}

/** `?s4=demo` opens straight into the demo walk. */
export const demoAsked = (q0: string = search()): boolean => new URLSearchParams(q0).get('s4') === 'demo';

/** A demo starts from nothing: no walker, no tale. */
export function clearDemo(): void {
  for (const k of [ADVENTURER, CURRENT, CHRONICLES, HEIRLOOM]) remove(DEMO_NS + k);
}

export interface SavedTale {
  tale: TaleState | null;
  /** The day's tale, set down when its walk ended: the next walk today goes on with it (BRDC-FAST-007). */
  paused?: TaleState | null;
  /** When the last walk was ended: the next does not begin by itself at once. */
  endedAt?: number | null;
  /** Metres walked since the game started counting, across runs. */
  walkedM: number;
  /** The trail's own run distance last seen, to turn it into a delta. */
  prevDistanceM: number;
  /** The tale's own clock: walking time summed fix to fix, never going back. */
  clockMs: number;
  /** The last fix time seen, to turn it into a delta. */
  prevAt: number;
  /** Res-9 hexes walked this past week: a familiar road deals free Mythos cards (BRDC-FAST-001). */
  memory?: RouteMemory;
  /** Places found on the walk; they stay on the map and deal their own cards (`places.ts`). */
  places?: TalePlace[];
  /** Cards stacked while the phone was in the pocket (`pocket.ts`). */
  queue?: QueuedCard[];
  /** Every card dealt, where, and how it came out (`journal.ts`). */
  journal?: JournalEntry[];
  /** The walking days behind this walker, one row each (`days.ts`); absent in a save from before them. */
  days?: DayRow[];
  /** When the walker last walked, or took a card, in the open tale: hours after it, the night ends the walk (BRDC-FAST-008). */
  seenAt?: number;
  /** Steps the last walker promised and never walked (`credit.ts`): the promise was the player's, so the next one starts with it. */
  owed?: number;
}

/**
 * The rules generation adventurers are made under. Raised when the rules change underneath
 * them — v0.15.0 brought monster fights — so every walker chooses a calling again
 * (Infinite 2026-12-05: *"hahmon valinta olisi pakollinen"*).
 */
export const TALE_GEN = 2;

/** An adventurer from older rules, or from before the six callings, is not loaded: choose again. */
export const loadAdventurer = (ns = ''): Adventurer | null => {
  const a = load<Adventurer | null>(ns + ADVENTURER, null);
  // A walker made before the anchors (v0.12.0) has none visited yet.
  return a && a.cls && a.gen === TALE_GEN ? underTheseRules({ ...a, anchors: a.anchors ?? {} }) : null;
};
export const saveAdventurer = (a: Adventurer | null, ns = ''): void => {
  if (a) saveNow(ns + ADVENTURER, { ...a, gen: TALE_GEN });
  else remove(ns + ADVENTURER);
};
export function loadTale(distanceM: number, at: number, ns = ''): SavedTale {
  const s = load<Partial<SavedTale>>(ns + CURRENT, {});
  return {
    tale: s.tale ?? null, paused: s.paused ?? null, endedAt: s.endedAt ?? null, walkedM: s.walkedM ?? 0, prevDistanceM: s.prevDistanceM ?? distanceM, clockMs: s.clockMs ?? 0, prevAt: s.prevAt ?? at, memory: s.memory ?? {},
    // Cards stacked in the pocket belong to their tale: with no tale, no stack. A walk ended
    // while cards waited left them behind and hid the Begin button (Infinite 2026-12-15).
    places: s.places ?? [], queue: s.tale ? (s.queue ?? []) : [], journal: s.journal ?? [], ...(s.days ? { days: s.days } : {}), ...(s.owed ? { owed: s.owed } : {}), ...(s.seenAt ? { seenAt: s.seenAt } : {}),
  };
}
export const saveTale = (s: SavedTale, ns = ''): void => void saveNow(ns + CURRENT, s);

/** Stories already told (SEASON4-RULES §4), and the item waiting for the next adventurer. */
export const loadChronicles = (ns = ''): Chronicle[] => load<Chronicle[]>(ns + CHRONICLES, []);
export const saveChronicles = (c: readonly Chronicle[], ns = ''): void => void saveNow(ns + CHRONICLES, c);
export const loadHeirloom = (ns = ''): string | null => load<string | null>(ns + HEIRLOOM, null);
export const saveHeirloom = (id: string | null, ns = ''): void => (id ? void saveNow(ns + HEIRLOOM, id) : remove(ns + HEIRLOOM));

/** The cards season this device's story belongs to; a new one starts the story fresh (BRDC-SEASON-009). */
export const loadStoryFor = (): number | null => load<number | null>(STORY_FOR, null);
export const saveStoryFor = (n: number): void => void saveNow(STORY_FOR, n);

/** The local calendar day, for the night's rest. */
export function localDay(t: number): string {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Faster than anyone walks, with room for the demo's ×16 and a fix after a long gap (m/s). */
export const MAX_WALK_MS = 50;
/** Slack for one update with no time between: a fix's own jitter. */
export const JUMP_SLACK_M = 30;

/**
 * Metres walked since the last update. A new run starts its distance at zero; count that as
 * walked, not as a step back. Never more than could be walked in the time between — a
 * reload that restores a run's distance in one jump is not a walk (Infinite 2026-12-11:
 * *"Nyt refresh tuplaa askelmäärän"*).
 */
export function walkedDelta(prev: number, now: number, elapsedMs = Number.POSITIVE_INFINITY): number {
  const d = now >= prev ? now - prev : now;
  return Math.min(d, JUMP_SLACK_M + (Math.max(0, elapsedMs) / 1000) * MAX_WALK_MS);
}

/** A fix earlier than the last one (a new run, a route played back) adds no time. */
export const clockDelta = (prev: number, at: number): number => Math.max(0, at - prev);

/** The cues moved to `features/sound/audio.ts` (BRDC-SOUND-001); re-exported for the callers. */
export { cue, growthCue, outcomeCue, unlockAudio, type Outcome } from '../sound/audio.js';
