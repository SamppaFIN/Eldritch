/**
 * Monster fights (Infinite 2026-12-05, "HIRVIÖTAISTELU": *"Hyökkää / Puolusta / Käytä
 * esinettä tai kykyä / Pakene"*, *"Hirviöllä on statsit: Voima, Kestävyys, Erityiskyky"*).
 *
 * A round is one roll. Attack: every 5–6 is a hit, enough hits beat it. Hold your ground:
 * make the card's number and its blow misses, and your next attack has a die more. Flee:
 * make the card's number and you are away; miss and it follows you. A monster still standing
 * strikes back. After three rounds it slips into the dark and follows you. Items, skills,
 * spells and Mythos cards add dice to any way, as on every card.
 *
 * Pure: dice take `rng`.
 */
import { rollTest, type Roll } from '../rules/investigator.js';
import { STRIKE_PER_SUCCESS } from '../rules/reckoning.js';
import { grant } from './offer.js';
import { XP_BOSS, XP_TEST, earn } from './growth.js';
import { giveRelic, hasRelic } from './relics.js';
import { once } from './talents.js';
import { noteNemesis } from './nemesis.js';
import { KEEP_CARDS } from './content/keep.js';
import { actsCheck, hurt, optionDice, shadowCheck, taleCard, type Extras, type Step } from './tale.js';
import { spendExtras } from './extras.js';
import { isBoss } from './bosses.js';
import { ROUNDS, SPOILS, foeOf, toughnessFor, waysOf } from './ways.js';
import { fightNeed } from './deals.js';
import { mythosCost } from './pace.js';
import { foeAgainst } from './itemfx.js';
import { hasAbility } from './classes.js';
import { follows, mightNow, mightText, roundEnds, roundsOf, strike as strikes } from './foefx.js';
import type { Adventurer, EncounterCard, PendingEncounter, TaleState } from './types.js';

type Fight = NonNullable<PendingEncounter['fight']>;

function done(s: Step, card: EncounterCard, index: number, roll: Roll, rng: () => number, pass: boolean, message: string, events: string[], gained?: string): Step {
  const p = s.tale.current!;
  const tale = { ...s.tale, streak: pass ? 0 : s.tale.streak + 1 };
  const next = shadowCheck({ ...s, tale }, rng, events);
  const { fight: _, ...base } = p;
  const current: PendingEncounter = {
    ...base, cardId: card.id, phase: 'result', optionIndex: index, faces: roll.faces, need: roll.need, successes: roll.successes,
    pass, message, events, ...(gained ? { gained } : {}),
  };
  return { ...next, tale: { ...next.tale, current } };
}

function won(s0: Step, card: EncounterCard, index: number, roll: Roll, f: Fight, rng: () => number, events: string[]): Step {
  const foe = foeOf(card);
  const clues = foe.toughness + (hasRelic(s0.adventurer, 'grugs-ledger') ? 1 : 0);
  let s: Step = earn({ ...s0, tale: { ...s0.tale, clues: s0.tale.clues + clues, gathered: (s0.tale.gathered ?? 0) + clues } }, isBoss(card.id) ? XP_BOSS : XP_TEST);
  events.push(`It is beaten. +${clues} clue${clues === 1 ? '' : 's'}`);
  if (foe.special === 'eats-item' && s.adventurer.items.length) {
    const eaten = s.adventurer.items[s.adventurer.items.length - 1]!;
    s = { ...s, adventurer: { ...s.adventurer, items: s.adventurer.items.slice(0, -1) } };
    events.push(`On its way down it eats your ${KEEP_CARDS.find((k) => k.id === eaten)?.title ?? eaten}. It leaves only the smell.`);
  }
  let gained: string | undefined;
  if (rng() < SPOILS) {
    const got = grant(s.tale, s.adventurer, rng);
    s = { tale: got.tale, adventurer: got.adventurer };
    gained = got.gained;
  }
  if (isBoss(card.id)) {
    const more = grant(s.tale, s.adventurer, rng);
    s = { tale: { ...more.tale, bossBeaten: card.title }, adventurer: noteNemesis(giveRelic(more.adventurer, events), card.id, true) };
    gained ??= more.gained;
    events.push('The tale is won.');
  }
  s = actsCheck(s, rng, events);
  return done(s, card, index, roll, rng, true, f.round > 1 ? `${card.pass} It took ${f.round} rounds.` : card.pass, events, gained);
}

function lost(s0: Step, card: EncounterCard, index: number, roll: Roll, rng: () => number, events: string[], why: string, strike = true): Step {
  const foe = foeOf(card);
  let s: Step = { ...s0, tale: { ...s0.tale, follower: s0.tale.follower || follows(foe) } };
  if (follows(foe)) events.push('It follows you now.');
  if (strike) s = strikes(s, foe, foe.might, rng, events, 'the monster');
  if (foe.special === 'reads-on' && (s.adventurer.mythos ?? 0) < 2) {
    s = { ...s, adventurer: { ...s.adventurer, mythos: (s.adventurer.mythos ?? 0) + 1 } };
    events.push('It laughs and hands you a Mythos card. You will need it, it says.');
  }
  return done(s, card, index, roll, rng, false, why, events);
}

/** The Lord of the Deep's rite: a held Mythos card, or one bought with steps. */
function riteOf(s: Step, fast: boolean): Step | null {
  const held = s.adventurer.mythos ?? 0;
  if (held > 0) return { ...s, adventurer: { ...s.adventurer, mythos: held - 1 } };
  if (s.adventurer.steps >= mythosCost(fast)) return { ...s, adventurer: { ...s.adventurer, steps: s.adventurer.steps - mythosCost(fast) } };
  return null;
}

/** One round against a monster: way 0 attack, 1 hold your ground, 2 flee. */
export function fight(t: TaleState, a: Adventurer, index: number, extras: Extras, rng: () => number): Step {
  const p = t.current;
  const card = p ? taleCard(p.cardId) : undefined;
  const way = card ? waysOf(card)[index] : undefined;
  if (!p || p.phase !== 'choose' || !card || !way) return { tale: t, adventurer: a };
  const foe = foeOf(card);
  const events = [...p.events];
  let f: Fight = p.fight ?? { wounds: 0, toughness: toughnessFor(foe), round: 1 };
  const spent = spendExtras({ tale: t, adventurer: a }, card, extras, rng, events);
  let s = spent.s;
  const dream = foe.special === 'dream' && extras.spell && spent.bonus > 0 ? 1 : 0;
  const dice = optionDice(t, a, card, index) + spent.bonus + dream + (way.id === 'attack' && f.braced ? 1 : 0);
  const roll = rollTest(dice, fightNeed(card, index, p.diff, p.storm), 'normal', rng);
  let blocked = false;
  let landed = 0;
  if (extras.sacrifice && hasAbility(t.cls, 'crowbar') && t.cls === 'soldier' && s.adventurer.items.length) {
    const gone = s.adventurer.items[s.adventurer.items.length - 1]!;
    s = { ...s, adventurer: { ...s.adventurer, items: s.adventurer.items.slice(0, -1) } };
    events.push(`You throw ${KEEP_CARDS.find((k) => k.id === gone)?.title ?? gone} in its way. Its blow misses.`);
    blocked = true;
  }

  if (way.id === 'flee') {
    const slip = roll.pass ? { s, fired: false } : once(s, 'slip', events);
    s = slip.s;
    if (roll.pass || slip.fired) return done(s, card, index, roll, rng, false, 'You get away. Nothing follows. Nothing is gained, either.', events);
    // One line and one price for a failed escape (play-test 2026-12-09 v0.21.1, finding 3).
    return lost(s, card, index, roll, rng, events, card.fail, foe.special !== 'polite' || f.round > 1);
  }
  if (way.id === 'defend') {
    blocked = roll.pass;
    events.push(roll.pass ? 'You hold. Its blow glances off; your next attack has +1 die.' : 'Your guard breaks.');
    f = { ...f, braced: roll.pass };
    // The Dream-Weaver tires of a walker who keeps their head (its page: "let it tire of you").
    if (roll.pass && (foe.special === 'dream' || foe.special === 'brittle')) {
      f = { ...f, wounds: f.wounds + 1 };
      events.push(foe.special === 'dream' ? 'It tires of you: 1 hit.' : 'It breaks a little on you: 1 hit.');
      if (f.wounds >= f.toughness) return won(s, card, index, roll, f, rng, events);
    }
  } else {
    const armed = s.adventurer.items.some((id) => KEEP_CARDS.find((k) => k.id === id)?.vs === 'monster');
    const made = foeAgainst(s, card.id);
    if (made.sureKill) events.push(made.sureKill);
    // The stopped pocket watch holds the Envoy to one shape (design plan, "Taskukello").
    const held = s.adventurer.items.includes('stopped-watch');
    const hits = made.sureKill ? f.toughness - f.wounds : foe.special === 'mist' ? 0 : foe.special === 'shifts' && !armed && !held ? Math.floor(roll.successes / 2) : roll.successes;
    if (foe.special === 'shifts' && held && roll.successes) events.push('The stopped watch ticks once. He cannot change shape.');
    if (foe.special === 'shifts' && !armed && !held && roll.successes) events.push('It changes shape under your blows: half of them miss.');
    if (foe.special === 'mist') events.push('Your blow passes straight through. It is fog.');
    else events.push(hits ? `${hits} hit${hits === 1 ? '' : 's'}.` : 'You miss.');
    landed = hits;
    const blow = foe.special === 'mist' ? { s, fired: false } : once(s, 'sure-blow', events);
    s = blow.s;
    f = { ...f, wounds: f.wounds + hits + (blow.fired ? 1 : 0), braced: false };
    if (hits && s.tale.reckoning) {
      s = { ...s, tale: { ...s.tale, dealt: (s.tale.dealt ?? 0) + hits * STRIKE_PER_SUCCESS } };
      events.push(`It was one of the Ancient One’s: ${hits * STRIKE_PER_SUCCESS} damage to it.`);
    }
    if (hits && foe.special === 'wakes') {
      s = { ...s, tale: { ...s.tale, shadow: s.tale.shadow + 1 } };
      events.push('The noise wakes something else: Shadow +1.');
    }
    if (f.wounds >= f.toughness && foe.special === 'deep') {
      const rite = riteOf(s, t.fast);
      if (rite) {
        s = rite;
        events.push('The rite: a Mythos card burns on the ice.');
      } else {
        f = { ...f, wounds: f.toughness - 1 };
        events.push('It will not die without the rite. You need a Mythos card.');
      }
    }
    if (f.wounds >= f.toughness) return won(s, card, index, roll, f, rng, events);
    if (foe.special === 'calls-help' && !f.called && !foeAgainst(s, card.id).halved) {
      f = { ...f, toughness: f.toughness + 1, called: true };
      events.push('It shouts for help. Another one arrives: one more hit to beat them.');
    }
  }
  const halved = foeAgainst(s, card.id).halved;
  if (halved && !blocked) events.push(halved);
  // A last monster you have just hurt flinches: its blow lands one softer (BRDC-COMBAT-011,
  // play-test v0.40.0 — the Envoy took 5 Mind from a Librarian who hit it twice).
  const flinch = isBoss(card.id) && landed > 0 && !blocked && foe.might > 1 ? 1 : 0;
  if (flinch) events.push('You hurt it. It flinches, and its blow lands softer.');
  const full = mightNow(foe, f, landed);
  const might = (halved ? Math.floor(full / 2) : full) - flinch;
  if (!blocked) s = strikes(s, foe, might, rng, events, 'its blow');
  if (foe.special === 'deep') s = hurt(s, 1, rng, events, 'the cold water');
  // Fog is one round and a joke, not three rounds of nothing (play-test 2026-12-09, finding 4).
  if (foe.special === 'mist') return done(s, card, index, roll, rng, true, 'The fog lifts. It was fog all along. Nobody saw. Probably.', events);
  // The tram has left: what you knocked loose is yours, and nothing follows.
  if (foe.special === 'passes') {
    if (landed) {
      s = { ...s, tale: { ...s.tale, clues: s.tale.clues + landed, gathered: (s.tale.gathered ?? 0) + landed } };
      events.push(`+${landed} clue${landed === 1 ? '' : 's'}, knocked loose as it passed.`);
      s = actsCheck(s, rng, events);
    }
    return done(s, card, index, roll, rng, false, card.fail, events);
  }
  const end = roundEnds(s, foe, f, landed, events);
  s = end.s;
  f = end.f;
  // The lantern can burn out before you put it out.
  if (f.wounds >= f.toughness) return won(s, card, index, roll, f, rng, events);
  if (f.round >= ROUNDS) {
    events.push('It slips back into the dark.');
    return lost(s, card, index, roll, rng, events, card.fail, false);
  }
  const current: PendingEncounter = { ...p, faces: roll.faces, need: roll.need, successes: roll.successes, events, fight: { ...f, round: f.round + 1 } };
  return { ...s, tale: { ...s.tale, current } };
}

/** The fight's own line on the card: its numbers and what it does. */
export function foeLine(card: EncounterCard, f?: PendingEncounter['fight']): string {
  const foe = foeOf(card);
  const left = (f?.toughness ?? foe.toughness) - (f?.wounds ?? 0);
  return `Might ${mightText(foe, f)} · ${left} hit${left === 1 ? '' : 's'} to beat${f ? ` · round ${f.round} of ${roundsOf(foe, ROUNDS)}` : ''}`;
}

