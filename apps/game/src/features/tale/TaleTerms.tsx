/**
 * The glossary on screen (issues #14 and #18): any tile, chip or word wrapped in `<Term>`
 * opens a small sheet that says what it means, with "see also" links to the words it
 * leads on to — a pocket wiki of the tale. One sheet at a time; Esc or Close shuts it.
 */
import { useEffect, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import { TERMS } from '@es3/core';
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

export function Term({ id, children, className = '', label }: { id: TermId; children: ReactNode; className?: string; label?: string }) {
  return (
    <button type="button" className={`tale-term ${className}`} onClick={() => openTerm(id)} aria-label={label ?? `${TERMS[id].title}: what is this?`}>
      {children}
    </button>
  );
}

export function TermSheet() {
  const id = useSyncExternalStore(subscribe, () => open, () => null);
  useBackClose(id !== null, () => openTerm(null)); // issue #15
  useEffect(() => {
    if (!id) return;
    const key = (e: KeyboardEvent) => e.key === 'Escape' && openTerm(null);
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [id]);
  if (!id) return null;
  const t = TERMS[id];
  return (
    <div className="tale-termsheet" role="dialog" aria-modal="true" aria-labelledby="tale-term-title" onClick={(e) => e.target === e.currentTarget && openTerm(null)}>
      <div className="tale-termsheet__card">
        <h2 id="tale-term-title" className="tale-title">{t.title}</h2>
        <p className="tale-text">{t.text}</p>
        {t.see.length ? (
          <p className="tale-termsheet__see">
            See also{' '}
            {t.see.map((s) => (
              <button key={s} type="button" onClick={() => openTerm(s)}>{TERMS[s].title}</button>
            ))}
          </p>
        ) : null}
        <button type="button" className="tale-termsheet__close" onClick={() => openTerm(null)} autoFocus>Close</button>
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
