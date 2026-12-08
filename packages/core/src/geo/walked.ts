/**
 * The ground a walk has opened (issue #13: *"Haluan, että kartta paljastuu siitä
 * huolimatta, mistä aloittaa seikkailun"*): every cell a point of the walk stood in, and
 * the ring around it. It owes nothing to the Hearth or to owning land, so the map opens
 * wherever the adventure starts.
 *
 * Pure.
 */
import { gridDisk } from 'h3-js';
import { cellAt } from './cells.js';
import type { H3Index, LatLng } from '../types/index.js';

export function walkedCells(points: readonly LatLng[], rings = 1): H3Index[] {
  const stood = new Set<H3Index>();
  for (const p of points) stood.add(cellAt(p));
  const open = new Set<H3Index>();
  for (const c of stood) for (const n of gridDisk(c, rings)) open.add(n);
  return [...open];
}
