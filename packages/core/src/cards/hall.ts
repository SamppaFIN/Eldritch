/**
 * Season 4's Hall of Fame (BRDC-HALL-004, Infinite 2026-12-14: *"Hall of fame ainakin kun
 * seikkailu päättyy.. päivitä seasonin tulokset cloudflareen"*). When a story is told, its
 * line in the Chronicles becomes a legend: shown at once, and shared through the Worker so
 * every walker's legends stand in one hall.
 *
 * Pure, and free of the rest of the card rules: the Worker imports this file on its own
 * (`@es3/core/hall`) to check what it is sent.
 */

/** One told story, as the hall keeps it. */
export interface Legend {
  /** Unique per story: the device's hall id and the story's birth. */
  id: string;
  /** Who walked it: one id per device, never a name. */
  playerId: string;
  season: string;
  name: string;
  cls: string;
  born: string;
  ended: string;
  tales: number;
  acts: number;
  levels: number;
  /** Last monsters beaten. */
  beaten: number;
  renown: number;
}

/** What a told story is worth: an act 10, a tale 5, a level grown 15, a last monster 60. */
export const RENOWN = { act: 10, tale: 5, level: 15, beaten: 60 } as const;

export function renownOf(s: Pick<Legend, 'acts' | 'tales' | 'levels' | 'beaten'>): number {
  return s.acts * RENOWN.act + s.tales * RENOWN.tale + Math.max(0, s.levels - 1) * RENOWN.level + s.beaten * RENOWN.beaten;
}

const MAX_TEXT = 40;
const count = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(9999, Math.floor(v))) : 0);
const text = (v: unknown, max = MAX_TEXT): string => (typeof v === 'string' ? v.trim().slice(0, max) : '');

/**
 * A legend from what was sent, or `null`. The renown is always worked out again here: a
 * client cannot send its own.
 */
export function cleanLegend(raw: unknown): Legend | null {
  const r = raw as Partial<Record<keyof Legend, unknown>> | null;
  if (!r || typeof r !== 'object') return null;
  const id = text(r.id, 80);
  const playerId = text(r.playerId, 80);
  const name = text(r.name);
  const cls = text(r.cls, 20);
  if (!id || !playerId || !name || !cls || !/^[a-z]+$/.test(cls)) return null;
  const base = { tales: count(r.tales), acts: count(r.acts), levels: Math.max(1, count(r.levels)), beaten: count(r.beaten) };
  return {
    id, playerId, season: text(r.season, 20) || 's4', name, cls,
    born: text(r.born, 10), ended: text(r.ended, 10),
    ...base, renown: renownOf(base),
  };
}

/** Highest renown first; on a tie, the story told first. */
export function rankLegends(rows: readonly Legend[]): Legend[] {
  return [...rows].sort((a, b) => b.renown - a.renown || a.ended.localeCompare(b.ended) || a.id.localeCompare(b.id));
}

/** Where a legend stands among the rest: 1-based, or 0 if it is not there. */
export const placeOf = (rows: readonly Legend[], id: string): number => rankLegends(rows).findIndex((l) => l.id === id) + 1;
