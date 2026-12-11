/**
 * The walk's music (BRDC-SOUND-001): a slow drone on 432 Hz — its two low octaves and a
 * breathing fifth — with far bells on 528 and 963 Hz. Synthesized, quiet enough to hear the
 * street over, and played once (Infinite 2026-12-11: *"Soita vain kerran.. ei loopissa"*):
 * it swells, rings {@link BELLS}, and fades out after {@link PIECE_S} seconds.
 */
import { HZ, audioCtx, bell } from './audio.js';

interface Playing {
  master: GainNode;
  oscs: OscillatorNode[];
  timer: ReturnType<typeof setTimeout> | null;
}

let playing: Playing | null = null;

/** The drone's level: under the cues, under the street. */
export const MUSIC_GAIN = 0.05;

/** The piece's length, and its bells: when, and which tone. */
export const PIECE_S = 48;
export const BELLS: readonly (readonly [number, number])[] = [[6, HZ.mend], [16, HZ.sky], [27, HZ.mend], [36, HZ.sky]];

export const musicOn = (): boolean => playing !== null;

/** Play the piece once (after a tap has unlocked sound); a call while it plays does nothing. */
export function startMusic(): void {
  const ctx = audioCtx();
  if (!ctx || playing) return;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, ctx.currentTime);
  master.gain.exponentialRampToValueAtTime(MUSIC_GAIN, ctx.currentTime + 4);
  master.connect(ctx.destination);
  // 108 and 216 Hz (432 ÷ 4, ÷ 2) and a fifth over the lower, each breathing at its own slow rate.
  const voices: [number, number, number][] = [[HZ.ground / 4, 0.6, 0.07], [HZ.ground / 2, 0.35, 0.05], [(HZ.ground / 4) * 1.5, 0.2, 0.031]];
  const oscs: OscillatorNode[] = [];
  for (const [f, level, rate] of voices) {
    const osc = ctx.createOscillator();
    osc.frequency.value = f;
    const g = ctx.createGain();
    g.gain.value = level;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = rate;
    const depth = ctx.createGain();
    depth.gain.value = level * 0.5;
    lfo.connect(depth).connect(g.gain);
    osc.connect(g).connect(master);
    osc.start();
    lfo.start();
    oscs.push(osc, lfo);
  }
  playing = { master, oscs, timer: null };
  for (const [at, f] of BELLS) bell(f, at, 4, 0.5, master);
  // Once through, then it fades away by itself: no loop.
  master.gain.setValueAtTime(MUSIC_GAIN, ctx.currentTime + PIECE_S - 6);
  master.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + PIECE_S);
  oscs.forEach((o) => o.stop(ctx.currentTime + PIECE_S + 0.1));
  playing.timer = setTimeout(() => {
    playing = null;
  }, (PIECE_S + 0.2) * 1000);
}

/** Fade the drone out and stop it. */
export function stopMusic(): void {
  const ctx = audioCtx();
  const p = playing;
  if (!p) return;
  playing = null;
  if (p.timer) clearTimeout(p.timer);
  if (!ctx) return;
  p.master.gain.cancelScheduledValues(ctx.currentTime);
  p.master.gain.setValueAtTime(Math.max(p.master.gain.value, 0.0001), ctx.currentTime);
  p.master.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.5);
  p.oscs.forEach((o) => o.stop(ctx.currentTime + 1.6));
}
