/**
 * What a walk opens with: the story so far and the monster that waits at the end of it
 * (BRDC-STORY-006, Infinite 2026-12-14: *"kävelyn aluksi esitellään tarina ja hirviö"*).
 */
import { CHAPTERS } from './content/chapters.js';
import { WAKES_UNKNOWN, WAKE_STAKES } from './content/nemeses.js';
import { nemesis, type Known } from './nemesis.js';
import { SIGN_STAGES } from './content/signs.js';
import { chapterOf } from './story.js';
import type { Adventurer } from './types.js';

/** The season in one breath. */
export const STORY_PREMISE = 'Something in Tampere has been waiting a very long time, behind a counter, at the front of a queue nobody remembers joining. This winter the queue has started to move. Seven days of walking tell the story, a chapter a day, and at the end of the seventh it wakes.';

export interface WalkIntro {
  premise: string;
  /** Chapters already told this round, by title, in order. */
  told: readonly string[];
  /** Tonight's chapter, 1-based, of how many. */
  n: number;
  of: number;
  monster: {
    id: string;
    known: Known;
    /** Its name, or "Something waits". */
    name: string;
    /** Its epithet once named, its rumour before. */
    line: string;
    /** What happens when it wakes. */
    wakes: string;
    stakes: string;
    /** Walking days until chapter 7: 0 means tonight. */
    walksLeft: number;
    /** When it wakes for good, in chapter 7. */
    when: string;
    /** Before then it shows itself, a little more each chapter (`signs.ts`). */
    prowls: string | null;
  };
}

export function walkIntro(a: Adventurer): WalkIntro {
  const c = chapterOf(a);
  const m = nemesis(a);
  const walksLeft = c.of - c.n;
  return {
    premise: STORY_PREMISE,
    told: CHAPTERS.slice(0, c.n - 1).map((ch) => ch.title),
    n: c.n,
    of: c.of,
    monster: {
      id: m.card.id,
      known: m.known,
      name: m.known ? m.card.title : 'Something waits',
      line: m.known ? m.lore.epithet : m.lore.whisper,
      wakes: m.known >= 2 ? m.lore.wakes : WAKES_UNKNOWN,
      stakes: WAKE_STAKES,
      walksLeft,
      when: walksLeft === 0 ? 'It wakes tonight' : walksLeft === 1 ? 'It wakes on your next walking day' : `It wakes in ${walksLeft} walking days`,
      // It comes on the seventh day and never before (BRDC-STORY-009, play-tests v0.40.0 and v0.42.0).
      prowls: walksLeft === 0 ? null : `Until then it only shows itself. Tonight: ${SIGN_STAGES[c.n - 1]}. Hold out, and you learn how to fight it.`,
    },
  };
}
