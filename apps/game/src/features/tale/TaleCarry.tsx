/**
 * With you, and at home (BRDC-HAND-002): what works tonight, what waits, and one tap to move a
 * card between them while no card is open. Relics and Mythos cards take no place.
 */
import { KEEP_CARDS, cardEffect, handLimit, handSize, kindOf, mythosCost, nextHandLevel, relicOf } from '@es3/core';
import type { Adventurer } from '@es3/core';
import { FirstTip } from './FirstTip.js';
import { Icon } from './icons.js';

export type Move = 'with' | 'home';
const titleOf = (id: string): string => KEEP_CARDS.find((k) => k.id === id)?.title ?? id;

function PackCard({ id, heirloom = false, act, onAct, blocked = false }: { id: string; heirloom?: boolean; act?: string; onAct?: (() => void) | undefined; blocked?: boolean }) {
  const kind = kindOf(id);
  return (
    <li className="pack-card" data-kind={kind}>
      <Icon name={kind} size={26} />
      <span className="pack-card__kind">{kind}</span>
      <strong>{titleOf(id)}</strong>
      <span>{cardEffect(id)}{heirloom ? ' · heirloom' : ''}</span>
      {act && onAct ? <button type="button" className="pack-card__act" disabled={blocked} aria-label={`${act}: ${titleOf(id)}`} onClick={onAct}>{act}</button> : null}
    </li>
  );
}

export function TaleCarry({ adventurer: a, onMove }: { adventurer: Adventurer; onMove?: ((id: string, to: Move) => void) | undefined }) {
  const n = handSize(a), limit = handLimit(a), next = nextHandLevel(a), home = a.home ?? [];
  const full = n >= limit;
  const hand = [...a.items, ...a.spells, ...a.skills];
  return (
    <>
      <FirstTip id="hand" short="only what is with you works.">Only what is with you works. The rest waits at home, and nothing is lost: leave one, take another, any time no card is open.</FirstTip>
      <h3 className="pack-head">With you {n} of {limit} <span>{next === null ? 'as many as anyone carries' : `level ${next} brings the next place`}</span></h3>
      <ul className="pack-grid" aria-label="With you">
        {hand.map((id, i) => <PackCard key={`${id}-${i}`} id={id} heirloom={a.heirloom === id} act="Leave home" onAct={onMove ? () => onMove(id, 'home') : undefined} />)}
        {Array.from({ length: Math.max(0, limit - n) }, (_, i) => <li key={`free-${i}`} className="pack-card pack-card--free">free</li>)}
      </ul>
      {home.length ? (
        <>
          <h3 className="pack-head">At home {home.length} <span>{!onMove ? 'finish the card first' : full ? 'leave one home to take one' : 'no use there'}</span></h3>
          <ul className="pack-grid pack-grid--home" aria-label="At home">
            {home.map((id, i) => <PackCard key={`${id}-${i}`} id={id} heirloom={a.heirloom === id} act="Take with you" blocked={full} onAct={onMove ? () => onMove(id, 'with') : undefined} />)}
          </ul>
        </>
      ) : <p className="pack-cap">Nothing at home. What does not fit with you goes there.</p>}

      <h3 className="pack-head">Take no place</h3>
      <ul className="pack-relics">
        <li><Icon name="mythos" size={26} /><span><strong>Mythos{a.mythos ? ` · ${a.mythos} held free` : ''}</strong>+2 dice on any test, the Shadow +1. One costs {mythosCost(true)} steps; you have {a.steps.toLocaleString('en-GB')}.</span></li>
        {(a.relics ?? []).map((id) => relicOf(id)).filter((r) => r !== undefined).map((r) => <li key={r.id}><Icon name="relic" size={26} /><span><strong>{r.title}</strong>{r.rule} <em>{r.text}</em></span></li>)}
      </ul>
    </>
  );
}
