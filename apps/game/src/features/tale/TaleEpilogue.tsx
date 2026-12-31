/**
 * The end of a walk, and the way on (BRDC-FAST-008). In the evening it is the night's ledger, and
 * says when the next chapter opens. When that chapter is open already — a new day, or test mode —
 * the page leads straight to it, and the numbers wait on the page between the days.
 */
import { HORROR_FLIP, INSANITY_END, canLevel, dayWord, nextOpen } from '@es3/core';
import type { Adventurer, Ending, LevelChoice, TaleState } from '@es3/core';
import type { DayRow } from './days.js';
import { Liquid, TaleFrame } from './parts.js';
import { gainedLabel } from './TaleCard.js';
import { TaleLevel } from './TaleLevel.js';
import { NightLedger } from './TaleSince.js';

export interface TaleEpilogueProps {
  adventurer: Adventurer;
  ending: Ending;
  kept: TaleState | null;
  row: DayRow | undefined;
  today: string;
  /** Tomorrow's headline. */
  paper: string | null | undefined;
  /** The night ended a walk nobody ended. */
  overnight: boolean;
  test: boolean;
  demo: boolean;
  onRaise: (c: LevelChoice) => void;
  onClose: () => void;
  /** Close, and open the next chapter at once. */
  onNext: () => void;
}

export function TaleEpilogue({ adventurer: a, ending, kept, row, today, paper, overnight, test, demo, onRaise, onClose, onNext }: TaleEpilogueProps) {
  const day = a.lastNight?.day;
  const open = !demo && !kept && !ending.storyOver && nextOpen(a, today, test);
  // What else the night brought. A level already chosen is not waiting any more.
  const news = ending.events.filter((e) => !e.startsWith('Tonight:') && (canLevel(a) || !e.startsWith('A level is ready')));
  return (
    <TaleFrame kind="epilogue" id={ending.epilogue.id} titleId="tale-end-title" head={day && day !== today ? dayWord(day, today) : 'Epilogue'} side={a.name}>
      <p className={`tale-outcome tale-outcome--${ending.epilogue.won ? 'pass' : ending.verdict.startsWith('A short tale') ? 'even' : 'fail'}`}>{ending.verdict}</p>
      <h2 id="tale-end-title" className="tale-title">{ending.epilogue.title}</h2>
      <p className="tale-text">{ending.epilogue.text}</p>
      {overnight ? <p className="tale-note">You never ended this walk, so the night did. A new day has come.</p> : null}
      {gainedLabel(ending.gained) ? <p className="tale-note">{gainedLabel(ending.gained)}</p> : null}
      {open && row?.cards ? null : <NightLedger adventurer={a} kept={kept} row={row} today={today} test={test} />}
      {news.length ? <ul className="tale-events">{news.map((e, i) => <li key={i}>{e}</li>)}</ul> : null}
      <TaleLevel adventurer={a} onRaise={onRaise} />
      <p className="tale-foot">Tales told {a.tales} · XP {a.xp} · Horror {a.horror}/{HORROR_FLIP} · Insanity {a.insanity}/{INSANITY_END}</p>
      {paper && !ending.storyOver && !open ? <p className="tale-truth"><strong>Tomorrow’s paper.</strong> {paper}</p> : null}
      <div className="tale-actions tale-actions--stick">
        {open ? <Liquid onClick={onNext}>Next day</Liquid> : null}
        <Liquid metal={open ? 'steel' : 'gold'} onClick={onClose}>{ending.storyOver ? 'To the Chronicles' : open ? 'Later' : 'Close'}</Liquid>
      </div>
    </TaleFrame>
  );
}
