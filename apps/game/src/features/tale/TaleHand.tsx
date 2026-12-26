/**
 * What you can bring to this card, chosen before the roll (Infinite 2026-12-05: *"Pelaajan
 * erikoisominaisuudet voisi kyetä valitsemaan encounteriin, nyt on hieman sekavaa"*).
 *
 * One list, one line each: your calling's gift — on here or not, and why — the items that
 * already count, then the things you choose to spend: a skill, a spell, a Mythos card. A
 * chosen line is lit and says so; the ways below count its dice.
 */
import { HOUSE_CALL, KEEP_CARDS, classOf, mythosCost, spellSuits } from '@es3/core';
import type { Adventurer, EncounterCard, Extras, TaleState } from '@es3/core';

const title = (id: string): string => KEEP_CARDS.find((k) => k.id === id)?.title ?? id;

/** Whether the calling's gift works on this card, in a few words. */
function giftHere(t: TaleState, card: EncounterCard, extras: Extras): { on: boolean; why: string } {
  const id = classOf(t.cls).ability.id;
  switch (id) {
    case 'crowbar': return card.kind === 'monster' ? { on: true, why: '+1 die, counted in the ways' } : { on: false, why: 'monsters only' };
    case 'second-sitting': return { on: !!extras.spell, why: extras.spell ? 'your spell costs nothing' : 'when you cast a spell' };
    case 'seen-worse': return t.wardUsed ? { on: false, why: 'used this walk' } : { on: true, why: 'the next blow misses' };
    case 'cross-reference': return t.abilityUsed ? { on: false, why: 'used this walk' } : { on: card.options.some((o) => o.attr === 'attention'), why: 'offered if an Attention roll fails' };
    case 'second-take': return t.abilityUsed ? { on: false, why: 'used this walk' } : { on: card.options.some((o) => o.attr === 'composure'), why: 'offered if a Composure roll fails' };
    case 'house-call': return { on: true, why: `every fourth card, Mind +1 (next in ${HOUSE_CALL - (t.encounters % HOUSE_CALL)})` };
    case 'deep-pockets': return { on: card.kind === 'scene', why: 'going Deeper costs no Mind' };
    case 'pace-count': return { on: t.follower, why: t.follower ? 'the Follower falls behind sooner' : 'when something follows you' };
    default: return { on: false, why: '' };
  }
}

export interface TaleHandProps {
  tale: TaleState;
  adventurer: Adventurer;
  card: EncounterCard;
  extras: Extras;
  spellDice: number;
  canMythos: boolean;
  /** The gift's line shows with the card's details (BRDC-UI2030-006). */
  details: boolean;
  onToggle: (k: keyof Extras) => void;
}

export function TaleHand({ tale, adventurer: a, card, extras, spellDice, canMythos, details, onToggle }: TaleHandProps) {
  const cls = classOf(tale.cls);
  const gift = giftHere(tale, card, extras);
  const spell = a.spells.find((id) => spellSuits(a, card) && KEEP_CARDS.find((k) => k.id === id)?.vs === card.kind) ?? a.spells[0];
  const free = (a.mythos ?? 0) > 0;
  const priced = cls.ability.id !== 'second-sitting';

  const chips = [
    a.skills.length ? { k: 'skill' as const, on: !!extras.skill, name: title(a.skills[0]!), what: '+1 die', aria: `${title(a.skills[0]!)}: +1 die, then spent` } : null,
    spell && !tale.spellUsed && card.foe?.special !== 'deaf' ? { k: 'spell' as const, on: !!extras.spell, name: title(spell), what: `+${spellDice}${priced ? ' · −1 Mind?' : ''}`, aria: `${title(spell)}: +${spellDice} dice once a walk${priced ? ', may cost 1 Mind' : ''}` } : null,
    tale.cls === 'soldier' && card.kind === 'monster' && a.items.length ? { k: 'sacrifice' as const, on: !!extras.sacrifice, name: `Give up ${title(a.items[a.items.length - 1]!)}`, what: 'blow misses', aria: `Give up ${title(a.items[a.items.length - 1]!)}: its next blow misses` } : null,
    canMythos ? { k: 'mythos' as const, on: !!extras.mythos, name: 'Mythos', what: `+2 · ${free ? 'free' : mythosCost(tale.fast)} · Shadow +1`, aria: `Mythos card: +2 dice, ${free ? 'free' : `${mythosCost(tale.fast)} steps`}, Shadow +1` } : null,
  ].filter((c) => c !== null);
  const showGift = details && gift.on;
  if (!chips.length && !showGift) return null;

  // One short row under the ways (play-test 2026-12-09, finding 1): the gift only when it works
  // here, items not at all (their dice are already in the ways), and what you can add as chips.
  return (
    <section className="tale-hand" aria-label="Your hand">
      {showGift ? <p className="tale-hand__gift tale-hand__gift--on"><strong>{cls.ability.name}</strong> — {gift.why}</p> : null}
      {chips.length ? (
        <div className="tale-hand__spend">
          <span className="tale-hand__head">Add</span>
          {chips.map((c) => (
            <button key={c.k} type="button" aria-pressed={c.on} aria-label={c.aria} onClick={() => onToggle(c.k)}>
              {c.on ? '✓ ' : ''}<strong>{c.name}</strong> {c.what}
            </button>
          ))}
        </div>
      ) : null}
    </section>
  );
}
