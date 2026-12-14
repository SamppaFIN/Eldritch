/**
 * The story is told (SEASON4-RULES §4, BRDC-ADVENTURER-001): insanity reached its end, the
 * adventurer goes to the Chronicles, and one item they carried is handed to whoever walks
 * next. One tap: the item, or nothing.
 */
import { KEEP_CARDS, MADNESS, cardEffect, chronicleOf, classOf, heirlooms, legendOf } from '@es3/core';
import type { Adventurer, Chronicle } from '@es3/core';
import { hallId } from '../../data/tales.js';
import { TaleHall } from './TaleHall.js';
import { localDay } from './taleStore.js';
import { TaleFrame } from './parts.js';
import './pack.css';

export function TaleSuccession({ adventurer: a, onPass, chronicles = [], now }: { adventurer: Adventurer; onPass: (item?: string) => void; chronicles?: readonly Chronicle[]; now: number }) {
  const items = heirlooms(a);
  // The story about to be written in, already standing in the hall (BRDC-HALL-004).
  const told = chronicleOf(a, localDay(now));
  const legend = legendOf(told, hallId());
  const last = MADNESS.find((m) => m.id === a.madness[a.madness.length - 1]);
  return (
    <TaleFrame kind="madness" id={`end:${a.name}:${a.tales}`} titleId="tale-told-title" head="The Chronicles" side={classOf(a.cls).name}>
      <h2 id="tale-told-title" className="tale-title" tabIndex={-1}>{a.name}’s story is told</h2>
      <p className="tale-text">
        {a.tales} tales, {a.acts ?? 0} acts{last ? `, and at the last ${last.title.replace(/^The /, 'the ')}` : ''}. The queue keeps the place they stood in. Someone else will walk from here.
      </p>
      <p className="tale-note">Renown <strong>{legend.renown}</strong>. The story goes into the Hall of Fame, beside every other walker’s.</p>
      <TaleHall chronicles={[told, ...chronicles]} highlight={legend.id} />
      {items.length ? (
        <>
          <p className="tale-note">Hand one thing on to the next adventurer:</p>
          <div className="pack-heirlooms">
            {items.map((id) => {
              const k = KEEP_CARDS.find((c) => c.id === id);
              return (
                <button key={id} type="button" onClick={() => onPass(id)}>
                  <strong>{k?.title ?? id}</strong> · {cardEffect(id)} — {k?.text ?? ''}
                </button>
              );
            })}
            <button type="button" onClick={() => onPass()}>Hand on nothing. Begin clean.</button>
          </div>
        </>
      ) : (
        <div className="pack-heirlooms">
          <button type="button" onClick={() => onPass()}>Write it in the Chronicles</button>
        </div>
      )}
    </TaleFrame>
  );
}
