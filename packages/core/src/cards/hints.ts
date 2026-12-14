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
  const extra = EXTRA[id] ? `; ${EXTRA[id]}` : '';
  if (k.attr) return `+1 die to ${ATTRIBUTE_NAME[k.attr]}${extra}`;
  if (k.vs) return `+1 die against ${VS[k.vs] ?? k.vs}${extra}`;
  return extra.slice(2);
}

/** What a kept card does besides its die (`itemfx.ts`). */
const EXTRA: Readonly<Record<string, string>> = {
  'medical-bag': 'mends 2 Mind before a break, once a walk',
  amulet: 'turns one failed horror a walk',
  dagger: 'finishes a ghoul in one blow',
  'home-compass': 'points to the nearest Mythos point',
  'stopped-watch': 'holds the Envoy of the Shadow King to one shape',
  'portal-map': 'half the places you mark are windows',
  'old-book': 'comes with a spell, if you have room',
  'pocket-torch': 'a won scene gives a clue more, once a walk',
  'silver-cross': 'halves a cultist, and he cannot call for help',
};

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
export function verdictOf(t: Pick<TaleState, 'actsDone' | 'agendas' | 'bossBeaten'>): { won: boolean; line: string } {
  if (t.bossBeaten) return { won: true, line: `You beat ${t.bossBeaten}. Whatever the Shadow did, this tale is yours.` };
  const acts = `${t.actsDone} act${t.actsDone === 1 ? '' : 's'}`;
  if (t.agendas > t.actsDone) return { won: false, line: `The Shadow turned ${t.agendas}× to your ${acts}: it wins this tale.` };
  // More acts than turns is a win, and says so (BRDC-LORE-009); level is holding.
  if (t.actsDone > t.agendas) return { won: true, line: `${acts} to the Shadow’s ${t.agendas}: you won this tale.` };
  if (t.actsDone > 0) return { won: true, line: `${acts} to the Shadow’s ${t.agendas}: you held.` };
  return { won: false, line: 'A short tale: no act finished, and the Shadow never turned.' };
}

/** The chance of at least `need` successes on `dice` dice, a 5 or 6 each (one in three). */
export function chanceOf(dice: number, need: number): number {
  if (need <= 0) return 1;
  if (dice < need) return 0;
  const choose = (n: number, k: number): number => {
    let c = 1;
    for (let i = 1; i <= k; i += 1) c = (c * (n - i + 1)) / i;
    return c;
  };
  let p = 0;
  for (let k = need; k <= dice; k += 1) p += choose(dice, k) * (1 / 3) ** k * (2 / 3) ** (dice - k);
  return p;
}

export type Risk = 'likely' | 'even' | 'long shot' | 'needs help';

/** The odds in one word (re-test 2026-12-05, finding 3): nobody walks with a binomial table. */
export function riskOf(dice: number, need: number): Risk {
  const p = chanceOf(dice, need);
  return p < 0.1 ? 'needs help' : p >= 0.6 ? 'likely' : p >= 0.3 ? 'even' : 'long shot';
}
