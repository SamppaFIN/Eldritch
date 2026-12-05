/**
 * The epilogue (BRDC-FAST-001, `files/SEASON4-RULES.md` §3–§5): never a test. A reward if
 * any act was finished, the Shadow's verdict, a clean tale's mercy, and experience spent.
 *
 * Pure.
 */
import { gainHorror, levelUp, reward } from './adventurer.js';
import { EPILOGUES } from './content/keep.js';
import { verdictOf } from './hints.js';
import { seeded } from './rng.js';
import { CLEAN_ACTS, HORROR_PER_TALE } from './tale.js';
import { ATTRIBUTES, ATTRIBUTE_NAME, type Adventurer, type EpilogueCard, type TaleState } from './types.js';

export interface Ending {
  adventurer: Adventurer;
  epilogue: EpilogueCard;
  /** The tale's verdict, said first: did the acts outrun the Shadow (play-test 2026-12-05)? */
  verdict: string;
  gained?: string;
  events: string[];
  /** Insanity reached its end in this tale: the story goes to the Chronicles (SEASON4-RULES §4). */
  storyOver?: boolean;
  /** For the season: the tale's clues found, and the damage it dealt the Ancient One. */
  gathered: number;
  dealt: number;
}

/** The epilogue: never a test. A reward if any act was finished, the verdict, and the night's ledger. */
export function endTale(t: TaleState, a: Adventurer, rng: () => number): Ending {
  const events: string[] = [];
  let adventurer = { ...a, tales: a.tales + 1 };
  let gained: string | undefined;
  if (t.actsDone > 0) {
    const r = reward(adventurer, rng);
    adventurer = r.adventurer;
    gained = r.gained;
  } else adventurer = { ...adventurer, xp: adventurer.xp + 1 };
  if (t.agendas > t.actsDone && t.horrorThisTale < HORROR_PER_TALE && !adventurer.ended) {
    const h = gainHorror(adventurer, rng);
    adventurer = h.adventurer;
    events.push('The Shadow won this tale: a horror card goes face down.');
    if (h.madness) events.push(`Three horrors turn over. One stays: madness (${h.madness}).`);
  } else if (t.actsDone >= CLEAN_ACTS && adventurer.horror > 0) {
    adventurer = { ...adventurer, horror: adventurer.horror - 1 };
    events.push('A clean tale: one horror card is washed away.');
  }
  const before = adventurer;
  adventurer = levelUp(adventurer);
  for (const k of ATTRIBUTES) {
    if (adventurer.attrs[k] > before.attrs[k]) events.push(`Experience spent: ${ATTRIBUTE_NAME[k]} ${before.attrs[k]} → ${adventurer.attrs[k]}.`);
  }
  if (t.dealt) events.push(`This tale dealt the Ancient One ${t.dealt}.`);
  // A tale the Shadow won reads as lost, even with an act finished on the way.
  const verdict = verdictOf(t);
  const pool = EPILOGUES.filter((e) => e.won === verdict.won);
  const epilogue = pool[Math.floor(seeded(`${t.id}:epilogue`)() * pool.length)] ?? EPILOGUES[0]!;
  const storyOver = adventurer.ended;
  if (storyOver) events.push('Insanity has reached its end. The story goes to the Chronicles.');
  return {
    adventurer, epilogue, verdict: verdict.line, events, gathered: t.gathered ?? 0, dealt: t.dealt ?? 0, ...(gained ? { gained } : {}), ...(storyOver ? { storyOver } : {}),
  };
}
