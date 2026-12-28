/**
 * The walk's first card (BRDC-ONBOARD-010, BRDC-UI2030-006): tonight's chapter, what has
 * happened since, the monster on one line, and what kind of walk this is. Everything else —
 * the story so far, the night's own prelude, the race — waits behind More about tonight.
 */
import type { CSSProperties } from 'react';
import { classOf, preludeOf, taleActNeed, taleShadowThreshold } from '@es3/core';
import type { Adventurer, AuroraDay, TaleState, Weather } from '@es3/core';
import { Liquid, TaleFrame } from './parts.js';
import { CALLING } from './TaleOpening.js';
import { TaleMore } from './TaleDetails.js';
import { TaleChapter, TaleSince, TaleStreak } from './TaleSince.js';
import { TaleMonster, TaleStory } from './TaleIntro.js';
import { TaleWalkKind, type WalkKindProps } from './TaleWalkKind.js';

export interface TalePreludeProps {
  prelude: NonNullable<ReturnType<typeof preludeOf>>;
  tale: TaleState;
  adventurer: Adventurer;
  weather: Weather | null;
  aurora: AuroraDay | null;
  onKind: WalkKindProps['onPick'];
  onMonster: () => void;
  onWalk: () => void;
  /** Test mode: a chapter for every tale (BRDC-SIM-004). */
  test?: boolean;
  /** The days behind were read just now (`TaleDays`): no greeting and no last night again. */
  brief?: boolean;
}

export function TalePrelude({ prelude, tale, adventurer: a, weather, aurora, onKind, onMonster, onWalk, test = false, brief = false }: TalePreludeProps) {
  const cls = classOf(a.cls);
  const colour = { '--calling': CALLING[a.cls].colour } as CSSProperties;
  const sky = [
    weather === 'storm' ? 'Snowstorm tonight: one way on every card is shelter, the bold way is harder.' : '',
    aurora?.spell ? `${aurora.name}: spells ${aurora.spell > 0 ? 'roll a die more' : 'roll a die fewer'}.` : '',
  ].filter(Boolean).join(' ');
  return (
    <TaleFrame kind="prelude" id={prelude.id} titleId="tale-prelude-title" head="Prelude" side={<span className="tale-who" style={colour}>{cls.name}</span>}>
      {/* A returning walker is greeted first; the kind of walk stays right under the story (BRDC-UI2030-005). */}
      {a.tales > 0 && !brief ? <TaleSince adventurer={a} tale={tale} /> : null}
      <TaleChapter adventurer={a} tale={tale} titleId="tale-prelude-title" test={test} />
      <TaleWalkKind onPick={onKind} />
      {a.tales > 0 && !brief ? null : <TaleSince adventurer={a} tale={tale} brief={brief} />}
      <TaleMonster adventurer={a} onOpen={onMonster} />
      {sky ? <p className="tale-note pack-sky">{sky}</p> : null}
      <TaleMore label="More about tonight">
        <TaleStory adventurer={a} />
        <TaleStreak adventurer={a} />
        <h3 className="tale-more__title">{prelude.title}</h3>
        <p>{prelude.text}</p>
        {prelude.footnote ? <p className="tale-foot">¹ {prelude.footnote}</p> : null}
        <p className="tale-gift" style={colour}><strong>{cls.ability.name}.</strong> {cls.ability.text}</p>
        <p><strong>{cls.weakness.name}.</strong> {cls.weakness.text}</p>
        <p>Act 1 needs {taleActNeed(tale)} clues; the Shadow turns at {taleShadowThreshold(tale)}. Every card moves the Shadow one step, and a missed test one more. A monster you miss follows you instead.</p>
      </TaleMore>
      <div className="tale-actions tale-actions--stick">
        <Liquid onClick={onWalk}>Walk</Liquid>
      </div>
    </TaleFrame>
  );
}
