/**
 * The welcome (Infinite 2026-12-05: *"haluan myös tervetuloruudun, joka kertoo kuka on
 * heräämässä ja mitä pitää tehdä"*; 2026-12-24: *"kunnon onboardingi, joka tervetuloa
 * seikkailijan ja kertoo progressista"*). Once per adventurer, before the first prelude, in
 * three short pages: who you are, how a walk goes, how far there is to go (BRDC-ONBOARD-010).
 * A walker who has told a story before reads only the first.
 */
import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { HORROR_FLIP, INSANITY_END, PACE_M, PACE_M_CALM, chapterOf, classOf, maxMind, taleActNeed, taleShadowThreshold, xpForNext } from '@es3/core';
import type { Adventurer, TaleState } from '@es3/core';
import { Liquid, TaleFrame } from './parts.js';
import { CALLING } from './TaleOpening.js';
import { TaleMore } from './TaleDetails.js';
import { ChapterDots } from './TaleSince.js';

/** "Welcome, Librarian", not "Welcome, The Librarian". */
export const callName = (name: string): string => name.replace(/^The /, '');

/** One track of the road ahead: where it stands, and what moves it. */
function Track({ head, now, share, children }: { head: string; now: string; share: number | ReactNode; children: ReactNode }) {
  return (
    <li className="road__track">
      <p className="road__head"><strong>{head}</strong><span>{now}</span></p>
      {typeof share === 'number' ? <div className="pack-xp" aria-hidden="true" style={{ '--share': `${Math.round(share * 100)}%` } as CSSProperties} /> : share}
      <p className="road__what">{children}</p>
    </li>
  );
}

export function TaleWelcome({ adventurer: a, tale, calm, seasoned, onReady }: { adventurer: Adventurer; tale: TaleState; calm: boolean; seasoned: boolean; onReady: (name: string) => void }) {
  const cls = classOf(a.cls);
  // Empty by default: the walker's own name, or the investigator's if left blank (finding 10).
  const [name, setName] = useState('');
  const [page, setPage] = useState(0);
  const pages = seasoned ? 1 : 3;
  const last = page === pages - 1;
  const heading = useRef<HTMLHeadingElement>(null);
  const turned = useRef(false);
  useEffect(() => {
    // A turned page starts at its top, and a screen reader hears its title.
    if (!turned.current) return;
    heading.current?.closest('.tale-sheet')?.scrollTo?.(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [page]);
  const turn = (to: number) => {
    turned.current = true;
    setPage(to);
  };
  const ready = () => onReady(name.trim() || a.name);
  const colour = { '--calling': CALLING[a.cls].colour } as CSSProperties;
  const chapter = chapterOf(a);
  const need = xpForNext(a);
  const title = [`Welcome, ${callName(cls.name)}`, 'How a walk goes', 'How far there is to go'][page];

  return (
    <TaleFrame kind="prelude" id={`welcome:${a.cls}:${a.born ?? ''}`} titleId="tale-welcome-title" head="Welcome" side={pages > 1 ? `${page + 1} of ${pages}` : undefined}>
      <h2 id="tale-welcome-title" ref={heading} tabIndex={-1} className="tale-title">{title}</h2>

      {page === 0 ? (
        <>
          <p className="tale-text">{cls.lore}</p>
          <p className="tale-note tale-gift" style={colour}><strong>Your gift · {cls.ability.name}.</strong> {cls.ability.text}</p>
          <TaleMore label={`Your weakness · ${cls.weakness.name}`}><p>{cls.weakness.text}</p></TaleMore>
          <label className="tale-name">
            <span>Your name (optional)</span>
            <input id="tale-name" type="text" value={name} placeholder={a.name} maxLength={40} autoComplete="off" onChange={(e) => setName(e.target.value)} />
          </label>
        </>
      ) : null}

      {page === 1 ? (
        <>
          <ol className="tale-steps">
            <li><strong>Walk.</strong> A card comes about every {calm ? PACE_M_CALM : PACE_M} m, and the phone buzzes.</li>
            <li><strong>Choose a way.</strong> The game rolls the dice: each 5 or 6 is a success.</li>
            <li><strong>Stop when you like.</strong> The last card says who held tonight.</li>
            <li><strong>It is a hard story.</strong> If your mind breaks too often, it ends, and someone else walks on.</li>
          </ol>
          <TaleMore label="Mind, cards and dice">
            <p><strong>Mind.</strong> You have {maxMind(a)}. At zero it breaks into a Horror card. {HORROR_FLIP} Horror cards turn into madness. At Insanity {INSANITY_END} your story is told.</p>
            <p><strong>Your hand.</strong> Skills, a spell or a Mythos card add dice to a roll.</p>
            <p><strong>Rewards.</strong> After an act, a beaten monster or a find, you keep one card of three.</p>
          </TaleMore>
        </>
      ) : null}

      {page === 2 ? (
        <>
          <ul className="road">
            <Track head="The story" now={`Chapter ${chapter.n} of ${chapter.of}`} share={<ChapterDots n={chapter.n} of={chapter.of} />}>One chapter for each day you walk. On the seventh, it wakes.</Track>
            <Track head="Tonight" now={`Act 1 · ${tale.clues}/${taleActNeed(tale)} clues`} share={tale.clues / taleActNeed(tale)}>Clues finish acts. Finish them before the Shadow reaches {taleShadowThreshold(tale)}.</Track>
            <Track head="You" now={`Level ${a.levels} · ${a.xp}/${need} XP`} share={a.xp / need}>Every walk pays, won or lost. You choose what a level raises.</Track>
          </ul>
          <p className="tale-foot">The tiles at the top show where you stand. Tap one to ask what it means.</p>
        </>
      ) : null}

      <div className="tale-actions tale-actions--stick welcome-turn">
        {page > 0 ? <Liquid metal="steel" onClick={() => turn(page - 1)}>Back</Liquid> : null}
        {page === 0 && !last ? <Liquid metal="steel" onClick={ready}>Skip</Liquid> : null}
        <Liquid onClick={last ? ready : () => turn(page + 1)}>{last ? 'I am awake' : 'Next'}</Liquid>
      </div>
    </TaleFrame>
  );
}
