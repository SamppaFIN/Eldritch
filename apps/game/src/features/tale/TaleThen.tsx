/**
 * A card's second beat (BRDC-STORY-004): how the first roll went, what comes after it, and
 * two ways — steady (needs 1) or bold (needs 2). After a pass you press on for more; after a
 * miss you put it right before the harm lands.
 */
import type { ReactNode } from 'react';
import { load, riskOf, thenChance, thenDice, thenNeed, thenOf } from '@es3/core';
import type { Adventurer, EncounterCard, TaleState } from '@es3/core';
import { Dice, Milestones } from './TaleCard.js';
import { Linked } from './TaleTerms.js';
import { SWIPED_KEY } from './gestures.js';
import { Changes, WaysHead } from './TaleDetails.js';

export interface TaleThenProps {
  tale: TaleState;
  adventurer: Adventurer;
  card: EncounterCard;
  acts: readonly string[];
  /** The Shadow turned on the first roll. */
  turned: boolean;
  rest: readonly string[];
  tone: (e: string) => 'bad' | undefined;
  onFollow: (index: number) => void;
  details: boolean;
  onDetails: () => void;
}

/** What a miss in the first roll would cost, said before the second beat is rolled. */
const HARM: Readonly<Record<string, string>> = {
  scene: 'a wound or −1 Mind, and Shadow +1',
  horror: '−2 Mind and Shadow +1',
  gate: '−2 Mind and Shadow +1',
};

export function TaleThen({ tale, card, acts, turned, rest, tone, onFollow, details, onDetails }: TaleThenProps): ReactNode {
  const p = tale.current;
  const first = p?.first;
  if (!p || !first) return null;
  const then = thenOf(card, first.pass);
  const ways = then.ways.map(([attr, label], i) => {
    const dice = thenDice(i);
    const need = thenNeed(i);
    return { attr, label, i, dice, need, risk: riskOf(dice, need) };
  });
  // Gold on the bold way only when it is no worse than even; otherwise on the steady one.
  const primary = first.pass && ways[1]!.risk !== 'long shot' && ways[1]!.risk !== 'needs help' ? 1 : 0;
  return (
    <>
      {/* Short and ways first (BRDC-STORY-010, play-test v0.40.0): the first roll on one line, the
          follow-up, then the two ways; what is at stake in one line under them. */}
      <p className="two-rolls__row tale-then__first" data-pass={first.pass || undefined}><span>1st · {first.pass ? 'passed' : 'missed'}</span><Dice faces={first.faces} /></p>
      <p className="tale-foot tale-then__said">{first.message}</p>
      <Milestones acts={acts} turned={turned} tale={tale} />
      <p className="tale-text tale-then">{then.text}</p>
      <div className="tale-options" role="group" aria-label="What now">
        <WaysHead details={details} onDetails={onDetails}>What now <span className="tale-swipe" data-teach={!load<boolean>(SWIPED_KEY, false) || undefined}>swipe ← steady · bold →</span></WaysHead>
        {ways.map((w) => (
          <button key={w.label} type="button" className="tale-option" data-risk={w.risk} data-attr={w.attr} data-primary={w.i === primary || undefined} onClick={() => onFollow(w.i)}>
            <span className="tale-option__main">
              <span className="tale-option__label">{w.label}</span>
              <span className="tale-option__odds">{first.pass ? (w.i === 0 ? '+1 clue' : '+2 clues, maybe a find') : w.i === 0 ? 'no harm' : 'no harm, +1 clue'}</span>
              {details ? <span className="tale-option__odds">{w.dice} dice · need {w.need} · ≈{thenChance(w.i)} %</span> : null}
            </span>
            <strong className="tale-option__risk">{w.risk}</strong>
          </button>
        ))}
      </div>
      <p className="tale-foot">{first.pass ? 'A miss raises the Shadow; you keep what you won.' : `A miss: ${HARM[card.kind] ?? 'Shadow +1'}.`}</p>
      <Changes events={rest.filter((e) => !e.startsWith('The Shadow turns a page'))} />
      {details && rest.length ? <ul className="tale-events">{rest.map((e, i) => <li key={i} data-tone={tone(e)}><Linked text={e} /></li>)}</ul> : null}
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
