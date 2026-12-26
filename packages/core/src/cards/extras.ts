/**
 * Skills, a spell and a Mythos card added to a roll (lifted out of `tale.ts` at its line
 * ceiling): the dice they give and what they cost.
 *
 * Pure: `rng` prices the spell.
 */
import { hasAbility } from './classes.js';
import { mythosCost } from './pace.js';
import { SPELL_PRICE, canMythos, hurt, spellDice, type Extras, type Step } from './tale.js';
import type { EncounterCard } from './types.js';

/** Skills, a spell and a Mythos card added to a roll: the dice they give, and what they cost. */
export function spendExtras(s0: Step, card: EncounterCard, extras: Extras, rng: () => number, events: string[]): { s: Step; bonus: number } {
  let s = s0;
  let bonus = 0;
  const { tale: t } = s0;
  if (extras.skill && s.adventurer.skills.length) {
    bonus += 1;
    s = { ...s, adventurer: { ...s.adventurer, skills: s.adventurer.skills.slice(1) } };
  }
  if (extras.spell && s.adventurer.spells.length && !t.spellUsed && card.foe?.special !== 'deaf') {
    bonus += spellDice(t, s.adventurer, card);
    // Professor Voss casts two spells a walk (design plan: "vaihtaa kahta loitsua").
    const casts = (s.tale.spellsCast ?? 0) + 1;
    s = { ...s, tale: { ...s.tale, spellsCast: casts, spellUsed: casts >= (t.cls === 'occultist' ? 2 : 1) } };
    if (!hasAbility(t.cls, 'second-sitting') && rng() < SPELL_PRICE) s = hurt(s, 1, rng, events, 'the spell’s price');
  }
  if (extras.mythos && canMythos(t, s.adventurer)) {
    const held = s.adventurer.mythos ?? 0;
    const paid = held > 0 ? { mythos: held - 1 } : { steps: s.adventurer.steps - mythosCost(t.fast) };
    bonus += 2;
    events.push(held > 0 ? 'Mythos played, free: Shadow +1.' : `Mythos played: −${mythosCost(t.fast)} steps, Shadow +1.`);
    s = { tale: { ...s.tale, shadow: s.tale.shadow + 1 }, adventurer: { ...s.adventurer, ...paid } };
    if (hasAbility(t.cls, 'second-take')) {
      s = { ...s, tale: { ...s.tale, clues: s.tale.clues + 1, gathered: (s.tale.gathered ?? 0) + 1 } };
      events.push('Second take: the card points at something nearby. +1 clue.');
    }
  }
  return { s, bonus };
}
