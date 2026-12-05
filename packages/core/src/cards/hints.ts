/**
 * What a card tells the player before and after the roll (play-test 2026-12-05, findings
 * 4–5): what an item does, what an option pays, what the Shadow and the verdict are.
 * The rules live in `tale.ts`; this file only puts them into words.
 *
 * Pure.
 */
import { KEEP_CARDS } from './content/keep.js';
import { ATTRIBUTE_NAME, type EncounterCard, type TaleState } from './types.js';

const VS: Readonly<Record<string, string>> = { monster: 'monsters', horror: 'horrors', gate: 'frozen windows', scene: 'scenes' };

/** What a kept card does, in a few words: "+1 die to Courage", "+2 dice once a walk". */
export function cardEffect(id: string): string {
  if (id === 'mind') return '+1 Mind';
  const k = KEEP_CARDS.find((c) => c.id === id);
  if (!k) return '';
  if (k.kind === 'skill') return '+1 die, then spent';
  if (k.kind === 'spell') return `+2 dice once a walk${k.vs ? `, +3 against ${VS[k.vs] ?? k.vs}` : ''}`;
  if (k.attr) return `+1 die to ${ATTRIBUTE_NAME[k.attr]}`;
  if (k.vs) return `+1 die against ${VS[k.vs] ?? k.vs}`;
  return '';
}

/** A kept card's name with what it does: "Ice Pick (+1 die against monsters)". */
export function gainedWithEffect(id: string): string {
  if (id === 'mind') return '+1 Mind';
  const title = KEEP_CARDS.find((c) => c.id === id)?.title ?? id;
  const effect = cardEffect(id);
  return effect ? `${title} (${effect})` : title;
}

/** Clues a won option pays: a frozen window two, a horror none, anything else what it needed. */
export const clueReward = (card: Pick<EncounterCard, 'kind'>, need: number): number =>
  card.kind === 'gate' ? 2 : card.kind === 'horror' ? 0 : need;

/** The tale's verdict, for the first line of the epilogue (play-test finding 7). */
export function verdictOf(t: Pick<TaleState, 'actsDone' | 'agendas'>): { won: boolean; line: string } {
  const acts = `${t.actsDone} act${t.actsDone === 1 ? '' : 's'}`;
  if (t.agendas > t.actsDone) return { won: false, line: `The Shadow turned ${t.agendas}× to your ${acts}: it wins this tale.` };
  if (t.actsDone > 0) return { won: true, line: `${acts} to the Shadow’s ${t.agendas}: you held.` };
  return { won: false, line: 'A short tale: no act finished, and the Shadow never turned.' };
}
