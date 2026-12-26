import { useEffect, useRef } from 'react';
/**
 * A reward is one of three (BRDC-GROW-001, issue #19): the card the dice dealt is already
 * in the pack, marked; tapping one of the others swaps it in. The choice stays open until
 * the next card, so the pack is the walker's own deck.
 */
import { KEEP_CARDS, cardEffect, kindOf } from '@es3/core';
import type { TaleOffer } from '@es3/core';
import { FirstTip } from './FirstTip.js';
import { Icon } from './icons.js';

const ORDER: readonly string[] = ['item', 'skill', 'spell', 'mind'];
const KIND_NAME: Readonly<Record<string, string>> = { item: 'Item', skill: 'Skill', spell: 'Spell', mind: 'Rest' };

const nameOf = (id: string): string => (id === 'mind' ? '+1 Mind' : KEEP_CARDS.find((c) => c.id === id)?.title ?? id);
const whatOf = (id: string): string => (id === 'mind' ? 'a breath, a point of Mind back' : cardEffect(id) ?? '');

export function TaleChoice({ offer, onTake }: { offer: TaleOffer; onTake: (id: string) => void }) {
  // A fixed order, by kind, so a tap never moves the cards under the thumb (finding 1).
  const all = [offer.gained, ...offer.others].sort((x, y) => ORDER.indexOf(kindOf(x)) - ORDER.indexOf(kindOf(y)) || x.localeCompare(y));
  // Brought into view when it appears, clear of the sticky Walk on (play-test v0.25.0, finding 3).
  const at = useRef<HTMLElement>(null);
  useEffect(() => {
    at.current?.scrollIntoView?.({ block: 'center', behavior: 'smooth' });
  }, [all.join()]);
  return (
    <section ref={at} className="tale-choice" aria-label="Choose your reward">
      <FirstTip id="choice" short="tap to swap; the lit one is yours.">A reward is a choice of three. The lit card is already yours; tap another to take it instead. The choice stays open until you walk on.</FirstTip>
      <p className="tale-choice__head">Choose one to keep</p>
      {offer.home ? <p className="tale-foot">No room with you: it waits at home. Swap it in the Pack.</p> : null}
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
