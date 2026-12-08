export { EARTH_RADIUS_M, haversine, pathLength, toDeg, toRad } from './haversine.js';
export { msToKmh, speedMs } from './speed.js';
export { acceptPoint, filterTrail } from './filter.js';
export type { Accept, FilterOutcome } from './filter.js';
export { bearing, destination } from './project.js';
export { polygonAreaM2, signedAreaM2 } from './area.js';
export { detectLoop, detectLoops, maxLoopAreaM2 } from './loopDetection.js';
export type { Loop, LoopOptions, LoopRejection, LoopResult } from './loopDetection.js';
export {
  cellAreaM2,
  cellBoundary,
  cellAt,
  cellCentre,
  cellsCoveringBBox,
  cellsWithin,
  hexDistance,
  hexPath,
  isOwnershipCell,
  nationRegionAt,
  nationRegionOf,
  neighboursOf,
  regionAt,
  regionOf,
  regionsCoveringBBox,
  ringToCells,
  totalAreaM2,
} from './cells.js';
export { bankEdges, prunePaths, tierOf, trailEdges, walkedEdges } from './paths.js';
export type { PathSegment, PathTier, WalkedEdge } from './paths.js';
export * from './strengthArc.js';
export { GEOMETRY_CACHE_MAX, cellCentreLngLat, cellNeighbours, cellRing, geometryWork } from './cellGeometry.js';
export { realmOutline } from './realmOutline.js';
export type { OutlineCoords } from './realmOutline.js';
export { walkedCells } from './walked.js';
