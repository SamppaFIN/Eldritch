/**
 * The three last monsters (Infinite 2026-12-05, "LOPPUHIRVIÖT"). Which one comes is the
 * campaign's own (`nemesis.ts`), and it comes only in chapter 7 (BRDC-STORY-009): before that it
 * shows itself a little at a time (`signs.ts`). Beat it and the tale is won outright.
 *
 * Pure.
 */
import { card } from './content/build.js';
import type { EncounterCard, TaleState } from './types.js';
import type { TerrainKind } from '../types/domain.js';

/**
 * Hits to beat a last monster, the same at every level (play-test v0.25.0, finding 2 — a hit more
 * per level made growing harder). Measured with `pnpm sim:tale` (BRDC-BALANCE-001): it comes once
 * a campaign, and its signs give dice against it (BRDC-STORY-009).
 */
export const BOSS_HITS = 8;

export const BOSSES: readonly EncounterCard[] = [
  card('monster', 'boss-envoy', 'any', 2, 'The Envoy of the Shadow King',
    'A tall man in a coat of the wrong decade walks faster than you without hurrying. Every time you look he has a different face, and every face is smiling about the same thing.',
    [['courage', 'Strike before he changes']],
    'His last face is surprised. Then there is only a coat on the snow, and then not even that.',
    'He tips his hat and is gone, faster than you. He will be waiting somewhere you walk.',
    { foe: { might: 2, toughness: BOSS_HITS, tier: 3, special: 'shifts' }, footnote: 'His position updates every ten minutes. Yours, he says, updates constantly.' }),
  card('monster', 'boss-deep', 'any', 2, 'The Lord of the Deep',
    'The ice on the lake heaves. Something the size of the pier lifts its head through the hole, and the water in your own body leans towards it.',
    [['courage', 'Drive it back under']],
    'The rite holds. It sinks, and the ice closes over the place where it was as if it had never broken.',
    'It goes back under, unbeaten. The shore will be colder from now on.',
    { foe: { might: 2, toughness: BOSS_HITS, tier: 3, special: 'deep' } }),
  card('monster', 'boss-dream', 'any', 2, 'The Master of the Dream-Weave',
    'A building you have passed a thousand times has a door you have never seen. Behind it every room is a room you dreamed, and in the last one something is weaving you in.',
    [['composure', 'Wake up inside the dream']],
    'You wake. The door is a wall again. You remember everything, which is the price.',
    'You wake on the pavement with the thread still in your hand. Tonight it will weave again.',
    { foe: { might: 2, toughness: BOSS_HITS, tier: 3, special: 'dream' } }),
];

/** In chapter 7 it comes when the first act is done, or as this card at the latest. */
export const BOSS_BY = 5;

export const isBoss = (id: string): boolean => BOSSES.some((b) => b.id === id);

/** The last monster, when its time has come and it has not been met this tale; else nothing. */
export function bossFor(t: Pick<TaleState, 'actsDone' | 'encounters' | 'seen' | 'seed' | 'chapter' | 'nemesis'>, terrain: TerrainKind | undefined): EncounterCard | undefined {
  if (t.chapter !== 7 || t.seen.some(isBoss)) return undefined;
  if (t.actsDone < 1 && t.encounters < BOSS_BY - 1) return undefined;
  // The campaign's own nemesis, the same all seven chapters, so it can be learned (`nemesis.ts`).
  const own = t.nemesis ? BOSSES.find((b) => b.id === t.nemesis) : undefined;
  if (own) return own;
  if (terrain === 'lake' || terrain === 'coast' || terrain === 'marsh') return BOSSES[1];
  let h = 0;
  for (const ch of t.seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % 2 ? BOSSES[0] : BOSSES[2];
}
