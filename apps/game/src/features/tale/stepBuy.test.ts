import { describe, expect, it } from 'vitest';
import { buyBlock } from './StepBuy.js';

/** BRDC-STEPCOIN-004: when a card can be bought from the Steps tile, and why not. */
const walk = { current: null };
describe('buying a card from the Steps tile', () => {
  it('can be done between cards on a walk, whatever the purse holds', () => {
    expect(buyBlock({ ended: false }, walk, 0)).toBeNull();
  });
  it('says why when it cannot', () => {
    expect(buyBlock({ ended: false }, null, 0)).toMatch(/on a walk/);
    expect(buyBlock({ ended: false }, { current: { cardId: 'ticket-stub', phase: 'choose', diff: 1, events: [] } }, 0)).toMatch(/in front of you first/);
    expect(buyBlock({ ended: false }, walk, 2)).toMatch(/in your pocket/);
    expect(buyBlock({ ended: true }, null, 0)).toMatch(/story is told/);
  });
});
