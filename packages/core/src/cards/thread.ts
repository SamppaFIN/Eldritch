/**
 * The red thread (BRDC-STORY-015, Infinite 2026-12-29: *"mitenkäs saisi tuo kevyt rag
 * tarinamoottoriksi"*): one deck card in three is looked for among those that answer a card this
 * walker has already met, and any card that does says so. What belongs together was found by
 * meaning and written down beforehand (`content/threads.ts`), so a phone needs no model for it.
 *
 * Pure.
 */
import { LINKS } from './content/threads.js';
import type { EncounterCard } from './types.js';

/** The share of deck cards that are looked for; the rest come as the deck has them. */
export const THREAD_SHARE = 1 / 3;

const BY_CARD: ReadonlyMap<string, ReadonlyMap<string, string>> = (() => {
  const m = new Map<string, Map<string, string>>();
  const put = (a: string, b: string, line: string) => (m.get(a) ?? m.set(a, new Map()).get(a)!).set(b, line);
  for (const [a, b, line] of LINKS) {
    put(a, b, line);
    put(b, a, line);
  }
  return m;
})();

/** What a card says about an earlier one it answers. */
export const threadLine = (id: string, earlier: string): string | undefined => BY_CARD.get(id)?.get(earlier);

/**
 * The earlier card this one answers: from a day before if there is one, the latest of them.
 * Never the card just before it: that is a run of luck, not a memory.
 */
export function answers(id: string, met: readonly string[] = [], today: readonly string[] = []): string | undefined {
  const links = BY_CARD.get(id);
  if (!links) return undefined;
  const known = met.filter((x) => links.has(x) && x !== today[today.length - 1]);
  return known.filter((x) => !today.includes(x)).pop() ?? known.pop();
}

/** Of these cards, those that answer something: all of them when none does, or when it is not the turn for it. */
export function threaded(pool: readonly EncounterCard[], met: readonly string[] | undefined, today: readonly string[], roll: number): readonly EncounterCard[] {
  if (roll >= THREAD_SHARE) return pool;
  const some = pool.filter((c) => answers(c.id, met, today));
  return some.length ? some : pool;
}
