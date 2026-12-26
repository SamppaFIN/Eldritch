/** A compact way to write a card, so the content files stay readable and under 400 lines. */
import type { Attribute, EncounterCard, Foe, TaleEncounterKind, TradeId, Zone } from '../types.js';

export type Opt = readonly [Attribute, string] | readonly [Attribute, string, TradeId];
export interface Extra {
  footnote?: string;
  truth?: string;
  boon?: NonNullable<EncounterCard['boon']>;
  foe?: Foe;
  gives?: string;
}

export function card(
  kind: TaleEncounterKind, id: string, zone: Zone, diff: 1 | 2, title: string, text: string,
  opts: readonly Opt[], pass: string, fail: string, extra: Extra = {},
): EncounterCard {
  return { id, kind, zone, diff, title, text, options: opts.map(([attr, label, trade]) => ({ attr, label, ...(trade ? { trade } : {}) })), pass, fail, ...extra };
}
