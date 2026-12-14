/**
 * Tila OS, phase B — Ele (BRDC-UI2030-002): play a card without looking for a button. A
 * stroke on the card is read as a gesture: a sideways swipe, or a circle. Buttons stay; this
 * is the way for a cold hand, a glove, or a phone held low while walking.
 *
 * Pure: the recogniser takes the stroke's points and says what it was.
 */
export interface Pt {
  x: number;
  y: number;
  t: number;
}

export type Gesture = 'left' | 'right' | 'circle';

/** A swipe travels at least this far sideways (px) … */
export const SWIPE_MIN = 70;
/** … mostly sideways, and quickly (ms). */
/** Long enough for a slow, gloved stroke (play-test v0.40.0, BRDC-UI2030-004): straightness, not speed, tells a swipe. */
export const SWIPE_MS = 1600;

/**
 * A card settles before it listens (Sammon takomo 9, BRDC-UI2030-003): a stroke that begins
 * within this long of the card changing — the hand still taking the phone out of a pocket —
 * is not read.
 */
export const SETTLE_MS = 500;
export const settled = (strokeAt: number, changedAt: number): boolean => strokeAt - changedAt >= SETTLE_MS;

/** Taught once: until the first swipe is read, the hint on the card moves (`tale-swipe[data-teach]`). */
export const SWIPED_KEY = 'tale-swiped';

export function readStroke(pts: readonly Pt[]): Gesture | null {
  if (pts.length < 2) return null;
  const a = pts[0]!;
  const z = pts[pts.length - 1]!;
  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  const w = Math.max(...xs) - Math.min(...xs);
  const h = Math.max(...ys) - Math.min(...ys);
  let length = 0;
  for (let i = 1; i < pts.length; i++) length += Math.hypot(pts[i]!.x - pts[i - 1]!.x, pts[i]!.y - pts[i - 1]!.y);
  // A circle: round, big enough, and back near where it began.
  const size = Math.max(w, h);
  if (size > 60 && Math.min(w, h) > size * 0.6 && Math.hypot(z.x - a.x, z.y - a.y) < size * 0.35 && length > size * 2.4) return 'circle';
  const dx = z.x - a.x;
  const dy = z.y - a.y;
  // … and fairly straight: an arc is not a swipe.
  if (Math.abs(dx) >= SWIPE_MIN && Math.abs(dy) < Math.abs(dx) * 0.6 && length <= Math.abs(dx) * 1.3 && z.t - a.t <= SWIPE_MS) return dx < 0 ? 'left' : 'right';
  return null;
}

export type WalkKind = 'dog' | 'evening' | 'errand';

/**
 * Rakentuva (BRDC-UI2030-002): "What kind of walk?" — the answer sets the game up for it.
 * The dog walk is slow and glanced at; the long evening is read; the errand stays in a pocket.
 */
export const WALK_KINDS: Readonly<Record<WalkKind, { label: string; note: string; calm: boolean; pocket: boolean; narrator: boolean }>> = {
  dog: { label: 'With the dog', note: 'Calm pace, cards wait in your pocket and are read aloud.', calm: true, pocket: true, narrator: true },
  evening: { label: 'A long evening', note: 'Cards come as you walk, to read on the spot.', calm: false, pocket: false, narrator: false },
  errand: { label: 'On my way somewhere', note: 'Cards stack in your pocket for when you stop.', calm: false, pocket: true, narrator: false },
};
