/**
 * The moment a level is chosen (BRDC-GROW-006, play-test v0.21.1 finding 4): its own card,
 * the portrait's frame turned gold, what grew in large type, and a cue.
 */
import type { CSSProperties } from 'react';
import { handLimit, ATTRIBUTES, ATTRIBUTE_NAME, maxMind, talentOf } from '@es3/core';
import type { Adventurer } from '@es3/core';
import { Liquid, TaleFrame } from './parts.js';
import { CALLING } from './TaleOpening.js';

/** What changed between two adventurers, as one headline and one line. */
export function grewBy(before: Adventurer, after: Adventurer): { head: string; line: string } {
  const learned = (after.talents ?? []).find((id) => !(before.talents ?? []).includes(id));
  const t = learned ? talentOf(learned) : undefined;
  if (t) return { head: t.name, line: `${t.rule}. ${t.text}` };
  const attr = ATTRIBUTES.find((k) => after.attrs[k] > before.attrs[k]);
  if (attr) return { head: `${ATTRIBUTE_NAME[attr]} ${before.attrs[attr]} → ${after.attrs[attr]}`, line: `A die more for every ${ATTRIBUTE_NAME[attr]} test, for good.` };
  return { head: `Mind ${maxMind(before)} → ${maxMind(after)}`, line: 'A steadier mind: one more Mind before it breaks.' };
}

export function TaleGrown({ before, after, onClose }: { before: Adventurer; after: Adventurer; onClose: () => void }) {
  const g = grewBy(before, after);
  return (
    <TaleFrame kind="epilogue" id={`grown:${after.levels}`} titleId="tale-grown-title" head="Level up" side={`Level ${after.levels}`}>
      <div className="tale-grown" style={{ '--calling': CALLING[after.cls].colour } as CSSProperties}>
        <p className="tale-grown__level" aria-hidden="true">{after.levels}</p>
        <h2 id="tale-grown-title" className="tale-title" tabIndex={-1}>{g.head}</h2>
        <p className="tale-text">{g.line}</p>
        {handLimit(after) > handLimit(before) ? <p className="tale-note">And one more card with you: {handLimit(after)}.</p> : null}
      </div>
      <div className="tale-actions">
        <Liquid onClick={onClose}>Onward</Liquid>
      </div>
    </TaleFrame>
  );
}
