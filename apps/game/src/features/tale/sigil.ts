/**
 * Every card draws its own figure from a formula (BRDC-ART-009, Claude Design: Korttiperhe).
 *
 * A kind of card has a kind of curve: the flower of life for a prelude, a Lissajous figure
 * (the walked route) for a scene, an epitrochoid for a monster, the sunflower's golden
 * angle for horror, a star polygon for a find, a golden spiral for a landmark, aurora
 * curtains for a frozen window, Metatron's cube for the epilogue. The card's id seeds the
 * phase, so no two cards draw quite the same figure, and the same card always draws its own.
 * Pure: a 200 × 200 SVG path, nothing else.
 */
import { hashString, seeded } from '@es3/core';

type Pt = readonly [number, number];
const f = (n: number) => Math.round(n * 10) / 10;
const line = (pts: readonly Pt[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${f(p[0])} ${f(p[1])}`).join('');
const circ = (cx: number, cy: number, r: number) =>
  `M${f(cx - r)} ${f(cy)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0`;

function fit(pts: readonly Pt[], size: number): Pt[] {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of pts) {
    x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
  }
  const s = size / Math.max(x1 - x0, y1 - y0);
  return pts.map(([x, y]) => [100 + (x - (x0 + x1) / 2) * s, 100 + (y - (y0 + y1) / 2) * s]);
}

/** Nineteen circles on a hex lattice inside one more. */
function flower(r: () => number): string {
  const rr = 21 + r() * 3;
  const out = [circ(100, 100, rr * 3.05)];
  for (let q = -2; q <= 2; q++) {
    for (let s = -2; s <= 2; s++) {
      if (Math.max(Math.abs(q), Math.abs(s), Math.abs(-q - s)) > 2) continue;
      out.push(circ(100 + rr * (q + s / 2), 100 + (rr * s * Math.sqrt(3)) / 2, rr));
    }
  }
  return out.join('');
}

/** x = sin(3t + δ), y = sin(2t). */
function lissajous(r: () => number): string {
  const d = r() * Math.PI;
  const pts: Pt[] = [];
  for (let i = 0; i <= 360; i++) {
    const t = (i / 360) * Math.PI * 2;
    pts.push([100 + 78 * Math.sin(3 * t + d), 100 + 78 * Math.sin(2 * t)]);
  }
  return line(pts) + circ(100, 100, 6);
}

/** R = 7, r = 3, the pen's distance from the seed. */
function epitrochoid(r: () => number): string {
  const R = 7, k = 3, d = 5 + r() * 2;
  const pts: Pt[] = [];
  for (let i = 0; i <= 720; i++) {
    const t = (i / 720) * Math.PI * 2 * k;
    pts.push([(R + k) * Math.cos(t) - d * Math.cos(((R + k) / k) * t), (R + k) * Math.sin(t) - d * Math.sin(((R + k) / k) * t)]);
  }
  return line(fit(pts, 160));
}

/** Seeds of a sunflower, 137.508° apart. */
function phyllotaxis(r: () => number, n: number): string {
  const off = r() * 6;
  const out: string[] = [];
  for (let i = 1; i <= n; i++) {
    const a = i * 2.39996323 + off, rr = 5.6 * Math.sqrt(i);
    out.push(circ(100 + rr * Math.cos(a), 100 + rr * Math.sin(a), 0.7 + i / 260));
  }
  return out.join('');
}

/** The star polygon {n/k} in its ring. */
function star(r: () => number, n: number, k: number, rOut: number): string {
  const rot = r() * Math.PI * 2;
  const P: Pt[] = Array.from({ length: n }, (_, i) => [100 + rOut * Math.cos(rot + (i / n) * Math.PI * 2), 100 + rOut * Math.sin(rot + (i / n) * Math.PI * 2)]);
  const seq: Pt[] = [];
  for (let i = 0, j = 0; i <= n; i++, j = (j + k) % n) seq.push(P[j]!);
  return line(seq) + circ(100, 100, rOut + 8) + circ(100, 100, rOut * 0.32);
}

/** r = φ^(θ / (π/2)). */
function golden(r: () => number): string {
  const phi = (1 + Math.sqrt(5)) / 2, rot = Math.floor(r() * 4) * (Math.PI / 2);
  const pts: Pt[] = [];
  for (let i = 0; i <= 400; i++) {
    const th = (i / 400) * Math.PI * 5, rr = phi ** (th / (Math.PI / 2));
    pts.push([rr * Math.cos(th + rot), rr * Math.sin(th + rot)]);
  }
  const fitted = fit(pts, 168);
  return line(fitted) + circ(fitted[0]![0], fitted[0]![1], 2.2);
}

/** Three curtains of rays hanging from two waves. */
function aurora(r: () => number): string {
  let d = '';
  for (let c = 0; c < 3; c++) {
    const ph = r() * 6, base = 62 + c * 22;
    for (let x = 14; x <= 186; x += 3.2) {
      const y = base + 13 * Math.sin(0.045 * x + ph) + 6 * Math.sin(0.13 * x - ph * 0.7);
      d += `M${f(x)} ${f(y)}v${f((14 + 46 * r() ** 1.6) * (1 - c * 0.22))}`;
    }
  }
  return d;
}

/** A Clifford attractor, dot by dot. */
function clifford(r: () => number): string {
  const a = -1.7 + r() * 0.12, b = 1.3, c = -0.1, dd = -1.21;
  const pts: Pt[] = [];
  let x = 0.1, y = 0.1;
  for (let i = 0; i < 1800; i++) {
    [x, y] = [Math.sin(a * y) + c * Math.cos(a * x), Math.sin(b * x) + dd * Math.cos(b * y)];
    if (i > 20) pts.push([x, y]);
  }
  return fit(pts, 168).map((p) => `M${f(p[0])} ${f(p[1])}h0.6`).join('');
}

/** Thirteen centres and every line between them. */
function metatron(r: () => number): string {
  const rr = 34, rot = r() * (Math.PI / 3);
  const C: Pt[] = [[100, 100]];
  for (let k = 1; k <= 2; k++) for (let i = 0; i < 6; i++) C.push([100 + k * rr * Math.cos(rot + (i * Math.PI) / 3), 100 + k * rr * Math.sin(rot + (i * Math.PI) / 3)]);
  let d = C.map((p) => circ(p[0], p[1], rr / 2)).join('');
  for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) d += line([C[i]!, C[j]!]);
  return d;
}

export type SigilKind = 'prelude' | 'scene' | 'monster' | 'horror' | 'find' | 'gate' | 'interlude' | 'landmark' | 'madness' | 'epilogue';

/** The figure for a card: its kind picks the curve, its id the phase. */
export function sigil(kind: SigilKind, id: string): string {
  const r = seeded(`${hashString(id)}:sigil`);
  switch (kind) {
    case 'prelude': return flower(r);
    case 'scene': return lissajous(r);
    case 'monster': return epitrochoid(r);
    case 'horror': return phyllotaxis(r, 160);
    case 'find': return star(r, 7, 3, 70);
    case 'gate': return aurora(r);
    case 'interlude': return flower(r);
    case 'landmark': return golden(r);
    case 'madness': return clifford(r);
    case 'epilogue': return metatron(r);
  }
}

/** Each kind's accent: a token, so daylight and the theme stay one file (tokens.css). */
/** Arkham's inks (arkham.css): brass for scenes, blood for monsters, faded green for gates. */
export const SIGIL_ACCENT: Readonly<Record<SigilKind, string>> = {
  prelude: 'var(--ark-ochre)',
  scene: 'var(--ark-brass)',
  monster: 'var(--ark-blood)',
  horror: 'var(--s4-horror)',
  find: 'var(--ark-ochre)',
  gate: 'var(--ark-clue)',
  interlude: 'var(--ark-gold)',
  landmark: 'var(--ark-brass)',
  madness: 'var(--s4-madness)',
  epilogue: 'var(--ark-ochre)',
};
