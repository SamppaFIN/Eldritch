/**
 * The Hearth, opened.
 *
 * Every other cell on the map is about itself. This one is about the whole of it — it is
 * where the player agreed to start, and it is the natural place to ask "what have I
 * built" rather than "what is under my feet".
 */
import { useCallback, useState } from 'react';
import { GlassPanel, MetatronsCube, RitualButton } from '@es3/ui';
import { useEscape } from '../hud/useEscape.js';
import { BASE_STORAGE_CAP, RESOURCE_KINDS, darkTimeAt, hasFeature } from '@es3/core';
import type { Cell, Forecast, GameRepository, ResourcePool, RevealedPlace, Surface } from '@es3/core';
// The same law the HUD and the Codex read area from (BRDC-KEEP-008) — this used to keep
// its own copy in hectares, while the HUD said the same land in kilometres.
import { formatArea } from '../codex/figures.js';
import { dominionOf } from './dominion.js';
import { ManaPanel } from './ManaPanel.js';
import { NationIdentity } from '../nation/NationIdentity.js';
import { KeepResources } from '../keep/KeepResources.js';
import { KeepTemples } from '../keep/KeepTemples.js';
import { KeepRealm } from '../keep/KeepRealm.js';
import { HearthGrowth } from '../keep/HearthGrowth.js';
import { KeepCitizens } from '../keep/KeepCitizens.js';
import { KeepDoom } from '../keep/KeepDoom.js';
import { KeepReckoning } from '../keep/KeepReckoning.js';
import { KeepAmbition } from '../keep/KeepAmbition.js';
import { KeepWeek } from '../keep/KeepWeek.js';
import { KeepCharter } from '../keep/KeepCharter.js';
import { KeepGreat } from '../keep/KeepGreat.js';
import { KeepMysteries } from '../keep/KeepMysteries.js';
import { KeepLegacy } from '../keep/LegacyTally.js';
import { SeasonBoards } from '../season/SeasonBoards.js';
import { KeepGates } from '../keep/KeepGates.js';
import { RiteSchools } from '../keep/RiteSchools.js';
import { KeepMasterworks } from '../keep/KeepMasterworks.js';
import type { PublishResult } from '../../data/worldSource.js';
import { useKeepEconomy } from './useKeepEconomy.js';
import type { AdventureBinding } from '../quest/useAdventure.js';
import { On } from '../platform/On.js';
import { usePlayedModule } from '../platform/usePlayedModule.js';
import './hearth-panel.css';
// The Keep's tabs wear the Ledger's (BRDC-UX-004): same act, same look.
import '../lands/lands-panel.css';

/** The Keep's four parts (BRDC-UX-004), in the order a player asks: what now, what I have, who I am, the season. */
const KEEP_TABS = [
  { id: 'today', label: 'Today', opens: null },
  { id: 'realm', label: 'Realm', opens: 'realm-tab' },
  { id: 'investigator', label: 'Investigator', opens: 'investigator-tab' },
  { id: 'season', label: 'Season', opens: 'season-tab' },
] as const satisfies readonly { id: string; label: string; opens: Surface | null }[];
type KeepTab = (typeof KEEP_TABS)[number]['id'];

export interface HearthPanelProps {
  /** Every cell the player holds, already projected to `now`. */
  owned: readonly Cell[];
  resources: ResourcePool | null;
  /** Revealed places — Anchor and temples — so the Keep can list and expand them. */
  places: readonly RevealedPlace[];
  level: number;
  levelName: string;
  now: number;
  /** The adventure book, opened from here (BRDC-QUEST-001). Lifted to MapView so the map
   *  can reveal landmarks by stage. */
  adventures: AdventureBinding;
  /** For the Keep's mana part — the Altar and channelling (BRDC-KEEP-002). */
  repository: GameRepository | null;
  /** Push a fresh pouch up after a Keep spend, so the numbers do not lag the minute poll. */
  onPouch: (pool: ResourcePool) => void;
  /** Per-hour / per-day production, as the pouch will actually earn it (BRDC-STATS-001). */
  forecast: Forecast | null;
  /** Publish your realm to the shared world — set only when the share toggle is on (BRDC-SHARE-002). */
  onPublish?: (() => Promise<PublishResult>) | undefined;
  /** Opens the weakest cell, so the fix for a warning is one tap from the warning. */
  onWeakest: (h3: string) => void;
  /** Which tabs the Keeper's Charter has opened (BRDC-ONBOARD-005); all of them when absent. */
  shown?: ((s: Surface) => boolean) | undefined;
  /** Opens Research, for the Charter's "Show me" on a Lore step (BRDC-ONBOARD-001). */
  onResearch?: (() => void) | undefined;
  /** New ground appeared without a step — Hearth growth (BRDC-HEARTH-003). Redraw the map. */
  onGrown?: (() => void) | undefined;
  onClose: () => void;
}

export function HearthPanel({
  owned,
  resources,
  places,
  level,
  levelName,
  now,
  adventures,
  repository,
  onPouch,
  forecast,
  onPublish,
  onWeakest,
  shown,
  onResearch,
  onGrown,
  onClose,
}: HearthPanelProps) {
  useEscape(true, onClose);
  const [tab, setTab] = useState<KeepTab>('today');
  // The season in play decides which parts of the Keep exist (BRDC-PLAT-001): no Charter
  // before Season 3, so nothing waits on it; no investigator or season tab in Season 1.
  const mod = usePlayedModule();
  const tabOn = (t: (typeof KEEP_TABS)[number]) =>
    (t.id !== 'investigator' || hasFeature(mod, 'investigator')) && (t.id !== 'season' || hasFeature(mod, 'doom')) &&
    (!t.opens || !shown || !hasFeature(mod, 'charter') || shown(t.opens));
  const afterKeepSpend = useCallback(() => {
    void repository?.getResources(now).then(onPouch);
  }, [repository, now, onPouch]);
  const keep = useKeepEconomy(repository, () => now, owned.length, afterKeepSpend);
  // The Fuming Lake is begun and advanced from its own hexes now (BRDC-QUEST-002); the
  // Hearth only says where it stands.
  const questLine = adventures.active
    ? `The Fuming Lake — ${adventures.active.speaker ?? 'under way'}`
    : null;
  const d = dominionOf(owned, now);
  const dark = darkTimeAt(now);
  // Per-resource hourly rate for the Resources rows: the forecast is the accurate one
  // (it carries building production and the dark-time factor), the raw terrain trickle
  // from `dominionOf` fills in any resource the forecast has not resolved yet.
  const perHour: Partial<ResourcePool> = { ...d.perHour };
  for (const k of RESOURCE_KINDS) {
    const f = forecast?.perHour[k] ?? 0;
    if (f > 0) perHour[k] = f;
  }
  const rate = RESOURCE_KINDS.reduce((sum, k) => sum + (perHour[k] ?? 0), 0);
  const producingCount = RESOURCE_KINDS.reduce((sum, k) => sum + d.producing[k], 0);
  // BRDC-ECON-001: a full resource stops earning rather than overflowing silently, and
  // the player is told in words, not left to notice the pouch has quietly stopped moving.
  const full = resources ? RESOURCE_KINDS.some((k) => d.perHour[k] > 0 && resources[k] >= BASE_STORAGE_CAP) : false;

  /*
   * Four tabs, in the order a player asks (BRDC-UX-004; Infinite 2026-09-29 already called
   * the one long column "sekava", and Season 3 made it eleven screens): Today — what comes
   * in and what is at risk; Realm — what you have built; Investigator — who walks for you;
   * Season — what the whole town faces.
   */
  return (
    <GlassPanel as="section" className="hearth-panel" aria-label="Your sanctuary">
      <div className="hearth-panel__head">
        <MetatronsCube size={44} animate={1200} className="hearth-panel__sigil" />
        <div>
          <p className="hearth-panel__title">The Keep</p>
          <p className="hearth-panel__sub">
            Consciousness {level} · {levelName}
          </p>
        </div>
        <RitualButton
          variant="ghost"
          className="hearth-panel__close"
          onClick={onClose}
          aria-label="Close"
        >
          <span aria-hidden>✕</span>
        </RitualButton>
      </div>

      <div className="ledger__tabs" role="tablist" aria-label="The Keep">
        {KEEP_TABS.filter(tabOn).map((t) => (
          <button key={t.id} type="button" role="tab" className="ledger__tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Every tab stays mounted — the gates' daily sync and the Doom's outbox run when the
          Keep opens, as they always did; only what is shown changes (BRDC-UX-004). */}
      <div hidden={tab !== 'today'}>
        <On f="charter"><KeepCharter repository={repository} now={now} onPouch={onPouch} show={{ research: onResearch, hex: onWeakest }} /></On>
        <On f="week"><KeepWeek repository={repository} now={now} /></On>
        <On f="citizens"><KeepCitizens repository={repository} now={now} onPouch={onPouch} onGrown={onGrown ?? (() => {})} /></On>

        <h3 className="hearth-panel__section">The pouch</h3>
        <KeepResources
          resources={resources}
          perHour={perHour}
          producing={producingCount}
          rate={rate}
          resting={d.resting}
          full={full}
          repository={repository}
          now={now}
          onPouch={onPouch}
        />

        <h3 className="hearth-panel__section">What is at risk</h3>
        <KeepRealm
          weakestH3={d.weakest?.h3 ?? null}
          atRisk={d.atRisk}
          firstLossInHours={d.firstLossInHours}
          fading={d.fading}
          dark={dark}
          onPublish={onPublish}
          onWeakest={onWeakest}
        />
      </div>

      <div hidden={tab !== 'realm'}>
        <h3 className="hearth-panel__section">Your realm</h3>
        <NationIdentity owned={owned} />
        <dl className="hearth-panel__stats">
          <div>
            <dt>Warded</dt>
            <dd className="es-numeric">{d.cells}</dd>
          </div>
          <div>
            <dt>Land</dt>
            <dd className="es-numeric">{formatArea(d.areaM2)}</dd>
          </div>
          <div>
            <dt>Strongest</dt>
            <dd className="es-numeric">{Math.round(d.strongest)}</dd>
          </div>
          <div>
            <dt>Temples</dt>
            <dd className="es-numeric">{places.filter((p) => p.kind === 'temple').length}</dd>
          </div>
        </dl>

        <h3 className="hearth-panel__section">The Hearth</h3>
        <HearthGrowth
          repository={repository}
          resources={resources}
          now={now}
          onPouch={onPouch}
          onGrown={onGrown ?? (() => {})}
        />

        <On f="rite-schools"><RiteSchools repository={repository} now={now} /></On>
        <On f="masterworks"><KeepMasterworks repository={repository} now={now} onPouch={onPouch} onRaised={onGrown ?? (() => {})} /></On>

        <h3 className="hearth-panel__section">Mana and temples</h3>
        <ManaPanel keep={keep} pool={resources} />
        <KeepTemples places={places} pool={resources} repository={repository} now={now} onPouch={onPouch} />

        <KeepLegacy repository={repository} now={now} />
      </div>

      <div hidden={tab !== 'investigator'}>
        <On f="gates"><KeepGates repository={repository} now={now} /></On>
        {questLine ? <p className="hearth-panel__line es-numeric">{questLine}</p> : null}
      </div>

      <div hidden={tab !== 'season'}>
        <On f="doom"><KeepDoom now={now} /></On>
        <On f="mysteries"><KeepMysteries repository={repository} now={now} /></On>
        <On f="ambition"><KeepAmbition repository={repository} now={now} /></On>
        <On f="great-people"><KeepGreat repository={repository} now={now} /></On>
        <On f="reckoning"><KeepReckoning repository={repository} now={now} /></On>
        <SeasonBoards repository={repository} now={now} />
      </div>
    </GlassPanel>
  );
}
