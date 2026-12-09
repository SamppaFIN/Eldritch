/**
 * One walk, one tale (BRDC-HAND-001, BRDC-FAST-001, `files/SEASON4-RULES.md` §3).
 *
 * Prelude → encounters on the walk's pace → an epilogue with no test. The Shadow track
 * (agenda) rises with every card and every failure; the Act track rises with clues.
 * Pure: the draw is seeded from the season, the day and where you are; dice take `rng`.
 */
import { rollTest, type Roll } from '../rules/investigator.js';
import { SEAL_DAMAGE, STRIKE_PER_SUCCESS } from '../rules/reckoning.js';
import { baseDice, healMind, loseMind, maxMind, reward } from './adventurer.js';
import { classOf, hasAbility, hasWeakness, type ClassId } from './classes.js';
import { anchorCard } from './content/anchors.js';
import { ENCOUNTERS } from './content/encounters.js';
import { CARD_TERRAIN, TERRAIN_WEIGHT } from './content/terrain.js';
import { KEEP_CARDS, PRELUDES, RECKONING_PRELUDE } from './content/keep.js';
import { OUTWALK_M, OUTWALK_M_SURVEYOR, hardShare, mythosCost, stepsFor } from './pace.js';
import { gainedWithEffect } from './hints.js';
import { mythosChance } from './route.js';
import { seeded, weighted } from './rng.js';
import { fight } from './combat.js';
import { spendExtras } from './extras.js';
import { amuletWard, bagFirst, has, promised, torchFind } from './itemfx.js';
import { BOSSES, bossFor } from './bosses.js';
import { PLACE_CARDS, applyBoon, placeCard, type TalePlaceKind } from './places.js';
import { foeOf, waysOf } from './ways.js';
import type { TerrainKind } from '../types/domain.js';
import type { Adventurer, EncounterCard, TaleEncounterKind, TaleState, ToneZone } from './types.js';
import { ATTRIBUTE_NAME } from './types.js';

export const MIX: Readonly<Record<TaleEncounterKind, number>> = { scene: 55, monster: 18, horror: 12, find: 10, gate: 5 };
export const ACT_NEEDS: readonly number[] = [2, 3, 4];
export const SHADOW_FIRST = 6;
export const HORROR_PER_TALE = 2;
export const CLEAN_ACTS = 4;
export const PRESS_FIND = 0.3;
export const SPELL_PRICE = 1 / 3;
/** Alone, a blow lands three times in four (BRDC-STEPCOIN-001; every tale is walked solo). */
export const SOLO_LOSS = 0.75;
/** Free Mythos cards a familiar route can put in the hand at once. */
export const MYTHOS_HELD = 2;
/** A new adventurer's first cards ask one success, whatever the deck or the weather (play-test 2026-12-05). */
export const GENTLE_CARDS = 2;

export const actNeed = (actsDone: number): number => ACT_NEEDS[Math.min(actsDone, ACT_NEEDS.length - 1)]!;
export const shadowThreshold = (agendas: number): number => SHADOW_FIRST + agendas;
export const taleCard = (id: string): EncounterCard | undefined =>
  ENCOUNTERS.find((c) => c.id === id) ?? BOSSES.find((c) => c.id === id) ?? PLACE_CARDS.find((c) => c.id === id) ?? (id.startsWith('anchor-') ? anchorCard(id.slice(7)) : undefined);
/** A kept card's name for the news line. */
export const gainedName = gainedWithEffect;

/** This tale's act need: the Surveyor measures the first act twice. */
export const taleActNeed = (t: Pick<TaleState, 'actsDone' | 'cls'>): number =>
  actNeed(t.actsDone) + (t.actsDone === 0 && hasWeakness(t.cls, 'measured') ? 1 : 0);
/** This tale's Shadow threshold: Management turns the page sooner for the Smuggler. */
export const taleShadowThreshold = (t: Pick<TaleState, 'agendas' | 'cls'>): number =>
  shadowThreshold(t.agendas) - (hasWeakness(t.cls, 'wanted') ? 1 : 0);

export interface Step {
  tale: TaleState;
  adventurer: Adventurer;
}

export interface BeginInput {
  cls: ClassId;
  seed: string;
  day: string;
  zone: ToneZone;
  fast: boolean;
  now: number;
  distanceM: number;
  /** Dice the aurora gives spells today (winter only). */
  aurora?: number;
  /** The season is in its Reckoning. */
  reckoning?: boolean;
}

export function beginTale(i: BeginInput): TaleState {
  const preludes = PRELUDES.filter((p) => p.zone === i.zone);
  const pool = preludes.length ? preludes : PRELUDES;
  const prelude = i.reckoning ? RECKONING_PRELUDE : pool[Math.floor(seeded(`${i.seed}:${i.day}:${i.now}:prelude`)() * pool.length)]!;
  return {
    ...(i.aurora ? { aurora: i.aurora } : {}), ...(i.reckoning ? { reckoning: true } : {}),
    id: `${i.day}:${i.now}`, cls: i.cls, abilityUsed: false, wardUsed: false, seed: i.seed, zone: i.zone, fast: i.fast,
    startedAt: i.now, startDistanceM: i.distanceM, prelude: prelude.id,
    shadow: hasWeakness(i.cls, 'overdue') ? 1 : 0, agendas: 0, clues: 0, actsDone: 0, encounters: 0, streak: 0,
    follower: false, wounds: {}, spellUsed: false, horrorThisTale: 0,
    lastAt: i.now, lastDistanceM: i.distanceM, seen: [], current: null,
  };
}

/** Lose mind inside a tale: the walk's horror cap, and the news for the card. */
export function hurt(s: Step, n: number, rng: () => number, events: string[], why: string): Step {
  if (n > 0 && !s.tale.wardUsed && hasAbility(s.tale.cls, 'seen-worse')) {
    events.push('Seen worse: the first blow of the walk misses.');
    return { ...s, tale: { ...s.tale, wardUsed: true } };
  }
  // The fraction is carried from blow to blow, never rolled: four blows of 1 cost 3 Mind.
  const owed = (s.tale.carry ?? 0) + n * SOLO_LOSS;
  const lost = Math.max(0, Math.round(owed));
  let tale: TaleState = { ...s.tale, carry: owed - lost };
  if (lost === 0) {
    events.push(`No Mind lost to ${why}: alone, you steady yourself.`);
    return { ...s, tale };
  }
  const allow = s.tale.horrorThisTale < HORROR_PER_TALE;
  const bagged = bagFirst({ tale, adventurer: s.adventurer }, lost, events);
  tale = bagged.tale;
  const c = loseMind(bagged.adventurer, lost, rng, allow);
  events.push(`−${lost} Mind (${why})`);
  if (c.broke) {
    tale = { ...tale, horrorThisTale: tale.horrorThisTale + 1 };
    events.push('Your mind breaks: a horror card goes face down.');
  }
  if (c.madness) events.push(`Three horrors turn over. One stays: madness (${c.madness}).`);
  return { tale, adventurer: c.adventurer };
}

export function shadowCheck(s: Step, rng: () => number, events: string[]): Step {
  const thr = taleShadowThreshold(s.tale);
  if (s.tale.shadow < thr) return s;
  events.push('The Shadow turns a page. Something follows you.');
  const next = { ...s, tale: { ...s.tale, shadow: s.tale.shadow - thr, agendas: s.tale.agendas + 1, follower: true } };
  return hurt(next, 1, rng, events, 'the Shadow');
}

export function actsCheck(s: Step, rng: () => number, events: string[]): Step {
  let { tale, adventurer } = s;
  while (tale.clues >= taleActNeed(tale)) {
    tale = { ...tale, clues: tale.clues - taleActNeed(tale), actsDone: tale.actsDone + 1 };
    const r = reward({ ...adventurer, xp: adventurer.xp + 1, acts: (adventurer.acts ?? 0) + 1 }, rng);
    adventurer = healMind(r.adventurer, 1);
    events.push(`Act ${tale.actsDone} complete: ${gainedName(r.gained)}.`);
    if (adventurer.mind > r.adventurer.mind) events.push('Mind +1 (the act).');
    if (tale.reckoning) {
      tale = { ...tale, dealt: (tale.dealt ?? 0) + SEAL_DAMAGE };
      events.push(`The act binds a thread of it: ${SEAL_DAMAGE} damage to the Ancient One.`);
    }
  }
  return { tale, adventurer };
}

/** The next card, drawn from the season, the day and where you stand (`key`). */
/** A fixed place within reach, and the local day it is drawn on (BRDC-ANCHOR-001). */
export interface AnchorVisit {
  site: string;
  day: string;
}

/** Where the card is drawn: the ground underfoot weights the deck, a fixed place replaces it. */
export interface Where {
  terrain?: TerrainKind;
  anchor?: AnchorVisit;
  /** A winter snowstorm: every test needs one more success (BRDC-WINTER-001). */
  storm?: boolean;
  /** Earlier days this week the route came this way (BRDC-FAST-001). */
  familiar?: number;
  /** A place you found before, within reach (`places.ts`): it deals its own card. */
  place?: TalePlaceKind;
}

function fromDeck(t: TaleState, r: () => number, terrain: TerrainKind | undefined, first = false): EncounterCard {
  // A new adventurer's first card is a scene that pays, and finds never come twice in a row (play-test 2026-12-09, finding 2).
  const last = t.seen.length ? ENCOUNTERS.find((c) => c.id === t.seen[t.seen.length - 1]) : undefined;
  const drawn = weighted(MIX, r());
  const kind = first || (drawn === 'find' && last?.kind === 'find') ? 'scene' : drawn;
  const ofKind = ENCOUNTERS.filter((c) => c.kind === kind && (c.zone === t.zone || c.zone === 'any'));
  // Monsters come in tiers: small ones first, bigger ones once acts are done ("kerroksittain").
  const tiered = kind === 'monster' ? ofKind.filter((c) => foeOf(c).tier <= 1 + t.actsDone) : ofKind;
  const fresh = (tiered.length ? tiered : ofKind).filter((c) => !t.seen.includes(c.id));
  const pool = fresh.length ? fresh : ofKind.length ? ofKind : ENCOUNTERS.filter((c) => c.kind === kind);
  const weights = Object.fromEntries(pool.map((c, i) => [i, terrain && CARD_TERRAIN[c.id]?.includes(terrain) ? TERRAIN_WEIGHT : 1]));
  return pool[Number(weighted(weights, r()))]!;
}


export function drawEncounter(
  t: TaleState, a0: Adventurer, key: string, now: number, distanceM: number, doom: number, rng: () => number, where: Where = {},
): Step {
  // The calling and the tale number in the seed: the demo deals each investigator their own evening (finding 2).
  const r = seeded(`${t.seed}:${t.cls}:${a0.tales}:${key}:${t.encounters}`);
  const { anchor, terrain } = where;
  const fixed = anchor ? anchorCard(anchor.site) : where.place ? placeCard(where.place) : undefined;
  const card = fixed ?? bossFor(t, terrain) ?? fromDeck(t, r, terrain, a0.tales === 0 && t.encounters === 0);
  let a = fixed && anchor ? { ...a0, anchors: { ...a0.anchors, [anchor.site]: anchor.day } } : a0;
  const ramp = (hardShare(doom) - hardShare(0)) / (1 - hardShare(0));
  const ramped = card.diff === 1 && card.kind !== 'find' && r() < ramp ? 2 : card.diff;
  const gentle = a0.tales === 0 && t.encounters < GENTLE_CARDS;
  const storm = where.storm && card.kind !== 'find' && !gentle ? 1 : 0;
  const diff = gentle ? Math.min(1, card.diff) : ramped + storm + (card.kind === 'horror' && hasWeakness(t.cls, 'something-answered') ? 1 : 0);
  const events: string[] = storm ? ['Snowstorm: this test needs one more success.'] : [];
  if (where.familiar && (a.mythos ?? 0) < MYTHOS_HELD && r() < mythosChance(where.familiar)) {
    a = { ...a, mythos: (a.mythos ?? 0) + 1 };
    events.push('This road remembers you: a Mythos card, free.');
  }
  if (hasAbility(t.cls, 'house-call') && t.encounters % 3 === 2 && a.mind < maxMind(a)) {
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
    if (distanceM - t.lastDistanceM >= (hasAbility(t.cls, 'pace-count') ? OUTWALK_M_SURVEYOR : OUTWALK_M)) {
      s = { ...s, tale: { ...s.tale, follower: false } };
      events.push('You outwalked the Follower.');
    } else {
      events.push('The Follower catches up.');
      s = hurt(s, 1, rng, events, 'the Follower');
    }
  }
  s = shadowCheck(s, rng, events);
  if (card.kind === 'find' && card.boon) {
    const b = applyBoon(s, card.boon, events);
    const paid = b.bought === true ? reward(b.adventurer, rng) : null;
    const pass = b.bought !== false;
    return { adventurer: paid?.adventurer ?? b.adventurer, tale: { ...b.tale, current: { cardId: card.id, phase: 'result', diff, pass, message: pass ? card.pass : card.fail, events, ...(paid ? { gained: paid.gained } : {}) } } };
  }
  if (card.kind === 'find') {
    const got = card.gives ? promised(s.adventurer, card.gives, events) : reward(s.adventurer, rng);
    s = { adventurer: got.adventurer, tale: s.tale };
    return { ...s, tale: { ...s.tale, current: { cardId: card.id, phase: 'result', diff, pass: true, message: card.pass, gained: got.gained, events } } };
  }
  return { ...s, tale: { ...s.tale, current: { cardId: card.id, phase: 'choose', diff, events, arrived: events.length } } };
}

export interface Extras {
  skill?: boolean;
  spell?: boolean;
  mythos?: boolean;
  /** The soldier gives up a carried item, and the next blow misses (design plan, Rourke). */
  sacrifice?: boolean;
}

/** A held spell made for this kind of card adds one die more. */
export const spellSuits = (a: Adventurer, card: EncounterCard): boolean =>
  a.spells.some((id) => KEEP_CARDS.find((k) => k.id === id)?.vs === card.kind);

/** Dice a spell adds to this card: two, one more against its own kind, ± the aurora's day. */
export const spellDice = (t: Pick<TaleState, 'aurora'>, a: Adventurer, card: EncounterCard): number =>
  Math.max(1, 2 + (spellSuits(a, card) ? 1 : 0) + (t.aurora ?? 0));

/** A Mythos card can be played: one held free, or the steps to buy one. */
export const canMythos = (t: Pick<TaleState, 'fast'>, a: Adventurer): boolean => (a.mythos ?? 0) > 0 || a.steps >= mythosCost(t.fast);

/** Successes an option needs: the card's own first, any other one more. */
export const optionNeed = (diff: number, index: number): number => (index === 0 ? diff : diff + 1);

/** Dice an option would roll now, before the player's extras. */
export function optionDice(t: TaleState, a: Adventurer, card: EncounterCard, index: number): number {
  const attr = (card.kind === 'monster' ? waysOf(card)[index] : card.options[index])!.attr;
  const crowbar = card.kind === 'monster' && hasAbility(t.cls, 'crowbar') ? 1 : 0;
  const against = a.items.filter((id) => KEEP_CARDS.find((k) => k.id === id)?.vs === card.kind).length;
  return Math.max(1, baseDice(a, attr) - (t.wounds[attr] ?? 0) + (t.streak >= 2 ? 1 : 0) + crowbar + against);
}

export function choose(t: TaleState, a: Adventurer, index: number, extras: Extras, rng: () => number): Step {
  const p = t.current;
  const card = p ? taleCard(p.cardId) : undefined;
  if (p?.phase === 'choose' && card?.kind === 'monster') return fight(t, a, index, extras, rng);
  if (!p || p.phase !== 'choose' || !card || !card.options[index]) return { tale: t, adventurer: a };
  const events = [...p.events];
  const spent = spendExtras({ tale: t, adventurer: a }, card, extras, rng, events);
  const s = spent.s;
  const dice = optionDice(t, a, card, index) + spent.bonus;
  const roll = rollTest(dice, optionNeed(p.diff, index), 'normal', rng);
  const attrHere = card.options[index]!.attr;
  const canAbility = !s.tale.abilityUsed && ((hasAbility(t.cls, 'cross-reference') && attrHere === 'attention') || (hasAbility(t.cls, 'second-take') && attrHere === 'composure'));
  if (!roll.pass && ((roll.successes === roll.need - 1 && s.tale.clues > 0) || canAbility)) {
    const rolled = { ...p, phase: 'rolled' as const, optionIndex: index, faces: roll.faces, need: roll.need, successes: roll.successes, canAbility, events };
    return { ...s, tale: { ...s.tale, current: rolled } };
  }
  return settle(s, card, index, roll, rng, events, false);
}

/** Short by one: spend a clue and roll the first failed die again. */
export function rerollWithClue(t: TaleState, a: Adventurer, rng: () => number): Step {
  const p = t.current;
  const card = p ? taleCard(p.cardId) : undefined;
  if (!p || p.phase !== 'rolled' || !card || !p.faces || p.need === undefined || t.clues < 1) return { tale: t, adventurer: a };
  const i = p.faces.findIndex((f) => f < 5);
  const faces = p.faces.map((f, j) => (j === i ? 1 + Math.floor(rng() * 6) : f));
  const successes = faces.filter((f) => f >= 5).length;
  const roll: Roll = { faces, successes, need: p.need, pass: successes >= p.need, luck: 'normal' };
  return settle({ tale: { ...t, clues: t.clues - 1 }, adventurer: a }, card, p.optionIndex ?? 0, roll, rng, [...p.events, '−1 clue (the reroll).'], false);
}

/** Short by one, and keep the clue. */
export function acceptRoll(t: TaleState, a: Adventurer, rng: () => number): Step {
  const p = t.current;
  const card = p ? taleCard(p.cardId) : undefined;
  if (!p || p.phase !== 'rolled' || !card || !p.faces || p.need === undefined) return { tale: t, adventurer: a };
  const roll: Roll = { faces: p.faces, successes: p.successes ?? 0, need: p.need, pass: false, luck: 'normal' };
  return settle({ tale: t, adventurer: a }, card, p.optionIndex ?? 0, roll, rng, [...p.events], false);
}

/** The Librarian's Cross-Reference: once a walk, every failed die of an Attention test again. */
export function crossReference(t: TaleState, a: Adventurer, rng: () => number): Step {
  const p = t.current;
  const card = p ? taleCard(p.cardId) : undefined;
  if (!p || p.phase !== 'rolled' || !p.canAbility || !card || !p.faces || p.need === undefined) return { tale: t, adventurer: a };
  const faces = p.faces.map((f) => (f >= 5 ? f : 1 + Math.floor(rng() * 6)));
  const successes = faces.filter((f) => f >= 5).length;
  const roll: Roll = { faces, successes, need: p.need, pass: successes >= p.need, luck: 'normal' };
  const events = [...p.events, `${classOf(t.cls).ability.name}: every failed die rolled again.`];
  return settle({ tale: { ...t, abilityUsed: true }, adventurer: a }, card, p.optionIndex ?? 0, roll, rng, events, false);
}

function settle(s0: Step, card: EncounterCard, index: number, roll: Roll, rng: () => number, events: string[], pressed: boolean): Step {
  const attr = card.options[index]!.attr;
  let s = s0;
  let gained: string | undefined;
  if (roll.pass) {
    const clues = pressed ? 1 : card.kind === 'gate' ? 2 : card.kind === 'horror' ? 0 : roll.need;
    s = { ...s, tale: { ...s.tale, clues: s.tale.clues + clues, gathered: (s.tale.gathered ?? 0) + clues, streak: 0 } };
    if (clues) events.push(`+${clues} clue${clues > 1 ? 's' : ''}`);
    if (s.tale.reckoning && card.kind === 'monster' && !pressed) {
      const dmg = roll.successes * STRIKE_PER_SUCCESS;
      s = { ...s, tale: { ...s.tale, dealt: (s.tale.dealt ?? 0) + dmg } };
      events.push(`It was one of the Ancient One’s: ${dmg} damage to it.`);
    }
    if (card.kind === 'gate' || (pressed && rng() < PRESS_FIND)) {
      const got = reward(s.adventurer, rng);
      s = { ...s, adventurer: got.adventurer };
      gained = got.gained;
    }
    if (attr === 'courage' && s.tale.follower && card.kind !== 'monster') {
      s = { ...s, tale: { ...s.tale, follower: false } };
      events.push('You turn and face the Follower. It goes.');
    }
    s = torchFind(s, card.kind, events);
    s = actsCheck(s, rng, events);
  } else {
    s = { ...s, tale: { ...s.tale, streak: s.tale.streak + 1 } };
    if (pressed && hasAbility(s.tale.cls, 'deep-pockets')) events.push('Deep pockets: you slip away with nothing lost.');
    else if (pressed) s = hurt(s, 1, rng, events, 'going too deep');
    else if (card.kind === 'monster') {
      events.push('It follows you now.');
      s = hurt({ ...s, tale: { ...s.tale, follower: true } }, 1, rng, events, 'the monster');
    } else if (card.kind === 'scene' && rng() < 0.5) {
      s = { ...s, tale: { ...s.tale, wounds: { ...s.tale.wounds, [attr]: 1 }, shadow: s.tale.shadow + 1 } };
      events.push(`A wound: −1 die to ${ATTRIBUTE_NAME[attr]} for this walk.`, 'Shadow +1.');
    } else if (card.kind === 'horror' && has(s, 'amulet')) {
      s = amuletWard(s, events)!;
    } else {
      events.push('Shadow +1.');
      s = hurt({ ...s, tale: { ...s.tale, shadow: s.tale.shadow + 1 } }, card.kind === 'scene' ? 1 : 2, rng, events, `the ${card.kind === 'gate' ? 'window' : card.kind}`);
    }
  }
  s = shadowCheck(s, rng, events);
  const message = pressed ? (roll.pass ? 'Deeper, and you find the edge of something true.' : 'Too deep.') : roll.pass ? card.pass : card.fail;
  const base = s0.tale.current;
  const current = {
    cardId: card.id, phase: 'result' as const, diff: base?.diff ?? card.diff, optionIndex: index,
    faces: roll.faces, need: roll.need, successes: roll.successes, pass: roll.pass, pressed, message, events,
    arrived: pressed ? 0 : (base?.arrived ?? 0), ...(gained ? { gained } : {}),
  };
  return { ...s, tale: { ...s.tale, current } };
}

/** *Deeper?* — only after a won scene, and only once. */
export function canPress(t: TaleState): boolean {
  const p = t.current;
  return !!p && p.phase === 'result' && p.pass === true && !p.pressed && taleCard(p.cardId)?.kind === 'scene';
}

export function pressOn(t: TaleState, a: Adventurer, rng: () => number): Step {
  const p = t.current;
  const card = p ? taleCard(p.cardId) : undefined;
  if (!p || !card || !canPress(t)) return { tale: t, adventurer: a };
  const index = p.optionIndex ?? 0;
  const roll = rollTest(optionDice(t, a, card, index), 2, 'normal', rng);
  return settle({ tale: t, adventurer: a }, card, index, roll, rng, [], true);
}

/** Back to walking. */
export const dismiss = (t: TaleState): TaleState => ({ ...t, current: null });

export function addSteps(a: Adventurer, metres: number): Adventurer {
  return metres > 0 ? { ...a, steps: a.steps + stepsFor(metres) } : a;
}
