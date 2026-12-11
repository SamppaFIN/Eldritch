/**
 * Season 4's card game on the phone: what is saved, and the preview switch (BRDC-FAST-001).
 *
 * The preview is behind a flag until the season opens on the Worker with `ruleset: 'cards'`
 * (BRDC-RULESET-001): `?s4` turns it on for this device, `?s4=off` turns it off. Everyone
 * else keeps Season 3 exactly as it is.
 */
import type { QueuedCard } from './pocket.js';
import type { JournalEntry } from './journal.js';
import { load, remove, saveNow } from '@es3/core';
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
  return a && a.cls && a.gen === TALE_GEN ? { ...a, anchors: a.anchors ?? {} } : null;
};
export const saveAdventurer = (a: Adventurer | null, ns = ''): void => {
  if (a) saveNow(ns + ADVENTURER, { ...a, gen: TALE_GEN });
  else remove(ns + ADVENTURER);
};
export function loadTale(distanceM: number, at: number, ns = ''): SavedTale {
  const s = load<Partial<SavedTale>>(ns + CURRENT, {});
  return {
    tale: s.tale ?? null, walkedM: s.walkedM ?? 0, prevDistanceM: s.prevDistanceM ?? distanceM, clockMs: s.clockMs ?? 0, prevAt: s.prevAt ?? at, memory: s.memory ?? {},
    places: s.places ?? [], queue: s.queue ?? [], journal: s.journal ?? [],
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

/** A new run starts its distance at zero; count that as walked, not as a step back. */
export const walkedDelta = (prev: number, now: number): number => (now >= prev ? now - prev : now);

/** A fix earlier than the last one (a new run, a route played back) adds no time. */
export const clockDelta = (prev: number, at: number): number => Math.max(0, at - prev);

let audio: AudioContext | null = null;

/** Call from a tap: phones only let sound start after one. */
export function unlockAudio(): void {
  const C = typeof window === 'undefined' ? undefined : window.AudioContext;
  if (!C) return;
  audio ??= new C();
  if (audio.state === 'suspended') void audio.resume();
}

/** One soft synthesized note: no audio files (BRDC-ART-009). */
function note(f: number, at: number, len: number, gain = 0.12, type: OscillatorType = 'sine'): void {
  if (!audio) return;
  const t0 = audio.currentTime + at;
  const osc = audio.createOscillator();
  const g = audio.createGain();
  osc.type = type;
  osc.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + len);
  osc.connect(g).connect(audio.destination);
  osc.start(t0);
  osc.stop(t0 + len + 0.05);
}

export type Outcome = 'pass' | 'fail' | 'hurt';

/** A test's outcome: a rising third for a pass, a low falling pair for a fail, a dull knock for Mind lost. */
export function outcomeCue(o: Outcome, sound: boolean): void {
  if (!sound || !audio) return;
  if (o === 'pass') [[432, 0], [544, 0.1], [648, 0.2]].forEach(([f, at]) => note(f!, at!, 0.5, 0.1));
  else if (o === 'fail') [[216, 0], [192, 0.16]].forEach(([f, at]) => note(f!, at!, 0.55, 0.1, 'triangle'));
  else note(96, 0, 0.35, 0.18, 'sine');
}

/** A card has arrived: a short buzz and two soft notes (432 and 648 Hz, a fifth). */
export function cue(sound: boolean, vibration: boolean): void {
  if (vibration && typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate([60, 40, 60]);
  if (!sound || !audio) return;
  const t0 = audio.currentTime;
  for (const [f, at] of [[432, 0], [648, 0.12]] as const) {
    const osc = audio.createOscillator();
    const g = audio.createGain();
    osc.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t0 + at);
    g.gain.exponentialRampToValueAtTime(0.12, t0 + at + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + 0.6);
    osc.connect(g).connect(audio.destination);
    osc.start(t0 + at);
    osc.stop(t0 + at + 0.65);
  }
}

/** A level grown: a rising arpeggio and a long-short-long buzz (BRDC-GROW-006). */
export function growthCue(sound: boolean, vibration: boolean): void {
  if (vibration && typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate([90, 50, 40, 50, 140]);
  if (!sound || !audio) return;
  [[432, 0], [544, 0.12], [648, 0.24], [864, 0.38]].forEach(([f, at]) => note(f!, at!, 0.7, 0.11));
}
