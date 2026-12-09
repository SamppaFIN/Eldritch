/**
 * What you can bring to this card, chosen before the roll (Infinite 2026-12-05: *"Pelaajan
 * erikoisominaisuudet voisi kyetä valitsemaan encounteriin, nyt on hieman sekavaa"*).
 *
 * One list, one line each: your calling's gift — on here or not, and why — the items that
 * already count, then the things you choose to spend: a skill, a spell, a Mythos card. A
 * chosen line is lit and says so; the ways below count its dice.
 */
import { KEEP_CARDS, classOf, mythosCost, spellSuits } from '@es3/core';
import type { Adventurer, EncounterCard, Extras, TaleState } from '@es3/core';

const title = (id: string): string => KEEP_CARDS.find((k) => k.id === id)?.title ?? id;

/** Whether the calling's gift works on this card, in a few words. */
function giftHere(t: TaleState, card: EncounterCard, extras: Extras): { on: boolean; why: string } {
  const id = classOf(t.cls).ability.id;
  switch (id) {
    case 'crowbar': return card.kind === 'monster' ? { on: true, why: '+1 die, counted below' } : { on: false, why: 'monsters only' };
    case 'second-sitting': return { on: !!extras.spell, why: extras.spell ? 'your spell costs nothing' : 'when you cast a spell' };
    case 'seen-worse': return t.wardUsed ? { on: false, why: 'used this walk' } : { on: true, why: 'the next blow misses' };
    case 'cross-reference': return t.abilityUsed ? { on: false, why: 'used this walk' } : { on: card.options.some((o) => o.attr === 'attention'), why: 'offered if an Attention roll fails' };
    case 'second-take': return t.abilityUsed ? { on: false, why: 'used this walk' } : { on: card.options.some((o) => o.attr === 'composure'), why: 'offered if a Composure roll fails' };
    case 'house-call': return { on: true, why: `every third card, Mind +1 (next in ${3 - (t.encounters % 3)})` };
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
  onToggle: (k: keyof Extras) => void;
}

export function TaleHand({ tale, adventurer: a, card, extras, spellDice, canMythos, onToggle }: TaleHandProps) {
  const cls = classOf(tale.cls);
  const gift = giftHere(tale, card, extras);
  const items = a.items.filter((id) => KEEP_CARDS.find((k) => k.id === id)?.vs === card.kind);
  const spell = a.spells.find((id) => spellSuits(a, card) && KEEP_CARDS.find((k) => k.id === id)?.vs === card.kind) ?? a.spells[0];
  const free = (a.mythos ?? 0) > 0;
  const priced = cls.ability.id !== 'second-sitting';

  return (
    <section className="tale-hand" aria-label="Your hand">
      <h3 className="tale-hand__head">Your hand</h3>
      <p className={gift.on ? 'tale-hand__gift tale-hand__gift--on' : 'tale-hand__gift'}>
        <strong>{cls.ability.name}</strong> · {gift.on ? 'on' : 'off'} — {gift.why}
      </p>
      {items.map((id) => (
        <p key={id} className="tale-hand__gift tale-hand__gift--on"><strong>{title(id)}</strong> · on — +1 die, counted below</p>
      ))}
      <div className="tale-hand__spend">
        {a.skills.length ? (
          <button type="button" aria-pressed={!!extras.skill} onClick={() => onToggle('skill')}>
            <strong>{title(a.skills[0]!)}</strong>
            <span>{extras.skill ? '✓ added · ' : ''}+1 die, then spent · {a.skills.length} skill{a.skills.length === 1 ? '' : 's'}</span>
          </button>
        ) : null}
        {spell && !tale.spellUsed ? (
          <button type="button" aria-pressed={!!extras.spell} onClick={() => onToggle('spell')}>
            <strong>{title(spell)}</strong>
            <span>{extras.spell ? '✓ cast · ' : ''}+{spellDice} {spellDice === 1 ? 'die' : 'dice'}, once a walk{priced ? ' · may cost 1 Mind' : ''}</span>
          </button>
        ) : null}
        {tale.cls === 'soldier' && card.kind === 'monster' && a.items.length ? (
          <button type="button" aria-pressed={!!extras.sacrifice} onClick={() => onToggle('sacrifice')}>
            <strong>Give up {title(a.items[a.items.length - 1]!)}</strong>
            <span>{extras.sacrifice ? '✓ ready · ' : ''}its next blow misses · the item is gone</span>
          </button>
        ) : null}
        {canMythos ? (
          <button type="button" aria-pressed={!!extras.mythos} onClick={() => onToggle('mythos')}>
            <strong>Mythos card</strong>
            <span>{extras.mythos ? '✓ played · ' : ''}+2 dice · {free ? 'free' : `${mythosCost(tale.fast)} steps`} · Shadow +1</span>
          </button>
        ) : null}
      </div>
    </section>
  );
}
