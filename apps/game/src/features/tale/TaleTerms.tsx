/**
 * The glossary on screen (issues #14 and #18): any tile, chip or word wrapped in `<Term>`
 * opens a small sheet that says what it means, with "see also" links to the words it
 * leads on to — a pocket wiki of the tale. One sheet at a time; Esc or Close shuts it.
 */
import { useEffect, useRef, useSyncExternalStore } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { TERMS, TERM_DETAILS } from '@es3/core';
import { useBackClose } from '../../lib/useBackClose.js';
import type { TermId } from '@es3/core';

let open: TermId | null = null;
const subs = new Set<() => void>();
export function openTerm(id: TermId | null): void {
  open = id;
  for (const f of subs) f();
}
const subscribe = (f: () => void) => {
  subs.add(f);
  return () => void subs.delete(f);
};

/** The tiles' values now, so a detail page can show where it stands (TaleHud keeps it fresh). */
let now: Partial<Record<TermId, { value: string; share: number }>> = {};
export function setTermNow(values: typeof now): void {
  now = values;
}

export function Term({ id, children, className = '', label }: { id: TermId; children: ReactNode; className?: string; label?: string }) {
  return (
    <button type="button" className={`tale-term ${className}`} onClick={() => openTerm(id)} aria-label={label ?? `${TERMS[id].title}: what is this?`}>
      {children}
    </button>
  );
}

/** `steps`: what can be done on the Steps page, first on it (`StepBuy`). */
export function TermSheet({ steps = null }: { steps?: ReactNode }) {
  const id = useSyncExternalStore(subscribe, () => open, () => null);
  // Focus Close without scrolling to it: a detail page opens at its top.
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (id) close.current?.focus({ preventScroll: true });
  }, [id]);
  useBackClose(id !== null, () => openTerm(null)); // issue #15
  useEffect(() => {
    if (!id) return;
    const key = (e: KeyboardEvent) => e.key === 'Escape' && openTerm(null);
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [id]);
  if (!id) return null;
  const t = TERMS[id];
  // Mind, Shadow, the Act, Steps, Horror … have a whole page (Infinite 2026-12-12).
  const d = TERM_DETAILS[id];
  return (
    <div className="tale-termsheet" role="dialog" aria-modal="true" aria-labelledby="tale-term-title" onClick={(e) => e.target === e.currentTarget && openTerm(null)}>
      <div className={`tale-termsheet__card${d ? ' tale-termsheet__card--page' : ''}`}>
        <h2 id="tale-term-title" className="tale-title">{t.title}</h2>
        {now[id] ? (
          <p className="tale-termsheet__now" style={{ '--share': `${Math.round(Math.max(0, Math.min(1, now[id]!.share)) * 100)}%` } as CSSProperties}>
            <span>Now</span><strong>{now[id]!.value}</strong>
          </p>
        ) : null}
        {id === 'steps' ? steps : null}
        <p className="tale-text">{t.text}</p>
        {d ? (
          <>
            <h3 className="tale-termsheet__h">What raises it</h3>
            <ul className="tale-termsheet__list">{d.rises.map((x) => <li key={x}>{x}</li>)}</ul>
            <h3 className="tale-termsheet__h">What holds it back</h3>
            <ul className="tale-termsheet__list">{d.eases.map((x) => <li key={x}>{x}</li>)}</ul>
            <h3 className="tale-termsheet__h">At its edge</h3>
            <p className="tale-text">{d.edge}</p>
            <p className="tale-omen"><span>In the town’s telling</span>{d.lore}</p>
          </>
        ) : null}
        {t.see.length ? (
          <p className="tale-termsheet__see">
            See also{' '}
            {t.see.map((s) => (
              <button key={s} type="button" onClick={() => openTerm(s)}>{TERMS[s].title}</button>
            ))}
          </p>
        ) : null}
        <button ref={close} type="button" className="tale-termsheet__close" onClick={() => openTerm(null)}>Close</button>
      </div>
    </div>
  );
}

/** The words that open a glossary page when they appear in running text. */
const WORDS: ReadonlyArray<[RegExp, TermId]> = [
  [/^Mind$/, 'mind'], [/^Shadow$/, 'shadow'], [/^Acts?$/, 'act'], [/^clues?$/i, 'clue'], [/^Steps$/, 'steps'],
  [/^Mythos$/, 'mythos'], [/^Horror$/, 'horror'], [/^Insanity$/, 'insanity'], [/^madness$/i, 'madness'],
  [/^Snowstorm$/, 'storm'], [/^Aurora$/, 'aurora'], [/^Follow(er|ed)$/, 'follower'], [/^Reckoning$/, 'reckoning'],
  [/^Courage$/, 'courage'], [/^Attention$/, 'attention'], [/^Composure$/, 'composure'],
];
const SPLIT = /\b(Mind|Shadow|Acts?|[Cc]lues?|Steps|Mythos|Horror|Insanity|[Mm]adness|Snowstorm|Aurora|Follower|Followed|Reckoning|Courage|Attention|Composure)\b/;

/** Running text with the glossary's words as links (issue #18): each opens its page. */
export function Linked({ text }: { text: string }) {
  const parts = text.split(SPLIT);
  return (
    <>
      {parts.map((p, i) => {
        const id = i % 2 ? WORDS.find(([re]) => re.test(p))?.[1] : undefined;
        return id ? <Term key={i} id={id}>{p}</Term> : p;
      })}
    </>
  );
}
