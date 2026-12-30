/**
 * The purse is short, and the card can be had all the same (BRDC-STEPCOIN-003): what is missing,
 * how far that is to walk, and the walker's word on it. Nothing is taken before the promise.
 */
import { TAKE_STEPS, owedAfter, owedSteps, walkOf } from '@es3/core';
import type { Adventurer } from '@es3/core';
import { Liquid } from './parts.js';

const n = (x: number) => x.toLocaleString('en-GB');

export function TakePromise({ adventurer: a, onPromise, onCancel }: { adventurer: Adventurer; onPromise: () => void; onCancel: () => void }) {
  const after = owedAfter(a);
  return (
    <div className="walk-bar__promise" role="group" aria-label="Promise the steps">
      <p>
        A card costs {n(TAKE_STEPS)} steps. {owedSteps(a) ? `You owe ${n(owedSteps(a))} already` : `You have ${n(a.steps)}`}, so you would owe <strong>{n(after)}</strong>: about {walkOf(after)}.
      </p>
      <div className="walk-bar__do">
        <Liquid small onClick={onPromise}>I promise</Liquid>
        <Liquid small metal="steel" onClick={onCancel}>Not now</Liquid>
      </div>
    </div>
  );
}
