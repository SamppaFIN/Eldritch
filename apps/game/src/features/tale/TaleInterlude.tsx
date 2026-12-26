/**
 * An interlude on the table (BRDC-EVENT-003): a light moment, two answers, no dice and no odds —
 * and then what it left. Nothing here can go wrong, and the card says so.
 */
import { useEffect, useRef } from 'react';
import type { EncounterCard, TaleState } from '@es3/core';
import { Liquid, TaleFrame } from './parts.js';
import { Changes } from './TaleDetails.js';
import { TaleChoice } from './TaleChoice.js';
import { artFor } from './cardArt.js';
import type { TaleApi } from './useTale.js';

const ACT = /^Act \d+ complete/;

export function TaleInterlude({ tale, card, api }: { tale: TaleState; card: EncounterCard; api: TaleApi }) {
  const p = tale.current!;
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), [p.cardId, p.phase]);
  return (
    <TaleFrame kind="interlude" id={card.id} titleId="tale-card-title" head={<span className="tale-chip-kind">Interlude</span>} side={`card ${tale.encounters}`} art={artFor(card.id, card.kind)}>
      <h2 id="tale-card-title" ref={heading} tabIndex={-1} className="tale-title">{card.title}</h2>
      {p.phase === 'choose' ? (
        <>
          <p className="tale-text">{card.text}</p>
          <p className="tale-note">No dice, no Shadow. Whatever you say is fine.</p>
          <div className="tale-options" role="group" aria-label="Choose an answer">
            {card.options.map((o, i) => (
              <button key={o.label} type="button" className="tale-option tale-option--plain" onClick={() => api.choose(i, {})}>
                <span className="tale-option__main"><span className="tale-option__label">{o.label}</span></span>
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          {p.events.filter((e) => ACT.test(e)).map((e) => <p key={e} className="tale-act">{e}</p>)}
          <p className="tale-text">{p.message}</p>
          {tale.offer ? <TaleChoice offer={tale.offer} onTake={api.take} /> : null}
          <Changes events={p.events} />
          <div className="tale-actions tale-actions--stick"><Liquid onClick={api.walkOn}>Walk on</Liquid></div>
        </>
      )}
    </TaleFrame>
  );
}
