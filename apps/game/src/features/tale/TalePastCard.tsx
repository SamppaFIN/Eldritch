/**
 * A past card, whole (Infinite 2026-12-11: *"haluan, että kartalta pääsee näkemään
 * kohtaamiskortin kokonaan, ei pelkkää infoa mitä tapahtui … clue napeilla voi sit ostaa
 * vaikka rerolleja jälkikäteen"*).
 *
 * Opened from a map marker or a Journal row: the card's picture, words and ways, the way
 * taken and how it came out, and — for a test failed on this walk — one try again for clues.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { hush, lore, say } from '../sound/narrator.js';
import { ATTRIBUTE_NAME, KEEP_CARDS, REPLAY_STEPS, omenOf, replayBlock, thenOf, waysOf, RETRY_COST, retryBlock, taleCard, type Adventurer, type Retried, type TaleState } from '@es3/core';
import { artFor } from './cardArt.js';
import { Dice } from './TaleCard.js';
import { Liquid, TaleFrame } from './parts.js';
import { kindWord, replayable, resultWord, retryable, type JournalEntry } from './journal.js';
import { localDay } from './taleStore.js';


function when(t: number, now: number): string {
  const d = new Date(t);
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  return localDay(t) === localDay(now) ? `Today ${time}` : `${d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })} ${time}`;
}

export interface TalePastCardProps {
  entry: JournalEntry;
  tale: TaleState | null;
  now: number;
  onRetry: (key: string) => Retried | null;
  onClose: () => void;
  /** Read the card's lore aloud as it opens (the narrator switch, BRDC-SOUND-001). */
  narrate?: boolean;
  /** Turn the narrator on for every card (asked after a Read aloud, Infinite 2026-12-11). */
  onNarrateAlways?: () => void;
  /** The walker, for the steps a replay costs. */
  adventurer?: Adventurer | null;
  /** Play the card again, whole, for steps (Infinite 2026-12-11); `true` when it went back on the table. */
  onReplay?: (key: string) => boolean;
}

export function TalePastCard({ entry, tale, now, onRetry, onClose, narrate = false, adventurer = null, onReplay, onNarrateAlways }: TalePastCardProps): ReactNode {
  const [again, setAgain] = useState<Retried | null>(null);
  const card = taleCard(entry.cardId);
  // Infinite 2026-12-11: "Jos aukasen kortin, niin ala lukemaan sen lore ääneen."
  const read = () => card && say(lore(card, resultWord(entry), entry.line));
  // With the voice off, a Read aloud asks once whether every card should be read from now on.
  const [ask, setAsk] = useState(false);
  // The question comes into view above the sticky buttons (play-test v0.40.0: "Just this one" sat under them).
  const askRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ask) askRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [ask]);
  const readAsked = () => {
    read();
    if (!narrate && onNarrateAlways) setAsk(true);
  };
  useEffect(() => {
    if (narrate) read();
    return hush;
  }, [entry.key]); // once per card opened
  if (!card) return null;
  const kept = entry.gained && entry.gained !== 'mind' ? KEEP_CARDS.find((k) => k.id === entry.gained)?.title : undefined;
  const can = retryable(entry, tale);
  const block = can && entry.way !== undefined ? retryBlock(tale, { cardId: entry.cardId, way: entry.way }) : null;
  const result = resultWord(entry);
  const canReplay = !!onReplay && !!adventurer && replayable(entry, tale);
  const replayNo = canReplay ? replayBlock(tale, adventurer!, { cardId: entry.cardId, way: entry.way ?? 0 }) : null;
  // A monster is met with its ways (strike, hold, flee), not the card's single line.
  const ways = card.kind === 'monster' ? waysOf(card).map((w) => ({ label: w.label, attr: w.attr })) : card.options;
  return (
    <TaleFrame
      kind={card.kind}
      id={card.id}
      titleId="tale-past-title"
      head={`${kindWord(card.id)} · ${when(entry.time, now)}`}
      side={entry.chapter ? `Chapter ${entry.chapter}` : undefined}
      art={artFor(card.id, card.kind)}
      artNote={result}
      artTone={entry.result === 'pass' || entry.result === 'beaten' ? 'good' : entry.result === 'escaped' ? 'away' : entry.result ? 'bad' : undefined}
    >
      <h2 id="tale-past-title" className="tale-title">{card.title}</h2>
      <p className="tale-text">{card.text}</p>
      {ways.length ? (
        <ol className="past-ways" aria-label="The ways">
          {ways.map((o, i) => (
            <li key={o.label} data-attr={o.attr} data-taken={i === entry.way || undefined}>
              <span>{o.label}</span>
              <small>{card.kind === 'interlude' ? (i === entry.way ? 'your answer' : '') : `${ATTRIBUTE_NAME[o.attr]}${i === entry.way ? ' · your way' : ''}`}</small>
            </li>
          ))}
        </ol>
      ) : null}
      {entry.then ? (
        <>
          <p className="tale-text tale-then">{thenOf(card, entry.then.first, entry.then.beat).text}</p>
          <ol className="past-ways" aria-label="The second beat">
            {thenOf(card, entry.then.first, entry.then.beat).ways.map(([attr, label], i) => (
              <li key={label} data-attr={attr} data-taken={i === entry.then!.way || undefined}>
                <span>{label}</span>
                <small>{i === 0 ? 'steady' : 'bold'}{i === entry.then!.way ? ' · your way' : ''}</small>
              </li>
            ))}
          </ol>
          <p className="tale-foot">1st · {entry.then.first ? 'passed' : 'missed'} · 2nd · {entry.then.second ? 'passed' : 'missed'}</p>
        </>
      ) : null}
      <p className={`tale-outcome tale-outcome--${entry.then ? (entry.then.first && entry.then.second ? 'pass' : entry.then.first || entry.then.second ? 'even' : 'fail') : entry.result === 'pass' || entry.result === 'beaten' ? 'pass' : entry.result === 'escaped' || !entry.result ? 'even' : 'fail'}`}>
        {result}{entry.retried ? (entry.retried === 'pass' ? ' · on the second try' : entry.retried === 'replay' ? ' · played again' : ' · tried again, missed') : ''}
      </p>
      {entry.line ? <p className="tale-note">{entry.line}</p> : null}
      {kept ? <p className="tale-note">Kept: {kept}</p> : null}
      {card.kind === 'interlude' ? null : <p className="tale-omen"><span>The rising dark</span>{omenOf(card.id)}</p>}
      {card.truth ? <p className="tale-truth">{card.truth}</p> : null}

      {again ? (
        <section className="past-again" aria-live="polite">
          <Dice faces={again.roll.faces} />
          <p className="tale-text">{again.message}</p>
          <ul className="tale-events">{again.events.map((e, i) => <li key={i}>{e}</li>)}</ul>
        </section>
      ) : entry.result === 'fail' && !entry.retried && !can && card.kind !== 'monster' ? (
        <p className="tale-note past-retry-note">A missed test can be tried again for {RETRY_COST} clues, but only on the walk it came.</p>
      ) : can ? (
        <p className="tale-note past-retry-note">
          {block ?? `Go back to it: the same way, fresh dice, for ${RETRY_COST} clues. A miss costs only the clues.`}
          {tale ? ` You hold ${tale.clues} clue${tale.clues === 1 ? '' : 's'}.` : ''}
        </p>
      ) : null}

      {canReplay && !again ? (
        <p className="tale-note past-retry-note">
          {replayNo ?? `Or walk back to it: play the whole card again for ${REPLAY_STEPS} steps — both beats, its reward and its harm.`}
          {` You ${adventurer!.steps < 0 ? 'owe' : 'have'} ${Math.abs(adventurer!.steps).toLocaleString('en-GB')} steps.`}
        </p>
      ) : null}

      {ask ? (
        <div ref={askRef} className="tale-note past-ask" role="group" aria-label="Read every card aloud">
          <p>Read every card aloud from now on, as it comes and as it opens?</p>
          <div className="tale-actions">
            <Liquid small onClick={() => { onNarrateAlways?.(); setAsk(false); }}>Yes, read them all</Liquid>
            <Liquid small metal="steel" onClick={() => setAsk(false)}>Just this one</Liquid>
          </div>
        </div>
      ) : null}

      <div className="tale-actions tale-actions--stick">
        {/* One gold button a screen (BRDC-HUD-021): the cheaper second chance leads. */}
        {canReplay && !again && !replayNo ? (
          <Liquid metal={can && !again && !block ? 'steel' : 'gold'} onClick={() => onReplay!(entry.key) && onClose()}>Replay · {REPLAY_STEPS} steps</Liquid>
        ) : null}
        {can && !again && !block ? (
          <Liquid onClick={() => setAgain(onRetry(entry.key))}>Try again · {RETRY_COST} clues</Liquid>
        ) : null}
        <Liquid metal="steel" small onClick={readAsked} aria-label="Read this card aloud">Read aloud</Liquid>
        <Liquid metal={(can && !again && !block) || (canReplay && !again && !replayNo) ? 'steel' : 'gold'} onClick={onClose}>Back to the walk</Liquid>
      </div>
    </TaleFrame>
  );
}
