/**
 * Where the old places stand for this walker (BRDC-ANCHOR-001).
 *
 * The Fuming Lake's sites at the hex they were pinned to (the same centre the map's gold
 * markers use, so a card arrives where the marker is), the fishing village at its quay,
 * the chimneys at their own hexes. Read on every draw: pins and the Hearth can move.
 */
import { CHIMNEYS, QUEST_SITE_IDS, cellCentre, cityStates, siteCell } from '@es3/core';
import type { AnchorSite } from '@es3/core';

export const taleAnchorSites = (): AnchorSite[] => [
  ...QUEST_SITE_IDS.map((id) => ({ id, at: cellCentre(siteCell(id)) })),
  ...cityStates().map((c) => ({ id: c.id, at: c.door })),
  ...CHIMNEYS.map((c) => ({ id: c.id, at: cellCentre(c.h3) })),
];
