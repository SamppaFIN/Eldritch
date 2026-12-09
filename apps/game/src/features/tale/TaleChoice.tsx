/**
 * A reward is one of three (BRDC-GROW-001, issue #19): the card the dice dealt is already
 * in the pack, marked; tapping one of the others swaps it in. The choice stays open until
 * the next card, so the pack is the walker's own deck.
 */
import { KEEP_CARDS, cardEffect, kindOf } from '@es3/core';
import type { TaleOffer } from '@es3/core';
import { useFirstTime } from './useFirstTime.js';
import { Icon } from './icons.js';

const KIND_NAME: Readonly<Record<string, string>> = { item: 'Item', skill: 'Skill', spell: 'Spell', mind: 'Rest' };

const nameOf = (id: string): string => (id === 'mind' ? '+1 Mind' : KEEP_CARDS.find((c) => c.id === id)?.title ?? id);
const whatOf = (id: string): string => (id === 'mind' ? 'a breath, a point of Mind back' : cardEffect(id) ?? '');

export function TaleChoice({ offer, onTake }: { offer: TaleOffer; onTake: (id: string) => void }) {
  const all = [offer.gained, ...offer.others];
  const first = useFirstTime('choice');
  return (
    <section className="tale-choice" aria-label="Choose your reward">
      {first ? <p className="tale-new"><strong>New:</strong> a reward is a choice. The lit card is already in your pack; tap another to swap. The choice stays open until you walk on.</p> : null}
      <p className="tale-choice__head">Choose one to keep</p>
      <div className="tale-choice__row">
        {all.map((id) => {
          const kept = id === offer.gained;
          const kind = kindOf(id);
          return (
            <button
              key={id}
              type="button"
              className="tale-choice__card"
              data-kind={kind}
              aria-pressed={kept}
              aria-label={`${kept ? 'Kept' : 'Take'}: ${nameOf(id)}, ${KIND_NAME[kind]}. ${whatOf(id)}`}
              onClick={() => (kept ? undefined : onTake(id))}
            >
              <span className="tale-choice__icon"><Icon name={kind} size={30} /></span>
              <span className="tale-choice__kind">{kept ? '✓ ' : ''}{KIND_NAME[kind]}</span>
              <strong>{nameOf(id)}</strong>
              <span className="tale-choice__what">{whatOf(id)}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
