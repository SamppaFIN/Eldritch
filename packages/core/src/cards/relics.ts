/**
 * Relics: rare things that change a rule rather than add a die (BRDC-GROW-005, issue #24;
 * Slay the Spire). They do not take a pack slot and are never a random find: the seventh
 * walking day brings one, and so does the tale's last monster.
 */
import type { Adventurer } from './types.js';

export interface Relic {
  id: string;
  title: string;
  /** What it changes, in the rule's own words. */
  rule: string;
  text: string;
}

export const RELICS: readonly Relic[] = [
  { id: 'unwound-clock', title: 'The Unwound Clock', rule: 'The Shadow turns one step later.',
    text: 'It runs backwards on Tuesdays. Nobody has checked the other days, out of a feeling that it would not like to be checked.' },
  { id: 'grugs-ledger', title: 'Grug’s Ledger', rule: 'Every beaten monster gives a clue more.',
    text: 'Grug writes down everyone he has argued with. The ledger is very long, entirely in pictures, and one of the pictures is you.' },
  { id: 'second-ticket', title: 'The Second Ticket', rule: 'A tale’s first act needs one clue fewer.',
    text: 'Number 1883. The queue that it belongs to has not been built yet, but it is already very long.' },
];

export const relicOf = (id: string): Relic | undefined => RELICS.find((r) => r.id === id);
export const hasRelic = (a: Pick<Adventurer, 'relics'> | { relics?: readonly string[] }, id: string): boolean => (a.relics ?? []).includes(id);

/** The next relic not yet held, if any is left. */
export function nextRelic(a: Adventurer): string | null {
  return RELICS.find((r) => !hasRelic(a, r.id))?.id ?? null;
}

/** Give the next relic; the event line says what it does. */
export function giveRelic(a: Adventurer, events: string[]): Adventurer {
  const id = nextRelic(a);
  if (!id) return a;
  const r = relicOf(id)!;
  events.push(`A relic: ${r.title}. ${r.rule}`);
  return { ...a, relics: [...(a.relics ?? []), id] };
}
