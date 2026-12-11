/**
 * The game's sound, synthesized on the spot — no audio files (BRDC-ART-009, BRDC-SOUND-001).
 *
 * Infinite 2026-12-11: *"Tarvitaan 432 528 963 Hz ääniefektejä, musiikkia ja screen readeri
 * (togglettavissa)."* Every cue is built from three tones — 432 Hz (the ground), 528 Hz (the
 * mend) and 963 Hz (the sky) — and their octaves.
 */
export const HZ = { ground: 432, mend: 528, sky: 963 } as const;

let ctx: AudioContext | null = null;

/** The one audio context, once a tap has unlocked it. */
export const audioCtx = (): AudioContext | null => ctx;

/** Call from a tap: phones only let sound start after one. */
export function unlockAudio(): void {
  const C = typeof window === 'undefined' ? undefined : window.AudioContext;
  if (!C) return;
  ctx ??= new C();
  if (ctx.state === 'suspended') void ctx.resume();
}

/** One soft note: a quick swell and a long fade. */
export function note(f: number, at: number, len: number, gain = 0.12, type: OscillatorType = 'sine', out?: AudioNode): void {
  if (!ctx) return;
  const t0 = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + len);
  osc.connect(g).connect(out ?? ctx.destination);
  osc.start(t0);
  osc.stop(t0 + len + 0.05);
}

/** A bell: the tone and a quiet partial above it, for a little shimmer. */
export function bell(f: number, at: number, len: number, gain = 0.08, out?: AudioNode): void {
  note(f, at, len, gain, 'sine', out);
  note(f * 2.01, at, len * 0.6, gain * 0.25, 'sine', out);
}

const buzz = (pattern: number[], on: boolean): void => {
  if (on && typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(pattern);
};

export type Outcome = 'pass' | 'fail' | 'hurt';

/** A test's outcome: ground rising to the mend and the sky for a pass; the ground's low octave for a miss; a dull knock for Mind lost. */
export function outcomeCue(o: Outcome, sound: boolean): void {
  if (!sound || !ctx) return;
  if (o === 'pass') [[HZ.ground, 0], [HZ.mend, 0.1], [HZ.sky, 0.22]].forEach(([f, at]) => note(f!, at!, 0.55, 0.09));
  else if (o === 'fail') [[HZ.ground / 2, 0], [HZ.ground / 2, 0.18]].forEach(([f, at]) => note(f!, at!, 0.5, 0.1, 'triangle'));
  else note(HZ.ground / 4, 0, 0.35, 0.18);
}

/** A card has arrived: a short buzz, and the ground and the mend. */
export function cue(sound: boolean, vibration: boolean): void {
  buzz([60, 40, 60], vibration);
  if (!sound || !ctx) return;
  bell(HZ.ground, 0, 0.6, 0.1);
  bell(HZ.mend, 0.14, 0.7, 0.09);
}

/** A level grown: all three, and the ground's octave between. */
export function growthCue(sound: boolean, vibration: boolean): void {
  buzz([90, 50, 40, 50, 140], vibration);
  if (!sound || !ctx) return;
  [[HZ.ground, 0], [HZ.mend, 0.12], [HZ.ground * 2, 0.26], [HZ.sky, 0.4]].forEach(([f, at]) => bell(f!, at!, 0.8, 0.09));
}

/** An act finished: the mend and the sky together, held. */
export function actCue(sound: boolean): void {
  if (!sound || !ctx) return;
  bell(HZ.mend, 0, 1.6, 0.08);
  bell(HZ.sky, 0.05, 1.8, 0.06);
}

/** The rising dark: the sky, very quiet, slightly off — something far up, listening. */
export function omenCue(sound: boolean): void {
  if (!sound || !ctx) return;
  note(HZ.sky, 0.9, 2.2, 0.025);
  note(HZ.sky * 0.997, 0.95, 2.2, 0.02);
}
