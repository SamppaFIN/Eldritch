/**
 * Season 4 maps the ground, not a realm (Infinite 2026-12-05: *"tässä versiossa on vain
 * maaston tutkiminen kävelemällä — disabloi heksat ja keep"*).
 *
 * Walking still opens the fog — the ground you have walked and its ring — but the map shows
 * only the terrain: no owner, no gold border, no strength, no banner, no buildings. The hexes
 * are not buttons and the Keep is not drawn. The realm underneath is paused, not deleted
 * (BRDC-RULESET-001): a 4X season shows it again.
 *
 * Pure.
 */
import type { Cell, H3Index, RevealedPlace } from '@es3/core';

/** A cell as bare ground: its hex and its terrain, nothing anyone holds. */
export const groundOnly = (cells: readonly Cell[]): Cell[] =>
  cells.map((c) => ({ h3: c.h3, ownerId: null, strength: 0, lastVisitedAt: c.lastVisitedAt, visitDays: [], ...(c.terrain ? { terrain: c.terrain } : {}) }));

/** Nothing revealed for the bounty layer: deposits are 4X resources. One object, so the map is not redrawn for it. */
export const NOTHING_REVEALED: Readonly<Record<H3Index, number>> = Object.freeze({});

/** No Anchor Stone or temple marker: Season 4's landmarks come as cards (play-test finding 2). */
export const NO_PLACES: readonly RevealedPlace[] = Object.freeze([]);

/** No hexes highlighted. */
export const NO_HEXES: readonly string[] = Object.freeze([]);
