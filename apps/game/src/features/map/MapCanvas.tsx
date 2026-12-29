/**
 * The map surface and the player marker.
 *
 * The marker is a DOM element rather than a GeoJSON layer on purpose: there is exactly
 * one of it, it needs a CSS glow and a pulse that follow the design tokens, and
 * MapLibre keeps it anchored for free. Everything there are many of — the trail, the
 * territory — goes through GeoJSON sources instead.
 */
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { Marker } from 'maplibre-gl';
import type { MapLayerMouseEvent, MapMouseEvent } from 'maplibre-gl';
import { cellAt, cellCentre, neighboursOf, QUEST_SITES, siteCell } from '@es3/core';
import { useEditorPaint } from '../editor/useEditorPaint.js';
import type { Editor } from '../editor/useEditor.js';
import type {
  BBox,
  Cell,
  GameRepository,
  H3Index,
  LatLng,
  PlayerId,
  QuestSiteId,
  RevealedPlace,
  TrailPoint,
  WalkedEdge,
} from '@es3/core';
import { setTrailData } from '../trail/TrailLayer.js';
import { setPathData } from '../trail/PathLayer.js';
import { setAuraData } from './AuraLayer.js';
import { CELL_FILL_LAYER, setTerritoryData } from '../territory/TerritoryLayer.js';
import { setArcData } from '../territory/strengthArcs.js';
import { useNationLayer } from '../territory/useNationLayer.js';
import { AtlasCompareControl } from '../territory/AtlasCompareControl.js';
import { NATION_FILL_LAYER } from '../territory/layerIds.js';
import { useMapLayers } from './useMapLayers.js';
import { useBuildingIcons } from './useBuildingIcons.js';
import { PLACE_CORE_LAYER, PLACE_HALO_LAYER, setPlaceData } from '../territory/PlaceMarkers.js';
import { useMapExtras } from './useMapExtras.js';
import { CASTLE_CORE_LAYER, CASTLE_HALO_LAYER, setCastleData } from '../territory/CastleMarker.js';
import { QUEST_MARK_LAYER, setQuestData } from '../territory/QuestMarkers.js';
import { useAwakening } from './useAwakening.js';
import { useHearthTour } from './useHearthTour.js';
import { moveTo, useCameraFollow } from './useCameraFollow.js';
import { useNationTap } from './useNationTap.js';
import { useAccuracyRing } from './useAccuracyRing.js';
import { CameraControl } from './CameraControl.js';
import { useMap } from './useMap.js';
import { useTaleMarks, type TaleMarks } from '../tale/useJournalMarks.js';
import type { BasemapState } from './useMap.js';
import type { BannerId } from '../nation/nation.js';
import { useNearbySurvey } from './useNearbySurvey.js';
import { useTerrainResolver } from './useTerrainResolver.js';
import type { TerrainUpdate } from './useTerrainResolver.js';
import 'maplibre-gl/dist/maplibre-gl.css';
import './map.css';
import { useSpecialPulse } from './useSpecialPulse.js';
import { useFocusFloat } from './useFocusFloat.js';

/** Stable defaults, so an absent prop does not re-fire the terrain resolver each render. */
const NO_CELLS: readonly Cell[] = [];
const noResolve = (_: TerrainUpdate[]): void => {};
const EMPTY_REVEALED: Readonly<Record<H3Index, number>> = {};

export interface MapCanvasProps {
  /** Where to open the camera. Later fixes move the player, not the map's identity. */
  initialCentre: LatLng;
  /** Current position, or null before the first fix. */
  position: LatLng | null;
  /** Reported accuracy in metres, drawn as a ring. */
  accuracyM?: number | undefined;
  /** The ley-line so far. */
  trail?: readonly TrailPoint[];
  /** Every stretch ever walked, thickening with use (BRDC-TRAIL-003). */
  walkedPaths?: readonly WalkedEdge[];
  /** Hexes the selected cell's aura or loyalty reaches (BRDC-BUILD-004). */
  auraCells?: readonly string[];
  cells?: readonly Cell[]; // visible territory
  playerId?: PlayerId | null;
  places?: readonly RevealedPlace[]; // cells the game has worked out are places
  /** Read for the open gates and found wonders it draws (field report 2026-09-30). */
  repository?: GameRepository | null;
  /** Adventure landmark ids the map should draw right now (BRDC-QUEST-001). */
  questSites?: readonly string[];
  /** The Keep — the published location, the Hearth cell (BRDC-CASTLE-001). Null before one exists. */
  castle?: H3Index | null;
  /** The Hearth's grown ring — its cells get a gold edge. */
  hearthRing?: number;
  /** Game time, for the blight wash on decaying cells (BRDC-BLIGHT-001). */
  now?: number;
  /**
   * Cells a closure has just taken, and when.
   *
   * The timestamp is what makes a second claim of the same ground animate again — the
   * cell list alone can be identical two laps running.
   */
  awakening?: { cells: readonly H3Index[]; at: number } | null;
  /** Called when a hexagon is tapped, with its H3 index. Absent = taps do nothing. */
  onCellTap?: ((h3: string) => void) | undefined;
  /**
   * The map editor, when one is open (BRDC-MAP-EDIT-002). Absent in a player's build — it
   * lives here only because the grid and drag-painting need the map itself.
   */
  editor?: Editor | undefined;
  onPlaceTap?: ((h3: string) => void) | undefined; // an Anchor Stone or temple marker is tapped
  /** Called when the Keep marker is tapped — opens the nation panel. */
  onCastleTap?: (() => void) | undefined;
  /** Called when the viewport settles, so the caller can query that region. */
  onViewportChange?: (bbox: BBox) => void;
  /** Terrain resolved from the map's own tiles, for the caller to persist. */
  onCellTerrain?: (updates: TerrainUpdate[]) => void;
  /** Opening zoom. Wider on a first launch, so the world is not empty. */
  initialZoom?: number;
  /** Draw every Work as its own isometric icon (BRDC-ART-003). Off = the single glyph. */
  buildingIcons?: boolean;
  /** Each hex's yield on the map, and its toggle beside the camera button (BRDC-MAP-008). */
  yieldOverlay?: { on: boolean; onToggle: () => void } | undefined;
  bannerId?: BannerId | null; // the Keep banner, drawn on held hexes (BRDC-BANNER-001)
  revealed?: Readonly<Record<H3Index, number>>; // revealed cells (BRDC-SIGIL-003) — gates the bounty layer
  onBasemapChange?: (state: BasemapState) => void;
  marks?: TaleMarks | undefined; // the cards met on the walks, with their pictures (Infinite 2026-12-11), and the places
}

/** What the "Here" button reaches in for (BRDC-MAP-004). */
export interface MapHandle {
  focusHere: () => void;
  /** Fly to one hex and stop following the player — Your lands' rows (2026-09-30). */
  /** `up`: how far above the middle it lands, as a share of the map's height (a sheet covers the foot). */
  focusCell: (h3: H3Index, up?: number) => void;
}

export const MapCanvas = forwardRef<MapHandle, MapCanvasProps>(function MapCanvas({
  initialCentre,
  position,
  accuracyM,
  trail,
  walkedPaths,
  auraCells,
  cells,
  playerId = null,
  places,
  repository = null,
  questSites,
  castle = null,
  hearthRing = 0,
  now = 0,
  awakening = null,
  initialZoom,
  buildingIcons = true,
  yieldOverlay,
  bannerId = null,
  revealed = EMPTY_REVEALED,
  onBasemapChange,
  marks,
  onCellTap,
  editor,
  onPlaceTap,
  onCastleTap,
  onViewportChange,
  onCellTerrain,
}: MapCanvasProps, ref) {
  const { containerRef, map, ready, basemap } = useMap(initialZoom === undefined ? { centre: initialCentre } : { centre: initialCentre, zoom: initialZoom });
  const markerRef = useRef<Marker | null>(null);
  const accuracyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    onBasemapChange?.(basemap);
  }, [basemap, onBasemapChange]);

  useTerrainResolver({ map, ready, cells: cells ?? NO_CELLS, onResolved: onCellTerrain ?? noResolve });
  // Ahead of the feet, so a claim pays the map and not the hash (BRDC-SURVEY-001).
  useNearbySurvey({ map, ready, position });

  // Create the marker once the map is ready, never before.
  useEffect(() => {
    if (!map || !ready || markerRef.current) return;

    const el = document.createElement('div');
    el.className = 'es-player';
    el.setAttribute('aria-hidden', 'true');

    const ring = document.createElement('div');
    ring.className = 'es-player__accuracy';
    const core = document.createElement('div');
    core.className = 'es-player__core';
    el.append(ring, core);
    accuracyRef.current = ring;

    markerRef.current = new Marker({ element: el })
      .setLngLat([initialCentre.lng, initialCentre.lat])
      .addTo(map);

    return () => {
      markerRef.current?.remove();
      markerRef.current = null;
      accuracyRef.current = null;
    };
  }, [map, ready, initialCentre]);

  useMapLayers(map, ready);
  useSpecialPulse(map, ready, cells);
  useFocusFloat(map, ready, position, cells ?? null);
  useTaleMarks(map, ready, marks);

  useBuildingIcons(map, ready, cells, playerId, buildingIcons);

  useEffect(() => {
    if (!map || !ready || !cells) return;
    setTerritoryData(map, cells, playerId, now, castle, bannerId, revealed, places, hearthRing);
    setArcData(map, cells, playerId, now);
  }, [map, ready, cells, playerId, now, castle, bannerId, revealed, places, hearthRing]);

  const owned = new Set((cells ?? NO_CELLS).filter((c) => c.ownerId !== null && c.ownerId === playerId).map((c) => c.h3));
  const seesRef = useRef<(h3: H3Index) => boolean>(() => false);
  seesRef.current = (h3) => owned.size === 0 || owned.has(h3) || revealed[h3] !== undefined || neighboursOf(h3).some((n) => owned.has(n));

  /*
   * Tapping a hexagon. A rendered cell carries its H3 as the feature id; a tap on none
   * (a small fog ring, no ground yet) derives the hex from the coordinates instead, so
   * the map is never dead (BRDC-CLAIM-009). A quest sigil still selects its own cell.
   */
  useEffect(() => {
    if (!map || !ready || !onCellTap) return;
    // queryRenderedFeatures throws if any named layer is absent from the style — which
    // happens mid-swap in StrictMode. Query only the layers that exist right now.
    const hits = (e: MapMouseEvent, ids: string[]) => {
      const present = ids.filter((id) => map.getLayer(id));
      return present.length ? map.queryRenderedFeatures(e.point, { layers: present }) : [];
    };
    const onClick = (e: MapMouseEvent) => {
      // The Keep has its own listener; this global one fires for every click, so without
      // the guard it would re-select the cell under the Keep and close its panel.
      if (onCastleTap && hits(e, [CASTLE_CORE_LAYER, CASTLE_HALO_LAYER]).length) return;
      // The Atlas has its own listener too — below NATION_MAXZOOM there is no rendered
      // cell under the tap anyway, so without this guard it would open the empty-cell
      // panel for whatever bare hex sits under a municipality the player has never visited.
      if (hits(e, [NATION_FILL_LAYER]).length) return;

      // Only the sigil itself, not its wide glow — a halo hit would swallow taps on the
      // hexes around a quest site and open nothing (field report 2026-09-02).
      const questId = hits(e, [QUEST_MARK_LAYER])[0]?.id;
      if (typeof questId === 'string' && questId in QUEST_SITES) {
        onCellTap(siteCell(questId as QuestSiteId));
        return;
      }

      const id = hits(e, [CELL_FILL_LAYER])[0]?.id;
      if (typeof id === 'string') {
        onCellTap(id);
        return;
      }
      // Nothing drawn under the tap — take the hex from where it landed, but only one the
      // player can see: their own, the ring beside it, or scouted ground. Past that is the
      // fog, and a tap there opens nothing (field report 2026-09-30).
      const h3 = cellAt({ lat: e.lngLat.lat, lng: e.lngLat.lng });
      if (seesRef.current(h3)) onCellTap(h3);
    };
    const enter = () => {
      map.getCanvas().style.cursor = 'pointer';
    };
    const leave = () => {
      map.getCanvas().style.cursor = '';
    };

    map.on('click', onClick);
    map.on('mouseenter', [CELL_FILL_LAYER], enter);
    map.on('mouseleave', [CELL_FILL_LAYER], leave);
    return () => {
      map.off('click', onClick);
      map.off('mouseenter', [CELL_FILL_LAYER], enter);
      map.off('mouseleave', [CELL_FILL_LAYER], leave);
    };
  }, [map, ready, onCellTap, onCastleTap]);

  /*
   * Tapping a place. On layers above the cells, so a tap on the Anchor Stone opens the
   * sanctuary rather than the one cell it sits in.
   */
  useEffect(() => {
    if (!map || !ready || !onPlaceTap) return;
    const onClick = (e: MapLayerMouseEvent) => {
      const id = e.features?.[0]?.id;
      if (typeof id === 'string') onPlaceTap(id);
    };
    const layers = [PLACE_CORE_LAYER, PLACE_HALO_LAYER];
    map.on('click', layers, onClick);
    return () => {
      map.off('click', layers, onClick);
    };
  }, [map, ready, onPlaceTap]);

  // Tapping the Keep. It sits on the Hearth cell, so without its own handler the tap
  // falls through to the hexagon beneath — but the Keep is about the whole map.
  useEffect(() => {
    if (!map || !ready || !onCastleTap) return;
    const onClick = () => onCastleTap();
    const layers = [CASTLE_CORE_LAYER, CASTLE_HALO_LAYER];
    map.on('click', layers, onClick);
    return () => {
      map.off('click', layers, onClick);
    };
  }, [map, ready, onCastleTap]);

  // Report the viewport once it settles, so the caller loads only what is on screen.
  useEffect(() => {
    if (!map || !ready || !onViewportChange) return;
    const report = () => {
      const b = map.getBounds();
      onViewportChange({
        west: b.getWest(),
        south: b.getSouth(),
        east: b.getEast(),
        north: b.getNorth(),
      });
    };
    report();
    map.on('moveend', report);
    return () => {
      map.off('moveend', report);
    };
  }, [map, ready, onViewportChange]);

  useEffect(() => {
    if (!map || !ready || !trail) return;
    setTrailData(map, trail);
  }, [map, ready, trail]);

  useEffect(() => {
    if (!map || !ready) return;
    setPathData(map, walkedPaths ?? []);
  }, [map, ready, walkedPaths]);

  useEffect(() => {
    if (!map || !ready) return;
    setAuraData(map, auraCells ?? []);
  }, [map, ready, auraCells]);

  useEffect(() => {
    if (!map || !ready || !places) return;
    setPlaceData(map, places);
  }, [map, ready, places]);

  useMapExtras(map, ready, repository, now, cells, yieldOverlay?.on ?? false);

  useEffect(() => {
    if (!map || !ready) return;
    setQuestData(map, questSites ?? []);
  }, [map, ready, questSites]);

  useEffect(() => {
    if (!map || !ready) return;
    setCastleData(map, castle);
  }, [map, ready, castle]);

  // The ground wakes up: a gold flare over the fresh claim, its own file to spare lines.
  useAwakening(map, ready, awakening);

  // The Atlas, zoomed all the way out: one small fetch, its own file (BRDC-ATLAS-001).
  const { visible: atlasVisible, compareAvailable, comparing, toggleCompare } = useNationLayer(
    map,
    ready,
    playerId,
  );

  // The founding tour: once, the camera walks the six hexes around a new Hearth.
  // The camera stops chasing the player while the map is being drawn on: the editor needs
  // it to stay where it is put (BRDC-MAP-EDIT-002).
  const held = useHearthTour(map, ready, castle) || (editor?.on ?? false);

  // The camera pin, and the ways back to the player (BRDC-MAP-004).
  const { following, recenter, focusHere, unfollow } = useCameraFollow({ map, ready, position, touring: held });
  useEditorPaint(map, ready, editor ?? null);
  useNationTap(map, ready, unfollow);

  useImperativeHandle(ref, () => ({
    focusHere,
    focusCell: (h3, up = 0) => {
      unfollow();
      map?.[moveTo()]({ center: cellCentre(h3), zoom: Math.max(map.getZoom(), 17), offset: [0, -up * map.getContainer().clientHeight] });
    },
  }), [focusHere, unfollow, map]);

  // Move the marker on each fix; the camera is the hook's job now.
  useEffect(() => {
    if (!map || !ready || !position || !markerRef.current) return;
    markerRef.current.setLngLat([position.lng, position.lat]);
  }, [map, ready, position]);

  useAccuracyRing(map, ready, position, accuracyM, accuracyRef);

  return (
    <>
      <div ref={containerRef} className="es-map" data-basemap={basemap} />
      <CameraControl following={following} onRecenter={recenter} yields={yieldOverlay} />
      {atlasVisible && compareAvailable && (
        <AtlasCompareControl comparing={comparing} onToggle={toggleCompare} />
      )}
    </>
  );
});
