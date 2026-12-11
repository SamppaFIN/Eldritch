/**
 * Line icons from the Claude Design board (UI v0.20): the four tabs, the kinds of card a
 * reward can be, and the attributes. 24×24, stroke in the current colour.
 */
import type { ReactNode } from 'react';

const P: Readonly<Record<string, ReactNode>> = {
  walk: <><circle cx="12" cy="12" r="9" /><path d="M15.5 8.5l-2 5-5 2 2-5z" /></>,
  character: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4.5 4-6.5 8-6.5s7 2 8 6.5" /></>,
  pack: <><path d="M6 9h12l1.5 11h-15z" /><path d="M9 9V6a3 3 0 0 1 6 0v3M9.5 14h5" /></>,
  journal: <><path d="M6 3h11a1 1 0 0 1 1 1v17H7a2 2 0 0 1-2-2V4a1 1 0 0 1 1-1z" /><path d="M5 19a2 2 0 0 1 2-2h11M9 7h6M9 11h6" /></>,
  places: <><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>,
  item: <><path d="M14 4l6 6M4 20l9-9" /><path d="M11 6c3-3 7-3 9-2-1 2-1 6-4 9" /></>,
  skill: <><circle cx="8" cy="12" r="4" /><circle cx="16" cy="12" r="4" /></>,
  spell: <><circle cx="12" cy="9" r="3.5" /><path d="M12 2v2M12 14v1M5 9h2M17 9h2M7 4l1.4 1.4M17 4l-1.4 1.4M3 19c3-2 6 2 9 0s6 2 9 0" /></>,
  mythos: <><path d="M12 3l7 9-7 9-7-9z" /><circle cx="12" cy="12" r="2" /></>,
  mind: <path d="M19 14.5A8 8 0 1 1 9.5 5a6.5 6.5 0 0 0 9.5 9.5z" />,
  relic: <><circle cx="12" cy="13" r="7" /><path d="M12 9v4l3 2M10 3h4" /></>,
  courage: <path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z" />,
  attention: <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  composure: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />,
  talent: <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />,
};

export type IconName = keyof typeof P;

export function Icon({ name, size = 22 }: { name: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {P[name] ?? P.item}
    </svg>
  );
}
