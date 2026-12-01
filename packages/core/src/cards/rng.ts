/**
 * Deterministic randomness for the card game: a string seed → a stream in [0, 1).
 *
 * Draws are never `Math.random()` (`encounter.ts` rule 1): two walkers on the same street
 * on the same day meet the same card, and a reload does not re-roll it. Dice may use any
 * `rng`; the draw always uses this one.
 */

/** FNV-1a, 32-bit. */
export function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** mulberry32 seeded from a string. */
export function seeded(seed: string): () => number {
  let a = hashString(seed);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick by weight with one draw of `r` in [0, 1). */
export function weighted<T extends string>(weights: Readonly<Record<T, number>>, r: number): T {
  const keys = Object.keys(weights) as T[];
  const total = keys.reduce((s, k) => s + weights[k], 0);
  let x = r * total;
  for (const k of keys) {
    x -= weights[k];
    if (x < 0) return k;
  }
  return keys[keys.length - 1] as T;
}
