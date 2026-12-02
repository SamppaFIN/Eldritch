/**
 * Season 4's card game on the phone: what is saved, and the preview switch (BRDC-FAST-001).
 *
 * The preview is behind a flag until the season opens on the Worker with `ruleset: 'cards'`
 * (BRDC-RULESET-001): `?s4` turns it on for this device, `?s4=off` turns it off. Everyone
 * else keeps Season 3 exactly as it is.
 */
import { load, remove, saveNow } from '@es3/core';
import type { Adventurer, TaleState } from '@es3/core';

const FLAG = 'preview-s4';
const ADVENTURER = 'tale-adventurer';
const CURRENT = 'tale-current';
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
  remove(DEMO_NS + ADVENTURER);
  remove(DEMO_NS + CURRENT);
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
}

/** A preview adventurer from before the six callings has no class: start again. */
export const loadAdventurer = (ns = ''): Adventurer | null => {
  const a = load<Adventurer | null>(ns + ADVENTURER, null);
  // A walker made before the anchors (v0.12.0) has none visited yet.
  return a && a.cls ? { ...a, anchors: a.anchors ?? {} } : null;
};
export const saveAdventurer = (a: Adventurer | null, ns = ''): void => {
  if (a) saveNow(ns + ADVENTURER, a);
  else remove(ns + ADVENTURER);
};
export function loadTale(distanceM: number, at: number, ns = ''): SavedTale {
  const s = load<Partial<SavedTale>>(ns + CURRENT, {});
  return { tale: s.tale ?? null, walkedM: s.walkedM ?? 0, prevDistanceM: s.prevDistanceM ?? distanceM, clockMs: s.clockMs ?? 0, prevAt: s.prevAt ?? at };
}
export const saveTale = (s: SavedTale, ns = ''): void => void saveNow(ns + CURRENT, s);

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
