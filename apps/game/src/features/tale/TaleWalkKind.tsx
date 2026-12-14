/**
 * Rakentuva (BRDC-UI2030-002): "What kind of walk?" — asked in the prelude, and the game sets
 * itself up for the answer: pace, pocket, voice. Remembered for the next walk.
 */
import { useState, type ReactNode } from 'react';
import { load, saveNow } from '@es3/core';
import { WALK_KINDS, type WalkKind } from './gestures.js';

export interface WalkKindProps {
  onPick: (k: (typeof WALK_KINDS)[WalkKind]) => void;
}

export function TaleWalkKind({ onPick }: WalkKindProps): ReactNode {
  const [kind, setKind] = useState<WalkKind | null>(() => load<WalkKind | null>('tale-walk-kind', null));
  const pick = (k: WalkKind) => {
    setKind(k);
    saveNow('tale-walk-kind', k);
    onPick(WALK_KINDS[k]);
  };
  return (
    <div className="walk-kind" role="radiogroup" aria-label="What kind of walk?">
      <p className="tale-options__head">What kind of walk?</p>
      {(Object.keys(WALK_KINDS) as WalkKind[]).map((k) => (
        <button key={k} type="button" role="radio" aria-checked={kind === k} className="walk-kind__item" onClick={() => pick(k)}>
          <strong>{WALK_KINDS[k].label}</strong>
          {kind === k || kind === null ? <span>{WALK_KINDS[k].note}</span> : null}
        </button>
      ))}
    </div>
  );
}
