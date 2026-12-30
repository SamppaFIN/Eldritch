/**
 * The step shop (BRDC-STEPCOIN-002): four goods with a name, an effect and a price in steps.
 * The step counter is always there; a shop found on the walk opens its back shelf to whoever
 * stands at its door.
 */
import { useState } from 'react';
import { buy, handLimit, handSize, shelf, shopBlock } from '@es3/core';
import type { Adventurer, Counter } from '@es3/core';
import { Icon } from './icons.js';

const WHERE: Readonly<Record<Counter, { name: string; text: string }>> = {
  street: { name: 'The step counter', text: 'A hatch in the old terminal that takes steps for money. Tuulikki counts them twice. New goods every day.' },
  back: { name: 'The back shelf', text: 'What the shop that should have closed keeps under a cloth. A fifth cheaper, and stranger. Open to you until midnight.' },
};

export function TaleShop({ adventurer: a, day, counter, onBuy, onBack }: { adventurer: Adventurer; day: string; counter: Counter; onBuy?: ((counter: Counter, id: string) => void) | undefined; onBack: () => void }) {
  const [said, setSaid] = useState('');
  const goods = shelf(a, day, counter);
  const full = handSize(a) >= handLimit(a);
  return (
    <section className="shop" aria-label={WHERE[counter].name}>
      <button type="button" className="tale-link" onClick={onBack}>‹ Places</button>
      <h3 className="pack-head">{WHERE[counter].name} <span>{a.steps < 0 ? 'you owe' : 'you have'} {Math.abs(a.steps).toLocaleString('en-GB')} steps</span></h3>
      <p className="tale-foot">{WHERE[counter].text}</p>
      <ul className="shop-goods">
        {goods.map((g) => {
          const block = shopBlock(a, day, g);
          return (
            <li key={g.id} data-kind={g.kind} data-bought={block === 'Bought today' || undefined}>
              <Icon name={g.kind} size={26} />
              <span className="shop-goods__what"><strong>{g.title}</strong>{g.what}{block ? <em>{block}</em> : null}</span>
              <button
                type="button" className="shop-goods__buy" disabled={!!block || !onBuy} aria-label={`Buy ${g.title} for ${g.price} steps`}
                onClick={() => {
                  const got = buy(a, day, counter, g.id);
                  if (!got) return;
                  setSaid(`${g.title}: ${g.kind === 'mind' ? g.what : got.home ? 'waits at home, no room with you' : 'with you now'}.`);
                  onBuy?.(counter, g.id);
                }}
              >{g.price.toLocaleString('en-GB')}</button>
            </li>
          );
        })}
      </ul>
      <p className="tale-note" role="status">{said || (!onBuy ? 'Finish the card first.' : full ? 'Your hand is full: what you buy goes home, and you can swap it in the Pack.' : '')}</p>
    </section>
  );
}
