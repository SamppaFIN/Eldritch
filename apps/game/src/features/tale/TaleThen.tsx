/**
 * A card's second beat (BRDC-STORY-004): how the first roll went, what comes after it, and
 * two ways — steady (needs 1) or bold (needs 2). After a pass you press on for more; after a
 * miss you put it right before the harm lands.
 */
import type { ReactNode } from 'react';
import { ATTRIBUTE_NAME, load, riskOf, thenDice, thenNeed, thenOf } from '@es3/core';
import type { Adventurer, EncounterCard, TaleState } from '@es3/core';
import { Dice } from './TaleCard.js';
import { Linked } from './TaleTerms.js';
import { SWIPED_KEY } from './gestures.js';

export interface TaleThenProps {
  tale: TaleState;
  adventurer: Adventurer;
  card: EncounterCard;
  acts: readonly string[];
  rest: readonly string[];
  tone: (e: string) => 'bad' | undefined;
  onFollow: (index: number) => void;
}

/** What a miss in the first roll would cost, said before the second beat is rolled. */
const HARM: Readonly<Record<string, string>> = {
  scene: 'a wound or −1 Mind, and Shadow +1',
  horror: '−2 Mind and Shadow +1',
  gate: '−2 Mind and Shadow +1',
};

export function TaleThen({ tale, adventurer, card, acts, rest, tone, onFollow }: TaleThenProps): ReactNode {
  const p = tale.current;
  const first = p?.first;
  if (!p || !first) return null;
  const then = thenOf(card, first.pass);
  const ways = then.ways.map(([attr, label], i) => {
    const dice = thenDice(tale, adventurer, card, then, i);
    const need = thenNeed(i);
    return { attr, label, i, dice, need, risk: riskOf(dice, need) };
  });
  // Gold on the bold way only when it is no worse than even; otherwise on the steady one.
  const primary = first.pass && ways[1]!.risk !== 'long shot' && ways[1]!.risk !== 'needs help' ? 1 : 0;
  return (
    <>
      <Dice faces={first.faces} />
      <p className={first.pass ? 'tale-outcome tale-outcome--pass' : 'tale-outcome tale-outcome--fail'}>{first.message}</p>
      {acts.map((e) => <p key={e} className="tale-act">{e}</p>)}
      {rest.length ? <ul className="tale-events">{rest.map((e, i) => <li key={i} data-tone={tone(e)}><Linked text={e} /></li>)}</ul> : null}
      <p className="tale-text tale-then">{then.text}</p>
      <p className="tale-note">
        {first.pass
          ? 'Press on for more: the steady way +1 clue, the bold +2. A miss raises the Shadow, and you keep what you won.'
          : `The harm waits: ${HARM[card.kind] ?? 'Shadow +1'}. Put it right and it never lands; the bold way finds a clue too.`}
      </p>
      <div className="tale-options" role="group" aria-label="What now">
        <p className="tale-options__head" aria-hidden="true">What now <span className="tale-swipe" data-teach={!load<boolean>(SWIPED_KEY, false) || undefined}>swipe ← steady · bold →</span></p>
        {ways.map((w) => (
          <button key={w.label} type="button" className="tale-option" data-risk={w.risk} data-attr={w.attr} data-primary={w.i === primary || undefined} onClick={() => onFollow(w.i)}>
            <span className="tale-option__main">
              <span className="tale-option__label">{w.label}</span>
              <span className="tale-option__odds">
                <span className="tale-option__attr">{ATTRIBUTE_NAME[w.attr]}</span> · {w.dice} {w.dice === 1 ? 'die' : 'dice'} · need {w.need} · {first.pass ? `+${w.need} clue${w.need > 1 ? 's' : ''}` : w.i === 0 ? 'no harm' : 'no harm, +1 clue'}
              </span>
            </span>
            <strong className="tale-option__risk">{w.risk}</strong>
          </button>
        ))}
      </div>
    </>
  );
}

/**
 * Both rolls on the outcome (Sammon takomo 9, BRDC-HUD-019): the first is no longer lost when
 * the second beat replaces it, and the outcome's colour is the whole card's, not the last die's.
 */
export function TwoRolls({ first, faces, second }: { first: { pass: boolean; faces: number[] }; faces: number[]; second: boolean }): ReactNode {
  return (
    <div className="two-rolls">
      <p className="two-rolls__row" data-pass={first.pass || undefined}><span>1st · {first.pass ? 'passed' : 'missed'}</span><Dice faces={first.faces} /></p>
      <p className="two-rolls__row" data-pass={second || undefined}><span>2nd · {second ? 'passed' : 'missed'}</span><Dice faces={faces} /></p>
    </div>
  );
}

/** pass · even · fail: both beats passed, one of the two, neither. */
export function outcomeTone(p: { pass?: boolean; first?: { pass: boolean }; thenIndex?: number; successes?: number; need?: number }): 'pass' | 'even' | 'fail' {
  if (!p.first || p.thenIndex === undefined) return p.pass ? 'pass' : 'fail';
  const second = (p.successes ?? 0) >= (p.need ?? 1);
  return p.first.pass && second ? 'pass' : p.first.pass || second ? 'even' : 'fail';
}
