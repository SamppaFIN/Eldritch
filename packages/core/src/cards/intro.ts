/**
 * What a walk opens with: the story so far and the monster that waits at the end of it
 * (BRDC-STORY-006, Infinite 2026-12-14: *"kävelyn aluksi esitellään tarina ja hirviö"*).
 */
import { CHAPTERS } from './content/chapters.js';
import { WAKES_UNKNOWN, WAKE_STAKES } from './content/nemeses.js';
import { nemesis, type Known } from './nemesis.js';
import { chapterOf } from './story.js';
import type { Adventurer } from './types.js';

/** The season in one breath. */
export const STORY_PREMISE = 'Something in Tampere has been waiting a very long time, behind a counter, at the front of a queue nobody remembers joining. This winter the queue has started to move. Seven walks tell the story, a chapter each, and at the end of the seventh it wakes.';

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
    /** Walks until chapter 7: 0 means tonight. */
    walksLeft: number;
    /** "Tonight", "Next walk", "In 3 walks". */
    when: string;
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
      when: walksLeft === 0 ? 'It wakes tonight' : walksLeft === 1 ? 'It wakes on your next walk' : `It wakes in ${walksLeft} walks`,
    },
  };
}
