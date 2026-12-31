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

/** Chapters told so far, all rounds together. */
export const toldOf = (a: Pick<Adventurer, 'tales' | 'retold'>): number => a.tales - (a.retold ?? 0);

/**
 * One walking day, one chapter (BRDC-LORE-010, Infinite 2026-12-26: *"miten noi päivät
 * menee"*). The day's first walk opens the next chapter; a second walk on the same day goes on
 * with the same one. A told finale does not come back: the next round may begin at once.
 * `free` (test mode) opens a chapter for every tale.
 */
export function openChapter(a: Adventurer, day: string, free = false): { adventurer: Adventurer; again: boolean } {
  const told = toldOf(a);
  const on = a.chapterOn;
  if (!free && on?.day === day && told > on.told && told % CHAPTERS.length !== 0) {
    return { adventurer: { ...a, retold: a.tales - on.told }, again: true };
  }
  return { adventurer: { ...a, chapterOn: { day, told } }, again: false };
}

/** Between walks: `today`'s chapter is told, so the next one waits for another day. */
export const nextIsTomorrow = (a: Pick<Adventurer, 'tales' | 'retold' | 'chapterOn'>, today: string): boolean =>
  !!a.chapterOn && a.chapterOn.day === today && toldOf(a) > a.chapterOn.told && toldOf(a) % CHAPTERS.length !== 0;

/** Between walks: the next chapter can be opened at once. `free`: test mode. */
export const nextOpen = (a: Pick<Adventurer, 'tales' | 'retold' | 'chapterOn' | 'ended'>, today: string, free = false): boolean => !a.ended && (free || !nextIsTomorrow(a, today));

/** The chapter the adventurer's next (or current) tale tells: one per walking day (`openChapter`). */
export function chapterOf(a: Pick<Adventurer, 'tales' | 'lastNight' | 'retold'>): ChapterLine {
  // A chapter 7 that ended before its last monster came is told again (`ending.ts`).
  const told = toldOf(a);
  const i = told % CHAPTERS.length;
  const chapter = CHAPTERS[i]!;
  const since = a.lastNight ? (a.lastNight.won ? chapter.held : chapter.lost) : '';
  return { n: i + 1, of: CHAPTERS.length, cycle: Math.floor(told / CHAPTERS.length) + 1, chapter, since };
}
