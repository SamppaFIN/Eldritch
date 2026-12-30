/**
 * Pocket mode (Infinite 2026-12-11: *"jos puhelin on taskussa, niin kortit jää alekkain"*;
 * BRDC-APK-002): while the phone is in the pocket a card that falls due is not dealt but
 * put in a stack, with where it fell due and the ground there. The walker turns them over
 * later, one by one, in the order they came — each dealt as it would have been on the spot.
 */
import type { LatLng, TaleState, Where } from '@es3/core';

export interface QueuedCard {
  /** The draw's seed key (`routeKey`): the same card it would have been on the spot. */
  key: string;
  where: Where;
  at: LatLng | null;
  /** The res-9 cell, for a place's visit and the journal. */
  cell: string | null;
  /** The found place that deals it (its hex): marked visited when the card is turned over. */
  place?: string;
  /** Wall time, the tale's clock and the walked metres when it fell due. */
  time: number;
  clockMs: number;
  walkedM: number;
}

/** A long evening's worth; a card past it is not stacked (and the pace still moves on). */
export const QUEUE_MAX = 12;

/** Stack a card that fell due, and move the pace on as a deal would. */
export function stack(queue: readonly QueuedCard[], tale: TaleState, q: QueuedCard): { queue: QueuedCard[]; tale: TaleState } {
  return {
    queue: queue.length >= QUEUE_MAX ? [...queue] : [...queue, q],
    tale: { ...tale, lastAt: q.clockMs, lastDistanceM: q.walkedM },
  };
}

/** After a stacked card is dealt, the pace stays where the walk is, not where the card fell due. */
export const keepPace = (dealt: TaleState, before: TaleState): TaleState => ({ ...dealt, lastAt: before.lastAt, lastDistanceM: before.lastDistanceM });
