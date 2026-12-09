/**
 * The welcome (Infinite 2026-12-05: *"haluan myös tervetuloruudun, joka kertoo kuka on
 * heräämässä ja mitä pitää tehdä"*): once per adventurer, right after the calling is chosen
 * and before the first prelude — who is waking up, and the five things to do on a walk.
 */
import { useState } from 'react';
import type { CSSProperties } from 'react';
import { HORROR_FLIP, INSANITY_END, PACE_M, PACE_M_CALM, classOf, maxMind, taleActNeed, taleShadowThreshold } from '@es3/core';
import type { Adventurer, TaleState } from '@es3/core';
import { Liquid, TaleFrame } from './parts.js';
import { CALLING } from './TaleOpening.js';

export function TaleWelcome({ adventurer: a, tale, calm, onReady }: { adventurer: Adventurer; tale: TaleState; calm: boolean; onReady: (name: string) => void }) {
  const cls = classOf(a.cls);
  // Empty by default: the walker's own name, or the investigator's if left blank (finding 10).
  const [name, setName] = useState('');
  const colour = { '--calling': CALLING[a.cls].colour } as CSSProperties;
  return (
    <TaleFrame kind="prelude" id={`welcome:${a.cls}:${a.born ?? ''}`} titleId="tale-welcome-title" head="Awakening" side={<span className="tale-who" style={colour}>{cls.name}</span>}>
      <h2 id="tale-welcome-title" className="tale-title">{cls.name} awakens</h2>
      <p className="tale-text">{cls.lore}</p>
      <label className="tale-name">
        <span>Your name in the Chronicles (optional)</span>
        <input id="tale-name" type="text" value={name} placeholder={a.name} maxLength={40} autoComplete="off" onChange={(e) => setName(e.target.value)} />
      </label>
      <p className="tale-note tale-gift" style={colour}><strong>Your gift · {cls.ability.name}.</strong> {cls.ability.text}</p>
      <p className="tale-note"><strong>Your weakness · {cls.weakness.name}.</strong> {cls.weakness.text}</p>
      <h3 className="tale-hand__head">What to do</h3>
      <ol className="tale-steps">
        <li><strong>Walk.</strong> A card arrives about every {calm ? PACE_M_CALM : PACE_M} m; the phone buzzes.</li>
        <li><strong>Choose a way through it.</strong> Roll the dice it shows: every 5 or 6 is a success. Your hand — skills, a spell, a Mythos card — adds dice.</li>
        <li><strong>Gather clues.</strong> {taleActNeed(tale)} clues finish the first act. Finish acts before the Shadow turns at {taleShadowThreshold(tale)}.</li>
        <li><strong>Mind your Mind.</strong> You have {maxMind(a)}. At zero it breaks into a Horror card; {HORROR_FLIP} Horror cards turn into madness, and at Insanity {INSANITY_END} your story is told.</li>
        <li><strong>Grow.</strong> After an act, a beaten monster or a find, choose one of three cards to keep. Every passed test and every walk pays experience; between walks you choose what a level raises. Walk on many days in a row: the seventh brings a relic.</li>
        <li><strong>Stop when you like.</strong> End the walk, and the last card says who held tonight.</li>
      </ol>
      <div className="tale-actions tale-actions--stick">
        <Liquid onClick={() => onReady(name.trim() || a.name)}>I am awake</Liquid>
      </div>
    </TaleFrame>
  );
}
