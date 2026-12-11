/** The campaign: which chapter a tale is, and how it opens (BRDC-STORY-001). */
import { CHAPTERS, type Chapter } from './content/chapters.js';
import type { Adventurer } from './types.js';

export { CHAPTERS, type Chapter } from './content/chapters.js';

export interface ChapterLine {
  /** 1-based within the cycle. */
  n: number;
  of: number;
  /** Which time round the seven: a second cycle says so. */
  cycle: number;
  chapter: Chapter;
  /** The last night's colour, if there was one. */
  since: string;
}

/** The chapter the adventurer's next (or current) tale tells: one per tale told so far. */
export function chapterOf(a: Pick<Adventurer, 'tales' | 'lastNight' | 'retold'>): ChapterLine {
  // A chapter 7 that ended before its last monster came is told again (`ending.ts`).
  const told = a.tales - (a.retold ?? 0);
  const i = told % CHAPTERS.length;
  const chapter = CHAPTERS[i]!;
  const since = a.lastNight ? (a.lastNight.won ? chapter.held : chapter.lost) : '';
  return { n: i + 1, of: CHAPTERS.length, cycle: Math.floor(told / CHAPTERS.length) + 1, chapter, since };
}
