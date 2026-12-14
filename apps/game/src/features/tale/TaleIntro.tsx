/**
 * The walk opens with the story and the monster (BRDC-STORY-006, Infinite 2026-12-14:
 * *"kävelyn aluksi esitellään tarina ja hirviö"*). The story: the season in one breath and
 * the road so far. The monster: lit as far as it is known, what happens if it wakes, and
 * how many walks until it does. A tap opens its own page.
 */
import type { CSSProperties } from 'react';
import { walkIntro } from '@es3/core';
import type { Adventurer } from '@es3/core';
import { artFor } from './cardArt.js';

const LIGHT = ['0.12', '0.3', '0.55', '0.85', '1'] as const;

export function TaleStory({ adventurer }: { adventurer: Adventurer }) {
  const i = walkIntro(adventurer);
  return (
    <section className="intro-story" aria-label="The story">
      <p className="char-box__label">The story</p>
      <p className="tale-text intro-story__premise">{i.premise}</p>
      {i.told.length ? (
        <ol className="intro-road" aria-label="Told so far">
          {i.told.map((t) => <li key={t}>{t}</li>)}
          <li aria-current="step">Tonight</li>
        </ol>
      ) : null}
    </section>
  );
}

export function TaleMonster({ adventurer, onOpen }: { adventurer: Adventurer; onOpen: () => void }) {
  const m = walkIntro(adventurer).monster;
  return (
    <section className="intro-monster" aria-label="The last monster" style={{ '--light': LIGHT[m.known] } as CSSProperties} data-tonight={m.walksLeft === 0 || undefined}>
      <div className="intro-monster__art"><img src={artFor(m.id, 'monster')} alt="" width={552} height={200} decoding="async" /></div>
      <p className="char-box__label">What waits · <span className="intro-monster__when">{m.when}</span></p>
      <h3 className="nem-name">{m.name}</h3>
      <p className="tale-text nem-epithet">{m.line}</p>
      {m.prowls ? <p className="tale-note">{m.prowls}</p> : null}
      {/* Folded, so the prelude stays short (BRDC-UI2030-005); open on the night it wakes. */}
      <details className="intro-monster__wake" open={m.walksLeft === 0 || undefined}>
        <summary className="intro-monster__head">If it wakes</summary>
        <p className="tale-text">{m.wakes}</p>
        <p className="tale-foot">{m.stakes}</p>
      </details>
      <button type="button" className="tale-link" onClick={onOpen}>Its own page ›</button>
    </section>
  );
}
