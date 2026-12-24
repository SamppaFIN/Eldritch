/**
 * The story's first page: six callings in coloured words, and a tap on one begins
 * (BRDC-ADVENTURER-001).
 *
 * Infinite 2026-12-02: *"se hahmon valinta eka, mutta värikkäänä tekstinä"* — no grid of
 * boxes, no name field, no second button. Each line is the calling's name in its own
 * colour and the one thing it is good at; the whole line is the tap target.
 */
import type { CSSProperties } from 'react';
import { CLASSES, KEEP_CARDS } from '@es3/core';
import type { ClassId } from '@es3/core';
import { TaleFrame } from './parts.js';

/** Each calling's colour and the half-line that says who they are. */
export const CALLING: Readonly<Record<ClassId, { colour: string; who: string }>> = {
  doctor: { colour: 'var(--ark-clue)', who: 'the doctor, who tends as she goes' },
  soldier: { colour: 'var(--ark-blood)', who: 'the soldier, who has run this drill' },
  occultist: { colour: 'var(--s4-spell)', who: 'the occultist, with three spells' },
  journalist: { colour: 'var(--ark-ochre)', who: 'the journalist, who takes it twice' },
  librarian: { colour: 'var(--sacred-gold)', who: 'who reads the footnotes' },
  surveyor: { colour: 'var(--mystic-cyan)', who: 'who measures twice' },
  dockworker: { colour: 'var(--s4-copper)', who: 'who lifts what others will not' },
  medium: { colour: 'var(--s4-spell)', who: 'who listens back' },
  watchman: { colour: 'var(--awareness-green)', who: 'who has seen worse' },
  smuggler: { colour: 'var(--s4-madness)', who: 'who knows a way round' },
};

/** The design plan's four investigators first, then the six callings of Härmälä. */
const GROUPS: readonly { head: string; ids: readonly ClassId[] }[] = [
  { head: 'The investigators', ids: ['doctor', 'soldier', 'occultist', 'journalist'] },
  { head: 'Or take up a calling', ids: ['librarian', 'surveyor', 'dockworker', 'medium', 'watchman', 'smuggler'] },
];

export interface TaleOpeningProps {
  demo: boolean;
  onPick: (cls: ClassId) => void;
  /** Offered only outside the demo: try the whole thing without walking. */
  onDemo?: (() => void) | undefined;
  /** Inside the demo: back to the real walk. */
  onExit?: (() => void) | undefined;
  /** The item the last adventurer handed on, and who they were (SEASON4-RULES §4). */
  heirloom?: string | null;
  from?: string | undefined;
}

export function TaleOpening({ demo, onPick, onDemo, onExit, heirloom, from }: TaleOpeningProps) {
  const handed = heirloom ? KEEP_CARDS.find((k) => k.id === heirloom)?.title : undefined;
  return (
    <TaleFrame kind="prelude" id="opening" titleId="tale-open-title" head={demo ? 'Demo walk' : 'Season 4'} side="The Call of the Aurora">
      <h2 id="tale-open-title" className="tale-title">Who walks tonight?</h2>
      <p className="tale-text">{from ? '' : 'Welcome, adventurer. '}The aurora has come down to the streetlights, and the queue in the old terminal is moving again. Somebody has to walk.</p>
      {handed ? <p className="tale-note">You will carry <strong>{handed}</strong>{from ? `, left to you by ${from}` : ''}.</p> : null}
      {GROUPS.map((g) => (
        <section key={g.head} aria-label={g.head}>
          <h3 className="tale-hand__head">{g.head}</h3>
          <ul className="tale-callings">
            {CLASSES.filter((c) => g.ids.includes(c.id)).map((c) => (
              <li key={c.id}>
                <button type="button" className="tale-calling" style={{ '--calling': CALLING[c.id].colour } as CSSProperties} aria-label={`${c.name}, ${CALLING[c.id].who}`} onClick={() => onPick(c.id)}>
                  <span className="tale-calling__name">{c.name.replace(/^The /, '')}</span>
                  <span className="tale-calling__who">{CALLING[c.id].who}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p className="tale-foot">
        {demo
          ? 'Tap a name: the story begins, and the demo walks the lake for you, eight times faster.'
          : 'Tap a name and the story begins.'}
      </p>
      {onDemo ? (
        <button type="button" className="tale-link" onClick={onDemo}>
          Try it first as a demo walk →
        </button>
      ) : null}
      {demo && onExit ? (
        <button type="button" className="tale-link" onClick={onExit}>
          ← Exit demo
        </button>
      ) : null}
    </TaleFrame>
  );
}
