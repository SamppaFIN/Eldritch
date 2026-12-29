/**
 * What a card says about the earlier one it answers (BRDC-STORY-015): the link's own line, and
 * under it what the player's journal knows — the day, the card, and what was done there. The
 * journal is the only source, so the card can never remember something that did not happen.
 */
import { taleCard, threadLine } from '@es3/core';
import type { PendingEncounter } from '@es3/core';
import type { JournalEntry } from './journal.js';
import { localDay } from './taleStore.js';

export interface ThreadNote {
  line: string;
  /** "On Tuesday: Tracks That Stop." Absent when the journal has let it go. */
  past?: string;
  /** "You chose “Follow it”, and it went badly." */
  did?: string;
}

/** "Earlier today", "Yesterday", "On Tuesday", "On 8 December". */
export function whenOf(time: number, now: number): string {
  const day = localDay(time);
  if (day === localDay(now)) return 'Earlier today';
  if (day === localDay(now - 86_400_000)) return 'Yesterday';
  const noon = new Date(`${day}T12:00:00`);
  const week = now - noon.getTime() < 6.5 * 86_400_000;
  return `On ${noon.toLocaleDateString('en-GB', week ? { weekday: 'long' } : { day: 'numeric', month: 'long' })}`;
}

function didOf(e: JournalEntry): string {
  const card = taleCard(e.cardId);
  if (e.result === 'beaten') return 'You beat it.';
  if (e.result === 'escaped') return 'You got away.';
  if (e.result === 'standing') return 'It was still standing when you left.';
  const way = e.way === undefined ? undefined : card?.options[e.way]?.label;
  if (!way || !e.result) return '';
  return `You chose “${way}”, and it went ${e.result === 'pass' ? 'well' : 'badly'}.`;
}

export function threadNote(p: Pick<PendingEncounter, 'cardId' | 'thread'>, journal: readonly JournalEntry[], now: number): ThreadNote | null {
  const line = p.thread ? threadLine(p.cardId, p.thread) : undefined;
  if (!line) return null;
  const e = [...journal].reverse().find((x) => x.cardId === p.thread);
  const title = p.thread ? taleCard(p.thread)?.title : undefined;
  if (!e || !title) return { line };
  const did = didOf(e);
  return { line, past: `${whenOf(e.time, now)}: ${title}.`, ...(did ? { did } : {}) };
}
