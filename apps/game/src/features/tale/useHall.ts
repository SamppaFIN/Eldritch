/**
 * The Hall of Fame's two halves (BRDC-HALL-004): every told story is sent to the Worker once
 * (retried on the next start if the walk was offline), and the hall is read when it is shown.
 * A demo walk's stories stay out of it.
 */
import { useEffect, useState } from 'react';
import { legendOf, load, rankLegends, saveNow, type Chronicle, type Legend } from '@es3/core';
import { fetchLegends, hallId, postLegend } from '../../data/tales.js';

const SENT = 'tale-hall-sent';

export function useHallSync(chronicles: readonly Chronicle[], on: boolean): void {
  useEffect(() => {
    if (!on || !chronicles.length) return;
    const me = hallId();
    const sent = new Set(load<string[]>(SENT, []));
    const due = chronicles.map((c) => legendOf(c, me)).filter((l) => !sent.has(l.id));
    if (!due.length) return;
    let live = true;
    void (async () => {
      for (const l of due) {
        if (!live) return;
        if (await postLegend(l)) {
          sent.add(l.id);
          saveNow(SENT, [...sent]);
        }
      }
    })();
    return () => {
      live = false;
    };
  }, [chronicles, on]);
}

export type HallState = { status: 'loading' | 'shared' | 'local'; legends: Legend[]; mine: ReadonlySet<string> };

/** The shared hall with this device's own legends always in it, even offline. */
export function useHall(chronicles: readonly Chronicle[], open: boolean): HallState {
  const own = chronicles.map((c) => legendOf(c, hallId()));
  const mine = new Set(own.map((l) => l.id));
  const [shared, setShared] = useState<Legend[] | null | undefined>(undefined);
  useEffect(() => {
    if (!open) return;
    let live = true;
    void fetchLegends().then((rows) => live && setShared(rows));
    return () => {
      live = false;
    };
  }, [open]);
  const byId = new Map<string, Legend>();
  for (const l of [...(shared ?? []), ...own]) byId.set(l.id, l);
  return { status: shared === undefined ? 'loading' : shared === null ? 'local' : 'shared', legends: rankLegends([...byId.values()]), mine };
}
