/**
 * One walk, one tale (BRDC-HAND-001, BRDC-FAST-001, `files/SEASON4-RULES.md` §3).
 *
 * Prelude → encounters on the walk's pace → an epilogue with no test. The Shadow track
 * (agenda) rises with every card and every failure; the Act track rises with clues.
 * Pure: the draw is seeded from the season, the day and where you are; dice take `rng`.
 */
import { rollTest, type Roll } from '../rules/investigator.js';
import { SEAL_DAMAGE, STRIKE_PER_SUCCESS } from '../rules/reckoning.js';
import { baseDice, healMind, loseMind } from './adventurer.js';
import { grant } from './offer.js';
import { XP_ACT, XP_TEST, earn } from './growth.js';
import { hasRelic } from './relics.js';
import { chapterOf } from './story.js';
import { DAY_DICE } from './rhythm.js';
import { once } from './talents.js';
import { hasAbility, hasWeakness } from './classes.js';
import { anchorCard } from './content/anchors.js';
import { ENCOUNTERS } from './content/encounters.js';
import { KEEP_CARDS } from './content/keep.js';
import { mythosCost, stepsFor } from './pace.js';
import { gainedWithEffect } from './hints.js';
import { fight } from './combat.js';
import { spendExtras } from './extras.js';
import { amuletWard, bagFirst, has, torchFind } from './itemfx.js';
import { BOSSES, isBoss } from './bosses.js';
import { SIGN_CARDS, lessonDice, lessonLine, noteSign, signOf } from './signs.js';
import { PLACE_CARDS } from './places.js';
import { wayAttr } from './ways.js';
import { BOLD_SHADOW, dealOf, payPrice, payTrade, priceBlock } from './deals.js';
import { toThen, twoStage } from './twostage.js';
import type { Adventurer, EncounterCard, TaleState } from './types.js';
import { ATTRIBUTE_NAME } from './types.js';

/** Acts and the Shadow race evenly for a careful player (`pnpm sim:tale`, BRDC-BALANCE-001). */
export const ACT_NEEDS: readonly number[] = [4, 4, 5];
export const SHADOW_TURNS = 5;
/** However many rounds have been walked, the Shadow never turns sooner than this. */
export const SHADOW_LEAST = 3;
export const HORROR_PER_TALE = 2;
/** The first round begins gently: a walk in these chapters takes at most one Horror (BRDC-BALANCE-002). */
export const GENTLE_CHAPTERS = 2;
export const horrorCap = (t: Pick<TaleState, 'chapter' | 'cycle'>): number =>
  (t.cycle ?? 1) === 1 && (t.chapter ?? 1) <= GENTLE_CHAPTERS ? 1 : HORROR_PER_TALE;
export const CLEAN_ACTS = 3;
export const PRESS_FIND = 0.3;
export const SPELL_PRICE = 1 / 3;

export const actNeed = (actsDone: number): number => ACT_NEEDS[Math.min(actsDone, ACT_NEEDS.length - 1)]!;
export const taleCard = (id: string): EncounterCard | undefined =>
  ENCOUNTERS.find((c) => c.id === id) ?? INTERLUDE_CARDS.find((c) => c.id === id) ?? BOSSES.find((c) => c.id === id) ?? SIGN_CARDS.find((c) => c.id === id) ?? PLACE_CARDS.find((c) => c.id === id) ?? (id.startsWith('anchor-') ? anchorCard(id.slice(7)) : undefined);
/** A kept card's name for the news line. */
export const gainedName = gainedWithEffect;

/** This tale's act need: the Surveyor measures the first act twice. */
export const taleActNeed = (t: Pick<TaleState, 'actsDone' | 'cls' | 'relics'>): number =>
  actNeed(t.actsDone) + (t.actsDone === 0 && hasWeakness(t.cls, 'measured') ? 1 : 0) - (t.actsDone === 0 && hasRelic(t, 'second-ticket') ? 1 : 0);
/** This tale's Shadow threshold: Management turns the page sooner for the Smuggler. */
export const taleShadowThreshold = (t: Pick<TaleState, 'cls' | 'relics' | 'cycle'>): number =>
  Math.max(SHADOW_LEAST, SHADOW_TURNS - (hasWeakness(t.cls, 'wanted') ? 1 : 0) + (hasRelic(t, 'unwound-clock') ? 1 : 0) - Math.min(2, Math.max(0, (t.cycle ?? 1) - 1)));

export interface Step {
  tale: TaleState;
  adventurer: Adventurer;
}

import { INTERLUDE_CARDS, answerInterlude } from './interludes.js';
export { beginTale, type BeginInput } from './begin.js';
export { GENTLE_CARDS, HOUSE_CALL, MIX, MYTHOS_HELD, drawEncounter, type AnchorVisit, type Where } from './draw.js';

/** Lose mind inside a tale: the walk's horror cap, and the news for the card. */
export function hurt(s: Step, n: number, rng: () => number, events: string[], why: string): Step {
  if (n > 0 && !s.tale.wardUsed && hasAbility(s.tale.cls, 'seen-worse')) {
    events.push('Seen worse: the first blow of the walk misses.');
    return { ...s, tale: { ...s.tale, wardUsed: true } };
  }
  const lost = Math.max(0, n);
  let tale: TaleState = s.tale;
  if (!lost) return s;
  const allow = s.tale.horrorThisTale < horrorCap(s.tale);
  const bagged = bagFirst({ tale, adventurer: s.adventurer }, lost, events);
  tale = bagged.tale;
  const c = loseMind(bagged.adventurer, lost, rng, allow);
  const took = c.broke ? lost : bagged.adventurer.mind - c.adventurer.mind;
  events.push(took > 0 || c.broke ? `−${took} Mind (${why})` : `Your mind bends but holds (${why}).`);
  if (!c.broke && c.adventurer.mind <= 2) {
    const m = once({ tale, adventurer: c.adventurer }, 'mend', events);
    if (m.fired) {
      tale = m.s.tale;
      c.adventurer = healMind(c.adventurer, 2);
    }
  }
  if (c.broke) {
    tale = { ...tale, horrorThisTale: tale.horrorThisTale + 1 };
    events.push('Your mind breaks: a horror card goes face down.');
  }
  if (c.madness) events.push(`The horrors turn over. One stays: madness (${c.madness}).`);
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
    const paid = earn({ tale, adventurer: { ...adventurer, acts: (adventurer.acts ?? 0) + 1 } }, XP_ACT);
    const r = grant(paid.tale, paid.adventurer, rng);
    tale = r.tale;
    adventurer = healMind(r.adventurer, 1);
    // The act moves the chapter's story (BRDC-LORE-004); the reward is the choice under it.
    const line = chapterOf(adventurer).chapter.acts[tale.actsDone - 1];
    events.push(line ? `Act ${tale.actsDone} complete: ${line}` : `Act ${tale.actsDone} complete.`);
    if (adventurer.mind > r.adventurer.mind) events.push('Mind +1 (the act).');
    if (tale.reckoning) {
      tale = { ...tale, dealt: (tale.dealt ?? 0) + SEAL_DAMAGE };
      events.push(`The act binds a thread of it: ${SEAL_DAMAGE} damage to the Ancient One.`);
    }
  }
  return { tale, adventurer };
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

/** Dice an option would roll now, before the player's extras. */
export function optionDice(t: TaleState, a: Adventurer, card: EncounterCard, index: number): number {
  const attr = wayAttr(card, a, index);
  const crowbar = card.kind === 'monster' && hasAbility(t.cls, 'crowbar') ? 1 : 0;
  // The mill's magnet has hold of everything you carry (foefx.ts).
  const free = card.foe?.special === 'magnet' ? { ...a, items: [] } : a;
  const against = free.items.filter((id) => KEEP_CARDS.find((k) => k.id === id)?.vs === card.kind).length;
  const day = t.firstToday && t.encounters === 1 ? DAY_DICE : 0;
  // What the signs taught, on the last day (BRDC-STORY-009).
  const learned = isBoss(card.id) ? lessonDice(a, t.cycle ?? 1) : 0;
  return Math.max(1, baseDice(free, attr) - (t.wounds[attr] ?? 0) + (t.streak >= 2 ? 1 : 0) + crowbar + against + day + learned);
}

export function choose(t: TaleState, a: Adventurer, index: number, extras: Extras, rng: () => number): Step {
  const p = t.current;
  const card = p ? taleCard(p.cardId) : undefined;
  if (p?.phase === 'choose' && card?.kind === 'monster') return fight(t, a, index, extras, rng);
  if (card?.kind === 'interlude') return answerInterlude(t, a, index, rng);
  if (!p || p.phase !== 'choose' || !card || !card.options[index]) return { tale: t, adventurer: a };
  const deal = dealOf(card, index, p.diff, p.storm);
  if (priceBlock(deal, t, a)) return { tale: t, adventurer: a };
  const events = [...p.events];
  const spent = spendExtras({ tale: t, adventurer: a }, card, extras, rng, events);
  const dice = optionDice(t, a, card, index) + spent.bonus;
  let roll = rollTest(dice, deal.need, 'normal', rng);
  let s = payPrice(spent.s, deal, events);
  if (!roll.pass) {
    const r = once(s, 'retry', events);
    if (r.fired) {
      s = r.s;
      const faces = roll.faces.map((f) => (f >= 5 ? f : 1 + Math.floor(rng() * 6)));
      const successes = faces.filter((f) => f >= 5).length;
      roll = { ...roll, faces, successes, pass: successes >= roll.need };
    }
  }
  const attrHere = card.options[index]!.attr;
  const canAbility = !s.tale.abilityUsed && ((hasAbility(t.cls, 'cross-reference') && attrHere === 'attention') || (hasAbility(t.cls, 'second-take') && attrHere === 'composure'));
  if (!roll.pass && ((roll.successes === roll.need - 1 && s.tale.clues > 0) || canAbility)) {
    const rolled = { ...p, phase: 'rolled' as const, optionIndex: index, faces: roll.faces, need: roll.need, successes: roll.successes, canAbility, events };
    return { ...s, tale: { ...s.tale, current: rolled } };
  }
  return settle(s, card, index, roll, rng, events, false);
}

export { acceptRoll, crossReference, rerollWithClue } from './reroll.js';
export { BOLD_FIND, THEN_DICE, follow, thenCard, thenChance, thenDice, thenNeed, thenOf, twoStage } from './twostage.js';

/**
 * Settle a roll. A two-stage card's first roll (BRDC-STORY-004) turns to its second beat
 * instead: a pass pays now, a miss holds its harm until the second beat says (`twostage.ts`).
 * `final` settles it all the same: the second beat's own miss, a try-again from the map.
 */
export function settle(s0: Step, card: EncounterCard, index: number, roll: Roll, rng: () => number, events: string[], pressed: boolean, final = false): Step {
  const staged = !pressed && !final && twoStage(card);
  if (staged && !roll.pass) {
    // The bold way's own risk lands at once; the card's harm waits for the second beat.
    if (dealOf(card, index, card.diff).kind !== 'bold') return toThen(s0, card, index, roll, events);
    events.push(`You reached too far: Shadow +${BOLD_SHADOW}.`);
    return toThen(shadowCheck({ ...s0, tale: { ...s0.tale, shadow: s0.tale.shadow + BOLD_SHADOW } }, rng, events), card, index, roll, events);
  }
  const attr = card.options[index]!.attr;
  let s = s0;
  let gained: string | undefined;
  if (roll.pass) {
    const table = s0.tale.current;
    const deal = dealOf(card, index, table?.diff ?? card.diff, table?.storm);
    const base = pressed ? 1 : card.kind === 'monster' ? roll.need : deal.clues;
    const windfall = base > 0 ? once(s, 'windfall', events) : { s, fired: false };
    s = windfall.s;
    const clues = windfall.fired ? base * 2 : base;
    s = earn({ ...s, tale: { ...s.tale, clues: s.tale.clues + clues, gathered: (s.tale.gathered ?? 0) + clues, streak: 0 } }, XP_TEST);
    if (clues) events.push(`+${clues} clue${clues > 1 ? 's' : ''}`);
    if (s.tale.reckoning && card.kind === 'monster' && !pressed) {
      const dmg = roll.successes * STRIKE_PER_SUCCESS;
      s = { ...s, tale: { ...s.tale, dealt: (s.tale.dealt ?? 0) + dmg } };
      events.push(`It was one of the Ancient One’s: ${dmg} damage to it.`);
    }
    if (!pressed) s = payTrade(s, deal, events);
    if (pressed ? rng() < PRESS_FIND : deal.find) {
      const got = grant(s.tale, s.adventurer, rng);
      s = { tale: got.tale, adventurer: got.adventurer };
      gained = got.gained;
    }
    if (attr === 'courage' && s.tale.follower && card.kind !== 'monster' && deal.trade !== 'dare') {
      s = { ...s, tale: { ...s.tale, follower: false } };
      events.push('You turn and face the Follower. It goes.');
    }
    s = torchFind(s, card.kind, events);
    if (signOf(card.id)) {
      s = { ...s, adventurer: noteSign(s.adventurer, card.id, s.tale.cycle ?? 1, 'held') };
      events.push(lessonLine(s.adventurer, s.tale.cycle ?? 1));
    }
    s = actsCheck(s, rng, events);
  } else {
    s = { ...s, tale: { ...s.tale, streak: s.tale.streak + 1 } };
    const shadow0 = s.tale.shadow;
    const calm = card.kind === 'horror' && !pressed ? once(s, 'calm', events) : { s, fired: false };
    s = calm.s;
    if (calm.fired) events.push('The horror passes over you.');
    else if (pressed && hasAbility(s.tale.cls, 'deep-pockets')) events.push('Deep pockets: you slip away with nothing lost.');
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
    if (s.tale.shadow > shadow0) {
      const q = once(s, 'quiet', events);
      if (q.fired) s = { ...q.s, tale: { ...q.s.tale, shadow: shadow0 } };
    }
  }
  s = shadowCheck(s, rng, events);
  if (staged) return toThen(s, card, index, roll, events, gained);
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
  return !!p && p.phase === 'result' && p.pass === true && !p.pressed && !p.first && taleCard(p.cardId)?.kind === 'scene';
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
export const dismiss = (t: TaleState): TaleState => {
  const { offer: _done, ...rest } = t;
  return { ...rest, current: null };
};

export function addSteps(a: Adventurer, metres: number): Adventurer {
  return metres > 0 ? { ...a, steps: a.steps + stepsFor(metres) } : a;
}
