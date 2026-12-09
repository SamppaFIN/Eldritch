/**
 * A level is chosen, not given (BRDC-GROW-002, issue #20): between walks the walker picks
 * what grows. Shown on the night's card and in the Character view while a level waits.
 */
import { ATTRIBUTE_NAME, canLevel, levelChoices, maxMind, nextTalent } from '@es3/core';
import type { Adventurer, LevelChoice } from '@es3/core';
import { useFirstTime } from './useFirstTime.js';
import { Icon } from './icons.js';

const WHAT: Readonly<Record<LevelChoice, string>> = {
  courage: 'fight and face things: monsters, doors, the dark',
  attention: 'notice and read: clues, tracks, small print',
  composure: 'hold together: horrors, crowds; widens the mind too',
  mind: 'a steadier mind: one more Mind for good',
  talent: '',
};

function label(a: Adventurer, c: LevelChoice): string {
  if (c === 'talent') return `Talent: ${nextTalent(a)?.name ?? ''}`;
  if (c === 'mind') return `Mind ${maxMind(a)} → ${maxMind(a) + 1}`;
  return `${ATTRIBUTE_NAME[c]} ${a.attrs[c]} → ${a.attrs[c] + 1}`;
}

export function TaleLevel({ adventurer: a, onRaise }: { adventurer: Adventurer; onRaise: (c: LevelChoice) => void }) {
  const ready = canLevel(a);
  const first = useFirstTime('level', ready);
  if (!ready) return null;
  return (
    <section className="tale-level" aria-label="Level up">
      <p className="tale-level__head">Level {a.levels + 1} — choose what grows</p>
      {first ? <p className="tale-new"><strong>New:</strong> experience is spent between walks, and you decide on what. It keeps if you choose later, in Character.</p> : null}
      <div className="tale-level__row">
        {levelChoices(a).map((c) => (
          <button key={c} type="button" className="tale-level__pick" data-attr={c} onClick={() => onRaise(c)}>
            <span className="tale-level__icon"><Icon name={c === 'mind' ? 'composure' : c} /></span>
            <strong>{label(a, c)}</strong>
            <span>{c === 'talent' ? `${nextTalent(a)?.rule}. ${nextTalent(a)?.text}` : WHAT[c]}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
