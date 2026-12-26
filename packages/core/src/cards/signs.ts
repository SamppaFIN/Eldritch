/**
 * Signs of the last monster (BRDC-STORY-009): one a chapter, chapters 1–6, always of the
 * campaign's own monster. A won sign is a lesson kept, and every second lesson is a die more
 * against it in chapter 7. The words are in `content/signs.ts`.
 *
 * Pure.
 */
import { card } from './content/build.js';
import { SIGNS, type Sign } from './content/signs.js';
import type { Adventurer, EncounterCard, TaleState } from './types.js';

export { SIGNS, SIGN_STAGES, type Sign } from './content/signs.js';

/** The sign comes when the first act is done, or as this card at the latest, so a short walk meets it too. */
export const SIGN_BY = 5;
/** Lessons that make a die against the last monster. */
export const LESSONS_A_DIE = 2;

const id = (boss: string, chapter: number): string => `sign-${boss.slice(5)}-${chapter}`;

/** Every sign as a card. A horror: it costs Mind, and what helps against horrors helps here. */
export const SIGN_CARDS: readonly EncounterCard[] = Object.entries(SIGNS).flatMap(([boss, signs]) =>
  signs.map((s, i) => card('horror', id(boss, i + 1), 'any', i < 3 ? 1 : 2, s.title, s.text, [['composure', s.ways[0]], s.ways[1], s.ways[2]], s.pass, s.fail)));

export interface SignOf {
  boss: string;
  /** 1–6: the chapter, and how much of it shows. */
  chapter: number;
  sign: Sign;
}

/** Which monster's sign a card is, and how far along; `undefined` for any other card. */
export function signOf(cardId: string): SignOf | undefined {
  const m = /^sign-(\w+)-(\d)$/.exec(cardId);
  const boss = m ? `boss-${m[1]}` : '';
  const sign = m ? SIGNS[boss]?.[Number(m[2]) - 1] : undefined;
  return sign ? { boss, chapter: Number(m![2]), sign } : undefined;
}

type Marked = Pick<Adventurer, 'signs'>;
const ofRound = (a: Marked, cycle: number) => (a.signs?.cycle === cycle ? a.signs : { cycle, seen: [], held: [] });

/** Chapters whose sign was seen, and won, this round of the campaign. */
export const signsSeen = (a: Marked, cycle = 1): readonly number[] => ofRound(a, cycle).seen;
export const lessons = (a: Marked, cycle = 1): readonly number[] => ofRound(a, cycle).held;

/** Dice the lessons give against the last monster. */
export const lessonDice = (a: Marked, cycle = 1): number => Math.floor(lessons(a, cycle).length / LESSONS_A_DIE);

/** This chapter's sign, when its time has come and it has not been seen; else nothing. */
export function signFor(t: Pick<TaleState, 'actsDone' | 'encounters' | 'chapter' | 'cycle' | 'nemesis'>, a: Marked): EncounterCard | undefined {
  if (!t.nemesis || !t.chapter || t.chapter > 6) return undefined;
  if (t.actsDone < 1 && t.encounters < SIGN_BY - 1) return undefined;
  if (signsSeen(a, t.cycle ?? 1).includes(t.chapter)) return undefined;
  return SIGN_CARDS.find((c) => c.id === id(t.nemesis!, t.chapter!));
}

/** Note a sign: seen when it comes, held when it is won. */
export function noteSign(a: Adventurer, cardId: string, cycle: number, how: 'seen' | 'held'): Adventurer {
  const s = signOf(cardId);
  if (!s) return a;
  const now = ofRound(a, cycle);
  return now[how].includes(s.chapter) ? a : { ...a, signs: { ...now, [how]: [...now[how], s.chapter] } };
}

/** What a won sign leaves, in one line. */
export function lessonLine(a: Marked, cycle: number): string {
  const n = lessons(a, cycle).length;
  const dice = lessonDice(a, cycle);
  return `You learned one of its ways: ${n} held${dice ? `, +${dice} ${dice === 1 ? 'die' : 'dice'} against it in chapter 7` : ''}.`;
}
