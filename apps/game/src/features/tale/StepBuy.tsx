/**
 * A card bought from the step counter itself (BRDC-STEPCOIN-004, Infinite 2027-01-01: *"kortin osto
 * mekaniikka askelmittaria klikkaamalla.. siitä voi nostaa nyt 750 askeleella kortin"*). First on
 * the Steps page: the price and what is left after it — or, when the purse is short, what would be
 * owed and how far that is, bought on the walker's promise (`credit.ts`).
 */
import { TAKE_STEPS, owedAfter, owedSteps, walkOf } from '@es3/core';
import type { Adventurer, TaleState } from '@es3/core';
import { Liquid } from './parts.js';
import { openTerm } from './TaleTerms.js';

const n = (x: number) => x.toLocaleString('en-GB');

/** Why no card can be bought right now, or null. */
export function buyBlock(a: Pick<Adventurer, 'ended'>, tale: Pick<TaleState, 'current'> | null, stacked: number): string | null {
  if (a.ended) return 'This story is told. The next walker can buy cards.';
  if (!tale) return 'Cards are bought on a walk. Begin one first.';
  if (tale.current) return 'Play the card in front of you first, then you can buy another.';
  if (stacked) return 'Cards wait in your pocket. Turn those over first.';
  return null;
}

export function StepBuy({ adventurer: a, tale, stacked, onBuy }: { adventurer: Adventurer; tale: TaleState | null; stacked: number; onBuy: () => void }) {
  const block = buyBlock(a, tale, stacked);
  const after = owedAfter(a);
  const buy = () => {
    openTerm(null);
    onBuy();
  };
  return (
    <section className="step-buy" aria-label="Buy a card">
      {block ? <p>{block}</p> : (
        <>
          <p>
            {after
              ? <>{owedSteps(a) ? `You owe ${n(owedSteps(a))} already` : `You have ${n(a.steps)}`}, so you would owe <strong>{n(after)}</strong>: about {walkOf(after)} to walk later.</>
              : <>The next card, now. You will have <strong>{n(a.steps - TAKE_STEPS)}</strong> left.</>}
          </p>
          <Liquid onClick={buy}>{after ? `I promise · buy for ${n(TAKE_STEPS)}` : `Buy a card · ${n(TAKE_STEPS)} steps`}</Liquid>
        </>
      )}
    </section>
  );
}
