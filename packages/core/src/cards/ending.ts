/**
 * The epilogue (BRDC-FAST-001, `files/SEASON4-RULES.md` §3–§5): never a test. A reward if
 * any act was finished, the Shadow's verdict, a clean tale's mercy, and the night's ledger:
 * experience paid, cards kept, and a level to choose (BRDC-GROW-002).
 *
 * Pure.
 */
import { gainHorror, reward } from './adventurer.js';
import { XP_NIGHT, canLevel } from './growth.js';
import { EPILOGUES, KEEP_CARDS } from './content/keep.js';
import { verdictOf } from './hints.js';
import { setDown, unmetFinale } from './resume.js';
import { seeded } from './rng.js';
import { CLEAN_ACTS, HORROR_PER_TALE } from './tale.js';
import { type Adventurer, type EpilogueCard, type TaleState } from './types.js';

/** The seventh chapter's own ends (BRDC-STORY-002, play-test v0.23.0 finding 2). */
export const FINALE_WON: EpilogueCard = {
  id: 'finale-won', won: true, title: 'Your Number Is Called',
  text: 'You walk up to the counter on your own feet. The clerk looks at the last monster’s file, then at you, and stamps it CLOSED. The queue outside the old hall breaks up, slowly, like people waking. Somewhere a bell is rung once, for you. You go home through a town that does not know what you did, which is exactly how it should be.',
};
export const FINALE_LOST: EpilogueCard = {
  id: 'finale-lost', won: false, title: 'The Queue Closes Behind You',
  text: 'It was not beaten tonight. The hall’s doors shut, quietly, and the queue outside is one person longer, and very patient. You are still yourself, mostly. The clerk has kept your file open. That, he says, is a courtesy he rarely extends.',
};

export interface Ending {
  adventurer: Adventurer;
  epilogue: EpilogueCard;
  /** The tale's verdict, said first: did the acts outrun the Shadow (play-test 2026-12-05)? */
  verdict: string;
  gained?: string;
  events: string[];
  /** Experience this tale paid, the walk's own included (BRDC-GROW-002). */
  xp: number;
  /** A level waits to be chosen. */
  levelReady?: boolean;
  /** Insanity reached its end in this tale: the story goes to the Chronicles (SEASON4-RULES §4). */
  storyOver?: boolean;
  /** For the season: the tale's clues found, and the damage it dealt the Ancient One. */
  gathered: number;
  dealt: number;
  /** The tale set down for the day's next walk (`resume.ts`); null when it is told for good. */
  paused: TaleState | null;
}

/** The epilogue: never a test. A reward if any act was finished, the verdict, and the night's ledger. */
export function endTale(t: TaleState, a: Adventurer, rng: () => number): Ending {
  const events: string[] = [];
  // The last chapter is told only when its last monster was met; a walk that ended before it
  // comes tells chapter 7 again next time (play-test v0.25.0, finding 1).
  const unmet = unmetFinale(t);
  // A tale picked up again on the same day: its night and its act reward are paid once.
  const had = t.settled;
  let adventurer = { ...a, tales: a.tales + 1, ...(unmet ? { retold: (a.retold ?? 0) + 1 } : {}) };
  let gained: string | undefined;
  if (t.actsDone > 0 && !had?.acts) {
    const r = reward(adventurer, rng);
    adventurer = r.adventurer;
    gained = r.gained;
  }
  // Every walk pays: a lost evening too (Arkham LCG), at least XP_NIGHT in all.
  const night = had ? 0 : Math.max(1, XP_NIGHT - (t.xpEarned ?? 0));
  adventurer = { ...adventurer, xp: adventurer.xp + night };
  const xp = (t.xpEarned ?? 0) + night;
  const lost = t.agendas > t.actsDone && t.horrorThisTale < HORROR_PER_TALE && !adventurer.ended && !had?.lost;
  const clean = !lost && t.actsDone >= CLEAN_ACTS && adventurer.horror > 0 && !had?.clean && !(had?.lost && t.agendas > t.actsDone);
  if (lost) {
    const h = gainHorror(adventurer, rng);
    adventurer = h.adventurer;
    events.push('The Shadow won this tale: a horror card goes face down.');
    if (h.madness) events.push(`The horrors turn over. One stays: madness (${h.madness}).`);
  } else if (clean) {
    adventurer = { ...adventurer, horror: adventurer.horror - 1 };
    events.push('A clean tale: one horror card is washed away.');
  }
  const kept = [...(t.kept ?? []), ...(gained ? [gained] : [])].filter((id) => id !== 'mind');
  events.unshift(`Tonight: +${xp} XP · ${t.actsDone} act${t.actsDone === 1 ? '' : 's'}${kept.length ? ` · kept ${kept.map((id) => KEEP_CARDS.find((k) => k.id === id)?.title ?? id).join(', ')}` : ''}.`);
  // The day's ledger: a second walk adds to the first ("What you got today").
  const before = had && a.lastNight?.day === t.id.slice(0, 10) ? a.lastNight : undefined;
  adventurer = { ...adventurer, lastNight: { day: t.id.slice(0, 10), xp: xp + (before?.xp ?? 0), acts: t.actsDone, kept: [...(before?.kept ?? []), ...kept], won: verdictOf(t).won, line: verdictOf(t).line } };
  const levelReady = canLevel(adventurer);
  if (levelReady) events.push('A level is ready: choose what grows.');
  if (t.dealt) events.push(`This tale dealt the Ancient One ${t.dealt}.`);
  // A tale the Shadow won reads as lost, even with an act finished on the way.
  const verdict = verdictOf(t);
  const pool = EPILOGUES.filter((e) => e.won === verdict.won);
  // The campaign's last chapter ends as a finale, won or lost, and says the next round begins (BRDC-STORY-002).
  const finale = t.chapter === 7 && !unmet ? (t.bossBeaten ? FINALE_WON : FINALE_LOST) : null;
  const epilogue = finale ?? pool[Math.floor(seeded(`${t.id}:epilogue`)() * pool.length)] ?? EPILOGUES[0]!;
  if (unmet) events.push('The last monster did not come tonight. Chapter 7 waits for your next walk.');
  if (finale) events.push('The campaign is told. Round 2 begins with your next walk: the same town, the Shadow a step sooner.');
  const storyOver = adventurer.ended;
  if (storyOver) events.push('Insanity has reached its end. The story goes to the Chronicles.');
  return {
    adventurer, epilogue, verdict: verdict.line, events, xp, ...(levelReady ? { levelReady } : {}), gathered: t.gathered ?? 0, dealt: t.dealt ?? 0, paused: setDown(t, storyOver, { horror: lost, clean }), ...(gained ? { gained } : {}), ...(storyOver ? { storyOver } : {}),
  };
}
