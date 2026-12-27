/**
 * The map screen: position source, trail, map and HUD wired together.
 *
 * The wiring is a deterministic chain — repository, then position, then trail, then
 * render — with every stage carrying an explicit ready flag. v2 wired this through an
 * event bus, spawned entities before the map was listening, and lost them silently.
 */
import { NO_MARKS, type JournalMark, type PlaceMark } from '../features/tale/useJournalMarks.js';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { levelState, load, speedMs, type BBox, type Collected, type LatLng, type RevealedPlace, type TrailPoint } from '@es3/core';
import { GlassPanel } from '@es3/ui';
import { MapCanvas, type MapHandle } from '../features/map/MapCanvas.js';
import { useInitialPosition } from '../features/map/useInitialPosition.js';
import { useWalkSource } from '../features/trail/useWalkSource.js';
import { useTrail } from '../features/trail/useTrail.js';
import { useKeepAlive } from '../features/trail/useKeepAlive.js';
import { PlaybackDev } from '../features/playback/PlaybackDev.js';
import { WalkPlayer } from '../features/playback/WalkPlayer.js';
import { useTerritory } from '../features/territory/useTerritory.js';
import { ClaimBurst } from '../features/territory/ClaimBurst.js';
import { MomentFx, useMomentTriggers, useMoments } from '../features/fx/index.js';
import { CellPanel } from '../features/territory/CellPanel.js';
import { HearthPanel } from '../features/territory/HearthPanel.js';
import { ResearchDialog } from '../features/territory/ResearchDialog.js';
import { useSelection } from '../features/territory/useSelection.js';
import { usePouchPolling } from '../features/territory/usePouchPolling.js';
import { useClaimSync } from '../features/territory/useClaimSync.js';
import { useFumingLake } from '../features/quest/useFumingLake.js';
import { useCipher } from '../features/cipher/useCipher.js';
import { useCellTerrain } from '../features/map/useCellTerrain.js';
import { useStandingCell } from '../features/map/useStandingCell.js';
import { useMapAside } from '../features/map/useMapAside.js';
import { useBoot } from '../features/map/useBoot.js';
import { EditorPanel } from '../features/editor/EditorPanel.js';
import { EDITOR_AVAILABLE, useEditor } from '../features/editor/useEditor.js';
import { PlaceReveal } from '../features/territory/PlaceReveal.js';
import { useGameClock } from '../features/time/useGameClock.js';
import { useMinuteNow } from '../features/time/useMinuteNow.js';
import { ZOOM_FIRST_LOOK, ZOOM_WALKING, type BasemapState } from '../features/map/useMap.js';
import { useSheetLinks } from '../features/hud/useSheetLinks.js';
import { Hud } from '../features/hud/Hud.js';
import { PouchGain, latestGain } from '../features/hud/PouchGain.js';
import { SanctumDialogs } from '../features/hud/Sanctum.js';
import { useShownCells } from '../features/territory/useShownCells.js';
import { useSurfaces } from '../features/hud/useSurfaces.js';
import { SurfaceNews } from '../features/hud/SurfaceNews.js';
import { FirstLook } from '../features/hud/FirstLook.js';
import { TopStack } from '../features/hud/TopStack.js';
import { GuideNews } from '../features/help/GuideNews.js';
import { AdventureOverlays } from '../features/hud/AdventureOverlays.js';
import { MapNotices } from '../features/hud/MapNotices.js';
import { geoTrouble } from '../features/hud/notices.js';
import { SettingsMenu } from '../features/hud/SettingsMenu.js';
import { useSettings } from '../features/hud/useSettings.js';
import { useNation } from '../features/nation/useNation.js';
import { useSharedWorld } from '../features/territory/useSharedWorld.js';
import { keepIfSame } from '../features/map/keepIfSame.js';
import { nextLoaded } from '../features/map/viewportHysteresis.js';
import { SeasonGate } from '../features/season/SeasonGate.js';
import { NOTHING_REVEALED, NO_HEXES, NO_PLACES, TaleLayer, groundOnly, useDemoTrail, useTaleOn, useWalkedGround, withWalked } from '../features/tale/index.js';
import './mapview.css';

export interface MapViewProps {
  onLeave: () => void;
}

/** No points: the realm keeps its own fog of war. */
const NO_POINTS: readonly never[] = [];

export function MapView({ onLeave }: MapViewProps) {
  const [basemap, setBasemap] = useState<BasemapState>('loading');
  const [bbox, setBbox] = useState<BBox | null>(null);
  const [confirming, setConfirming] = useState<'withdraw' | 'reset' | 'retire' | null>(null);
  const [places, setPlaces] = useState<RevealedPlace[]>([]);
  const [settings, onSettingsChange] = useSettings();
  const [nation] = useNation();
  const taleOn = useTaleOn(); // a cards season, or the `?s4` preview (BRDC-FAST-001, BRDC-RULESET-001)
  const [demoAt, setDemoAt] = useState<LatLng | null>(null); // the demo walker's dot
  const [sight, setSight] = useState(1); // rings the walk opens (Dr. Marsh: 2)
  const [talePlaces, setTalePlaces] = useState<readonly PlaceMark[]>(NO_MARKS.places); // places found on the walk, and the goal
  const [taleCards, setTaleCards] = useState<readonly JournalMark[]>(NO_MARKS.cards); // cards met, on the map (journal.ts)
  const taleMarks = useMemo(() => ({ cards: taleCards, places: talePlaces }), [taleCards, talePlaces]);
  const demoTrail = useDemoTrail(demoAt); // …and the line it leaves (play-test 2026-12-05, finding 2)

  // A lit screen + near-silent loop is the only way a backgrounded page keeps getting fixes.
  const keepAlive = useKeepAlive();

  const clock = useGameClock();
  const minuteNow = useMinuteNow(clock.now);

  // Only the opening camera position; live permission state is useWalkSource's job.
  const { centre, settled, permission } = useInitialPosition();

  const { repository, alerts, profile, setProfile, castle } = useBoot(clock.now, clock);
  // Chosen once per save (BRDC-MODE-001); gates every screen beyond walking-and-claiming.
  const isRoute = profile?.mode === 'route';
  const noKeep = isRoute || taleOn; // Season 4: only the ground, walked — no Keep, no hex actions (Infinite 2026-12-05)

  // Dev only, and compiled out of a player's build (BRDC-MAP-EDIT-001).
  const editor = useEditor();

  // The phone, the dev keyboard walk, or a route played back (BRDC-SIM-002).
  const { point, status, source, playback } = useWalkSource(settled, centre, repository);

  // The world exists as soon as the game knows where you are, not once trail is written.
  useEffect(() => {
    if (!repository || !point) return;
    void repository.seedAround(point, clock.now());
  }, [repository, point, clock.now]);

  const trail = useTrail({ repository, point, collecting: true, batchMs: source === 'playback' ? 1_000 : undefined, link: playback.link, standalone: source === 'playback' });

  // Places re-read on a reveal, and once at start so a returning player's Anchor is there.
  useEffect(() => {
    if (!repository || !trail.ready) return;
    void repository.getPlaces().then((p) => setPlaces((q) => keepIfSame(q, p)));
  }, [repository, trail.ready, trail.revealed, castle]); // castle: the Hearth may land after the first read

  const territory = useTerritory({
    repository,
    runId: trail.runId,
    // Attempted whenever the trail grows, so a lap fills the moment it closes.
    trailVersion: trail.points.length,
    bbox,
    now: clock.now,
    position: point,
    home: castle,
  });
  // A route played back is watched claiming: re-read the map as each batch lands (BRDC-SIM-003).
  useEffect(() => { if (source === 'playback') void territory.refresh(); }, [source, trail.points.length, territory.refresh]);

  const world = useSharedWorld({
    repository,
    bbox,
    now: clock.now,
    onMerged: territory.refresh,
    enabled: settings.shareWorld,
  });

  const [collected, setCollected] = useState<Collected | null>(null);
  // Stable primitives (BRDC-ECON-003). `castle`: the Hearth founds after the repository,
  // so re-ask then (ECON-008); `collected`: a collect shows at once (field report 2026-09-30).
  const pouchTriggers = [clock.offsetDays, territory.lastClaim?.at ?? 0, trail.points.length, castle, collected];
  const { resources, forecast, setResources } = usePouchPolling(repository, clock.now, pouchTriggers);
  const surfaces = useSurfaces(repository, clock.now, territory.owned, resources, settings.showEverything); // BRDC-ONBOARD-005

  // Help, History and the Character screen — none about the cell underfoot (BRDC-CHAR-001).
  const laps = trail.points.length + (territory.lastClaim?.at ?? 0);
  const aside = useMapAside(
    repository,
    clock.now,
    laps,
    (h3) => { inspect.onCellTap(h3); mapRef.current?.focusCell(h3); }, () => void territory.refresh(),
    () => onSettingsChange({ ...settings, shareWorld: true }),
    (text, name, speed) => { const fault = playback.loadText(text, name); if (!fault) playback.play(speed); return fault; },
  );

  const onViewportChange = useCallback((next: BBox) => setBbox((prev) => nextLoaded(prev, next)), []);
  const onCellTerrain = useCellTerrain(repository, territory.refresh);

  // Selection, the panels it opens, the one action they offer. Lifted out of MapView.
  const inspect = useSelection({
    repository,
    cells: territory.cells,
    places,
    now: clock.now,
    trailVersion: trail.points.length,
    onWarded: setResources,
    refreshTerritory: territory.refresh,
  });

  // What the map may draw: fog of war, minus wherever a Scrying is looking.
  const shownCells = useShownCells({ cells: territory.cells, owned: territory.owned, active: inspect.spell.active, xp: profile?.xp ?? 0, now: clock.now, repository });
  const walked = useWalkedGround(taleOn ? trail.points : NO_POINTS, demoTrail, sight); // issue #13: the map opens wherever you walk
  const mapCells = useMemo(() => (taleOn ? groundOnly(withWalked(shownCells, walked)) : shownCells), [taleOn, shownCells, walked]);

  const pace = useMemo(() => {
    const pts = trail.points;
    if (pts.length < 2) return null;
    return speedMs(pts[pts.length - 2] as TrailPoint, pts[pts.length - 1] as TrailPoint);
  }, [trail.points]);

  // The cell underfoot — held against GPS jitter while still (BRDC-DWELL-002).
  const standingOn = useStandingCell(point, pace);
  const nav = useSheetLinks({ repository, standingOn, owned: territory.owned, now: clock.now, onPlanted: territory.refresh, onOpenLands: aside.openLands, shown: surfaces.shown, to: { research: noKeep ? undefined : inspect.openResearch, keep: castle && !noKeep ? inspect.onCastleTap : undefined } });
  const mapRef = useRef<MapHandle | null>(null);

  const moments = useMoments();

  // After ground changes hands: re-read the HUD, play the flare, raise "New ground"
  // (CLAIM-009), draw a moment for a milestone it crossed (FX-001).
  const { awakening, discovery } = useClaimSync({
    repository, lastClaim: territory.lastClaim, standingOn, now: clock.now,
    refreshTerritory: territory.refresh, recordClaim: territory.recordClaim,
    setProfile, setResources, onMoment: moments.show,
  });

  // The Fuming Lake (BRDC-QUEST-001, -002): begun and advanced from its own hexes.
  /*
   * A sheet is covering the map (BRDC-HUD-005). The HUD drops to the walking bar: its
   * stats answer "how am I doing while walking", and with a panel open the player is
   * reading the panel — the readout is height taken off what they came to read.
   */
  const sheetOpen =
    inspect.selected !== null || inspect.sanctum || inspect.researchOpen || aside.anyOpen;

  const quest = useFumingLake(repository, clock.now, territory.owned.length, standingOn, inspect.selected, territory.lastClaim?.at ?? 0, inspect.cell);
  const cipher = useCipher(repository, standingOn, clock.now, trail.points.length);
  useMomentTriggers({ show: moments.show, xp: profile?.xp, riteLearned: inspect.research.lastRite, questEnded: quest.adventures.justEnded });

  // Owning nothing opens the map wide; holding ground opens at walking zoom. Read once.
  const [openingZoom] = useState(() =>
    load<number>('opening-zoom', 0) > 0 ? ZOOM_WALKING : ZOOM_FIRST_LOOK,
  );

  if (!settled || !repository) {
    return (
      <main className="mapview mapview--waiting">
        <GlassPanel className="mapview__status">
          <p className="mapview__seeking" role="status">
            Listening for the ground beneath you…
          </p>
        </GlassPanel>
      </main>
    );
  }

  return (
    <main className="mapview" data-editing={editor.on ? editor.mode : undefined}>
      <MapCanvas
        ref={mapRef}
        initialCentre={centre}
        position={demoAt ?? point}
        accuracyM={point?.accuracy}
        trail={demoAt ? demoTrail : trail.points}
        walkedPaths={trail.walkedPaths}
        auraCells={taleOn ? NO_HEXES : inspect.auraCells}
        cells={mapCells}
        playerId={profile?.id ?? null}
        places={taleOn ? NO_PLACES : places} repository={repository}
        questSites={taleOn ? NO_HEXES : quest.questSites} marks={taleOn ? taleMarks : undefined}
        castle={taleOn ? null : castle} hearthRing={territory.hearthRing}
        now={minuteNow}
        awakening={awakening}
        initialZoom={openingZoom}
        buildingIcons={settings.buildingIcons && !taleOn} yieldOverlay={taleOn ? undefined : { on: settings.yieldOverlay, onToggle: () => onSettingsChange({ ...settings, yieldOverlay: !settings.yieldOverlay }) }}
        // No nation identity for a route-mode save: no Keep screen sets one (BRDC-MODE-001).
        bannerId={noKeep ? null : nation.bannerId}
        revealed={taleOn ? NOTHING_REVEALED : discovery.revealed}
        onBasemapChange={setBasemap}
        // While the editor is open the map belongs to it: a tap paints and must not also
        // open a cell card (BRDC-MAP-EDIT-002).
        onCellTap={editor.on || taleOn ? undefined : inspect.onCellTap}
        editor={EDITOR_AVAILABLE ? editor : undefined}
        onPlaceTap={taleOn ? undefined : inspect.onPlaceTap}
        // Route mode still marks the home cell on the map — it is just not a button
        // (BRDC-MODE-001): there is no Keep screen behind it to open.
        onCastleTap={noKeep ? undefined : inspect.onCastleTap}
        onViewportChange={onViewportChange}
        onCellTerrain={onCellTerrain}
      />

      {taleOn ? null : <><ClaimBurst claim={territory.lastClaim} /><MomentFx moments={moments} /></>}
      <AdventureOverlays
        isRoute={isRoute || taleOn /* Season 4 preview: Season 3's moments wait (BRDC-RULESET-001) */}
        discovery={discovery}
        owned={territory.owned}
        onOpenCell={inspect.onCellTap}
        quest={quest}
        cipher={cipher}
        settings={settings}
        standingOn={standingOn} repository={repository} quiet={playback.playing}
      />
      <PlaceReveal revealed={trail.revealed} />

      {inspect.sanctum && !noKeep ? (
        <HearthPanel
          owned={territory.owned} resources={resources} places={places}
          level={levelState(profile?.xp ?? 0).level} levelName={levelState(profile?.xp ?? 0).name}
          now={clock.now()} adventures={quest.adventures} repository={repository}
          onPouch={setResources} forecast={forecast}
          onPublish={settings.shareWorld ? world.publish : undefined}
          onWeakest={inspect.onCellTap} shown={surfaces.shown} onResearch={isRoute ? undefined : inspect.openResearch} onGrown={() => void territory.refresh()} onClose={inspect.close}
        />
      ) : null}

      <ResearchDialog open={inspect.researchOpen && !noKeep} research={inspect.research} pool={resources} wisdomPerHour={forecast?.perHour.wisdom ?? 0} onClose={inspect.closeResearch} repository={repository} />

      <CellPanel
        cell={inspect.cell}
        me={profile?.id ?? null}
        resources={resources}
        now={clock.now()}
        refusal={inspect.refusal}
        here={inspect.selected !== null && inspect.selected === standingOn}
        place={inspect.place}
        onWard={inspect.onWard}
        spell={inspect.spell}
        build={inspect.build}
        anomaly={inspect.anomaly}
        quest={quest.questCell} questBoard={quest.board}
        city={inspect.city}
        onQuestOpen={() => quest.openQuestHex(inspect.selected)}
        revealed={discovery.revealed}
        onReveal={discovery.onReveal}
        research={inspect.research} wisdomPerHour={forecast?.perHour.wisdom ?? 0}
        revealRivals={settings.revealRivals}
        repository={repository}
        onPouch={setResources}
        onWiki={aside.openHelp}
        onClose={inspect.close}
      />

      <TopStack hidden={sheetOpen}>
        {/* Season 4 keeps the screen to its tiles and one card: Season 3's prompts wait (Infinite 2026-12-02). */}
        {taleOn ? null : <FirstLook repository={repository} now={clock.now} owned={territory.owned.length} rivalCells={territory.cells.length} rivalBearing={territory.rivalBearing} />}
        <WalkPlayer playback={playback} />
        {taleOn ? null : <><GuideNews {...aside.guideNews} /><SurfaceNews news={surfaces.news} onDismiss={surfaces.dismiss} /></>}
        <MapNotices {...alerts} geo={geoTrouble(permission, status)} worldStirredMs={world.stirredMs} shifted={clock.shifted} offsetDays={clock.offsetDays} />
      </TopStack>

      {taleOn ? null : <Hud
        compact={sheetOpen}
        profile={profile}
        distanceM={trail.distanceM}
        accuracyM={point?.accuracy ?? null}
        speedMs={pace}
        status={status}
        source={source}
        lastRejection={trail.lastRejection}
        basemapVoid={basemap === 'void'}
        ownedCells={territory.owned.length}
        ownedAreaM2={territory.ownedAreaM2}
        lastClaim={territory.lastClaim}
        fading={territory.fading}
        fadingInHours={territory.fadingInHours}
        released={territory.released}
        keepAlive={keepAlive}
        resources={resources}
        spells={inspect.spell.active}
        now={clock.now()}
        standing={standingOn !== null}
        onInspectHere={() => { if (standingOn) inspect.onCellTap(standingOn); mapRef.current?.focusHere(); }}
        onCollect={() => void repository?.collect(clock.now()).then(setCollected)}
        unobservedMs={trail.unobservedMs}
        settings={settings}
        waypoint={quest.waypoint}
        onWaypointSeen={quest.onWaypointSeen}
        onOpenCharacter={aside.openCharacter} onShowMap={aside.closeAll}
        onOpenResearch={noKeep || !surfaces.shown('research') ? undefined : inspect.openResearch}
        onOpenKeep={castle && !noKeep ? inspect.onCastleTap : undefined}
        onHelp={aside.openHelp} nav={nav}
        onOpenLog={aside.openLog}
      />}

      {aside.node}
      {EDITOR_AVAILABLE ? <EditorPanel editor={editor} /> : null}
      {/* Spelled out, not imported: only a literal lets the build drop the panel (BRDC-SIM-002). */}
      {import.meta.env.DEV || import.meta.env.MODE === 'e2e' ? <PlaybackDev playback={playback} walked={trail.points} /> : null}
      {taleOn ? null : <PouchGain collected={latestGain(latestGain(collected, discovery.revealGain), aside.landsGain)} settings={settings} />}
      {taleOn ? <TaleLayer distanceM={trail.distanceM} ready={trail.ready} at={trail.points[trail.points.length - 1]?.t ?? clock.now()} now={clock.now} point={point} settings={settings} onSettings={onSettingsChange} repository={repository} onDemoPosition={setDemoAt} onPlaces={setTalePlaces} onSight={setSight} onJournal={setTaleCards} onShow={(h3) => mapRef.current?.focusCell(h3, 0.12)} /> : null}

      <SettingsMenu
        settings={settings}
        onChange={onSettingsChange}
        onRetreat={() => setConfirming('withdraw')}
        onDeleteProgress={() => setConfirming('reset')}
        // Clans, the Wager, retiring a kingdom, and the Hall of Fame it retires into are
        // all sanctuary ceremony built around adventure stats a route-mode save never
        // has (BRDC-MODE-001).
        onRetireKingdom={noKeep ? undefined : () => setConfirming('retire')}
        onOpenLog={aside.openLog}
        onOpenCodex={noKeep ? undefined : aside.openCodex}
        onOpenRouteCodex={isRoute ? aside.openRouteCodex : undefined} onOpenSeason={aside.openSeason}
        onOpenHallOfFame={noKeep ? undefined : aside.openHallOfFame}
        onOpenClan={noKeep ? undefined : aside.openClan}
        onOpenClanCodex={noKeep ? undefined : aside.openClanCodex} onOpenGpx={aside.openGpx}
        onOpenGuide={aside.openGuide} cards={taleOn}
        onOpenEditor={EDITOR_AVAILABLE ? editor.toggle : undefined}
        repository={repository} position={point}
        onDebugGrant={() => void repository?.debugGrant(clock.now()).then(() => repository?.getResources(clock.now()).then(setResources))}
        onResetPouch={taleOn ? undefined : () => void repository?.resetResources(clock.now()).then(setResources)}
        visible={inspect.cell === null && !inspect.sanctum}
      />

      <SeasonGate repository={repository} />
      <SanctumDialogs
        confirming={confirming} setConfirming={setConfirming} onLeave={onLeave} now={clock.now}
        repository={repository} ownedCells={territory.owned.length} distanceM={trail.distanceM}
      />
    </main>
  );
}
