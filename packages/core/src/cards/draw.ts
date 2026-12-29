/**
 * The next card (BRDC-HAND-001): which one comes, how hard it is tonight, and what arrives
 * with it — the Shadow's step, the Follower, a free Mythos card on a familiar road.
 *
 * Pure: the draw is seeded from the season, the day and where you are; dice take `rng`.
 */
import { healMind, maxMind } from './adventurer.js';
import { grant } from './offer.js';
import { noteNemesis } from './nemesis.js';
import { hasAbility, hasWeakness } from './classes.js';
import { anchorCard } from './content/anchors.js';
import { ENCOUNTERS } from './content/encounters.js';
import { CARD_TERRAIN, TERRAIN_WEIGHT } from './content/terrain.js';
import { OUTWALK_M, OUTWALK_M_SURVEYOR, hardShare } from './pace.js';
import { mythosChance } from './route.js';
import { seeded, weighted } from './rng.js';
import { promised } from './itemfx.js';
import { bossFor, isBoss } from './bosses.js';
import { noteSign, signFor } from './signs.js';
import { applyBoon, placeCard, type TalePlaceKind } from './places.js';
import { foeOf } from './ways.js';
import { comesBack, interludeFor, noteLaugh } from './interludes.js';
import { stormLine } from './deals.js';
import { hurt, shadowCheck, taleCard, type Step } from './tale.js';
import type { TerrainKind } from '../types/domain.js';
import type { Adventurer, EncounterCard, TaleEncounterKind, TaleState } from './types.js';

export const MIX: Readonly<Record<TaleEncounterKind, number>> = { scene: 55, monster: 18, horror: 12, find: 10, gate: 5, interlude: 0 };
/** Free Mythos cards a familiar route can put in the hand at once. */
export const MYTHOS_HELD = 2;
/** The doctor tends herself every this many cards (`house-call`). */
export const HOUSE_CALL = 4;
/** A new adventurer's first cards ask one success, whatever the deck or the weather (play-test 2026-12-05). */
export const GENTLE_CARDS = 2;
/** The share of easy cards each chapter past the first makes hard (BRDC-BALANCE-001). */
export const CHAPTER_RAMP = 0.15;

/** A fixed place within reach, and the local day it is drawn on (BRDC-ANCHOR-001). */
export interface AnchorVisit {
  site: string;
  day: string;
}

/** Where the card is drawn: the ground underfoot weights the deck, a fixed place replaces it. */
export interface Where {
  terrain?: TerrainKind;
  anchor?: AnchorVisit;
  /** A winter snowstorm: one way is shelter, the bold one needs one more (BRDC-WINTER-002). */
  storm?: boolean;
  /** Earlier days this week the route came this way (BRDC-FAST-001). */
  familiar?: number;
  /** A place you found before, within reach (`places.ts`): it deals its own card. */
  place?: TalePlaceKind;
  /** Every card met before, oldest first (BRDC-CARD-008): the app's Journal. */
  met?: readonly string[];
}

/** What the deck offers of these: the ones never met; once all are, the half met longest ago (BRDC-CARD-008). */
function unworn(cards: readonly EncounterCard[], met: readonly string[]): readonly EncounterCard[] {
  const unmet = cards.filter((c) => !met.includes(c.id));
  if (unmet.length) return unmet;
  return [...cards].sort((x, y) => met.lastIndexOf(x.id) - met.lastIndexOf(y.id)).slice(0, Math.ceil(cards.length / 2));
}

function fromDeck(t: TaleState, r: () => number, { terrain, met = [] }: Where, first = false): EncounterCard {
  // A new adventurer's first card is a scene that pays, and finds never come twice in a row (play-test 2026-12-09, finding 2).
  const last = t.seen.length ? ENCOUNTERS.find((c) => c.id === t.seen[t.seen.length - 1]) : undefined;
  const drawn = weighted(MIX, r());
  const kind = first || (drawn === 'find' && last?.kind === 'find') ? 'scene' : drawn;
  const ofKind = ENCOUNTERS.filter((c) => c.kind === kind && (c.zone === t.zone || c.zone === 'any'));
  // Monsters come in tiers: small ones first, bigger ones once acts are done ("kerroksittain").
  const tiered = kind === 'monster' ? ofKind.filter((c) => foeOf(c).tier <= 1 + t.actsDone) : ofKind;
  const fresh = (tiered.length ? tiered : ofKind).filter((c) => !t.seen.includes(c.id));
  const pool = fresh.length ? unworn(fresh, met) : ofKind.length ? ofKind : ENCOUNTERS.filter((c) => c.kind === kind);
  const weights = Object.fromEntries(pool.map((c, i) => [i, terrain && CARD_TERRAIN[c.id]?.includes(terrain) ? TERRAIN_WEIGHT : 1]));
  return pool[Number(weighted(weights, r()))]!;
}

/** The next card, drawn from the season, the day and where you stand (`key`). */
export function drawEncounter(
  t: TaleState, a0: Adventurer, key: string, now: number, distanceM: number, doom: number, rng: () => number, where: Where = {},
): Step {
  // The calling and the tale number in the seed: the demo deals each investigator their own evening (finding 2).
  if (t.offer) {
    const { offer: _done, ...rest } = t;
    t = rest;
  }
  const r = seeded(`${t.seed}:${t.cls}:${a0.tales}:${key}:${t.encounters}`);
  const { anchor, terrain } = where;
  const fixed = anchor ? anchorCard(anchor.site) : where.place ? placeCard(where.place) : undefined;
  const last = t.seen[t.seen.length - 1];
  const light = fixed ? undefined : interludeFor(t, a0, last && taleCard(last)?.kind, seeded(`${t.seed}:light:${a0.tales}:${key}:${t.encounters}`));
  const card = fixed ?? signFor(t, a0) ?? bossFor(t, terrain) ?? light ?? fromDeck(t, r, where, a0.tales === 0 && t.encounters === 0);
  let a = fixed && anchor ? { ...a0, anchors: { ...a0.anchors, [anchor.site]: anchor.day } } : a0;
  const outwalk = hasAbility(t.cls, 'pace-count') ? OUTWALK_M_SURVEYOR : OUTWALK_M;
  if (card === light) {
    // A light moment (BRDC-EVENT-003): no dice, no step of the Shadow, and the Follower waits outside.
    const alone = !t.follower || distanceM - t.lastDistanceM >= outwalk;
    return { adventurer: noteLaugh(a, card.id), tale: { ...t, encounters: t.encounters + 1, lastAt: now, lastDistanceM: distanceM, seen: [...t.seen, card.id], light: true, follower: !alone, current: { cardId: card.id, phase: 'choose', diff: 1, events: [] } } };
  }
  if (isBoss(card.id)) a = noteNemesis(a, card.id, false);
  a = noteSign(a, card.id, t.cycle ?? 1, 'seen');
  // The season's doom hardens the deck, and so does each chapter: a walker grows, and so does what waits.
  const ramp = Math.max((hardShare(doom) - hardShare(0)) / (1 - hardShare(0)), ((t.chapter ?? 1) - 1) * CHAPTER_RAMP);
  const ramped = card.diff === 1 && card.kind !== 'find' && r() < ramp ? 2 : card.diff;
  const gentle = a0.tales === 0 && t.encounters < GENTLE_CARDS;
  const storm = !!where.storm && card.kind !== 'find' && !gentle;
  const diff = gentle ? Math.min(1, card.diff) : ramped + (card.kind === 'horror' && hasWeakness(t.cls, 'something-answered') ? 1 : 0);
  const events: string[] = storm ? [stormLine(card)] : [];
  if (where.familiar && (a.mythos ?? 0) < MYTHOS_HELD && r() < mythosChance(where.familiar)) {
    a = { ...a, mythos: (a.mythos ?? 0) + 1 };
    events.push('This road remembers you: a Mythos card, free.');
  }
  if (hasAbility(t.cls, 'house-call') && t.encounters % HOUSE_CALL === HOUSE_CALL - 1 && a.mind < maxMind(a)) {
    a = healMind(a, 1);
    events.push('House call: you tend yourself. Mind +1.');
  }
  let s: Step = {
    adventurer: a,
    tale: {
      ...t, encounters: t.encounters + 1, lastAt: now, lastDistanceM: distanceM,
      seen: [...t.seen, card.id], shadow: t.shadow + 1, wounds: t.wounds,
    },
  };
  if (t.follower) {
    if (distanceM - t.lastDistanceM >= outwalk) {
      s = { ...s, tale: { ...s.tale, follower: false } };
      events.push('You outwalked the Follower.');
    } else {
      events.push('The Follower catches up.');
      s = hurt(s, 1, rng, events, 'the Follower');
    }
  }
  s = shadowCheck(s, rng, events);
  const old = comesBack(s, rng, events);
  s = old.s;
  const back = old.back ? { back: old.back } : {};
  if (card.kind === 'find' && card.boon) {
    const b = applyBoon(s, card.boon, events);
    return { adventurer: b.adventurer, tale: { ...b.tale, current: { cardId: card.id, phase: 'result', diff, pass: true, message: card.pass, events, ...back } } };
  }
  if (card.kind === 'find') {
    const got = card.gives ? { ...promised(s.adventurer, card.gives, events), tale: s.tale } : grant(s.tale, s.adventurer, rng);
    s = { adventurer: got.adventurer, tale: got.tale };
    return { ...s, tale: { ...s.tale, current: { cardId: card.id, phase: 'result', diff, pass: true, message: card.pass, gained: got.gained, events, ...back } } };
  }
  return { ...s, tale: { ...s.tale, current: { cardId: card.id, phase: 'choose', diff, ...(storm ? { storm } : {}), events, arrived: events.length, ...back } } };
}
