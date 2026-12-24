/**
 * The card shows what matters; the rest opens on a tap (BRDC-UI2030-006, Infinite
 * 2026-12-24: *"lisätiedot saa auki ainoastaan näkyviin oleellinen"*).
 *
 * `useDetails` is one choice for every card, remembered: a walker who wants the dice in
 * numbers taps Details once. `Changes` is what the card did, added up; `TaleMore` is the fold.
 */
import { useState, type ReactNode } from 'react';
import { load, saveNow } from '@es3/core';
import { changesOf } from './changes.js';

const DETAILS_KEY = 'tale-details';

export function useDetails(): [boolean, () => void] {
  const [on, setOn] = useState(() => load<boolean>(DETAILS_KEY, false));
  return [on, () => {
    saveNow(DETAILS_KEY, !on);
    setOn(!on);
  }];
}

/** The head over the ways: what to do, and Details at its right. */
export function WaysHead({ children, details, onDetails }: { children: ReactNode; details: boolean; onDetails: () => void }) {
  return (
    <div className="ways-head">
      <p className="tale-options__head" aria-hidden="true">{children}</p>
      <button type="button" className="ways-head__more" aria-label="Details" aria-expanded={details} onClick={onDetails}>Details</button>
    </div>
  );
}

export function Changes({ events }: { events: readonly string[] }) {
  const all = changesOf(events);
  if (!all.length) return null;
  return (
    <ul className="tale-changes" aria-label="What changed">
      {all.map((c) => <li key={c.key} data-tone={c.tone}>{c.label}</li>)}
    </ul>
  );
}

export function TaleMore({ label, open, children }: { label: string; open?: boolean; children: ReactNode }) {
  return (
    <details className="tale-more" open={open || undefined}>
      <summary>{label}</summary>
      <div className="tale-more__body">{children}</div>
    </details>
  );
}
