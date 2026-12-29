/**
 * The card that arrives on the walk: read it, choose, roll, walk on (BRDC-FAST-001).
 *
 * Drawn as on the Claude Design board (Kesken kävelyn): the kind in its accent, the card's
 * own figure, the title, and each choice as a row with its odds on the right. Every card
 * waits — there is no timer — and the clue reroll is offered only when one success is
 * missing.
 */
import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { ATTRIBUTE_NAME, ROUNDS, mightText, roundsOf, chapterOf, toughnessFor, SPECIAL_TEXT, canMythos, isBoss, foeOf, riskOf, waysOf, canPress, classOf, gainedWithEffect, optionDice, perilOf, SIGN_STAGES, lessons, signOf, dealOf, dealText, fightNeed, priceBlock, shelterOf, spellDice as spellDiceOf, omenOf, taleActNeed, taleCard, wayAttr } from '@es3/core';
import type { Adventurer, Extras, TaleState } from '@es3/core';
import { Liquid, TaleFrame } from './parts.js';
import { TaleHand } from './TaleHand.js';
import { TaleChoice } from './TaleChoice.js';
import { FirstTip } from './FirstTip.js';
import './tale-choice.css';
import { Linked } from './TaleTerms.js';
import type { SigilKind } from './sigil.js';
import type { TaleApi } from './useTale.js';
import { artFor } from './cardArt.js';
import { threadNote } from './thread.js';
import { TaleInterlude } from './TaleInterlude.js';
import { TaleThen, TwoRolls, outcomeTone } from './TaleThen.js';
import { Changes, TaleMore, WaysHead, useDetails } from './TaleDetails.js';

/** What each way of a fight does, beside its dice. */
const WAY_NOTE: Readonly<Record<string, string>> = { attack: 'each 5–6 hits', defend: 'no blow, +1 die next', flee: 'away, no clue' };

/** The last monster comes out of the dark a chapter at a time. */
const SIGN_LIGHT = [0.1, 0.18, 0.28, 0.42, 0.6, 0.8] as const;

const KIND: Readonly<Record<string, string>> = { scene: 'Scene', monster: 'Monster', horror: 'Horror', find: 'Find', gate: 'Frozen window' };

export const gainedLabel = (id: string | undefined): string | null => (!id ? null : id === 'mind' ? '+1 Mind' : `Gained: ${gainedWithEffect(id)}`);

/** Pips on a bone die (Claude Design board 3), as a 3×3 grid of places. */
const PIPS: Readonly<Record<number, readonly (readonly [number, number])[]>> = {
  1: [[2, 2]], 2: [[1, 1], [3, 3]], 3: [[1, 1], [2, 2], [3, 3]], 4: [[1, 1], [3, 1], [1, 3], [3, 3]],
  5: [[1, 1], [3, 1], [2, 2], [1, 3], [3, 3]], 6: [[1, 1], [3, 1], [1, 2], [3, 2], [1, 3], [3, 3]],
};

export function Dice({ faces }: { faces: readonly number[] }) {
  const hits = faces.filter((f) => f >= 5).length;
  return (
    <p className="tale-dice" aria-label={`Dice: ${faces.join(', ')}. ${hits} success${hits === 1 ? '' : 'es'}; five and six succeed.`}>
      {faces.map((f, i) => (
        <span key={i} className={f >= 5 ? 'tale-die tale-die--hit' : 'tale-die'} style={{ animationDelay: `${i * 0.09}s`, '--spin': `${((f * 137 + i * 211) % 600) - 300}deg`, '--tilt': `${((f * 7 + i * 5) % 13) - 6}deg` } as CSSProperties} aria-hidden="true">
          <svg viewBox="0 0 40 40" focusable="false">{(PIPS[f] ?? []).map(([x, y], k) => <circle key={k} cx={4 + x * 8} cy={4 + y * 8} r="3" />)}</svg>
        </span>
      ))}
      <span className="tale-dice__sum" data-none={hits === 0 || undefined}>{hits} {hits === 1 ? 'success' : 'successes'}</span>
    </p>
  );
}

/** The Shadow turning: the evening's worst moment, said on its own line, not among the chips. */
const TURN = /^The Shadow turns a page/;
export function Milestones({ acts, turned, tale }: { acts: readonly string[]; turned: boolean; tale: TaleState }) {
  return (
    <>
      {acts.map((e) => <p key={e} className="tale-act">{e}</p>)}
      {turned ? <p className="tale-act tale-act--dark">The Shadow turns: {tale.agendas}× to your {tale.actsDone} act{tale.actsDone === 1 ? '' : 's'}. Something follows you.</p> : null}
    </>
  );
}

/** A bad line gets a coral bullet, a good one green (play-test v0.21.1, finding 8). */
const tone = (e: string): 'bad' | undefined => (/^Shadow −/.test(e) ? undefined : /−|\blost\b|wins this tale|follows|turns a page|breaks|misses you not|You miss|Shadow \+|face down|madness|wakes something/.test(e) ? 'bad' : undefined);

export function TaleCard({ tale, adventurer, api, now, onShelf }: { tale: TaleState; adventurer: Adventurer; api: TaleApi; now: number; /** A shop's card opens its back shelf. */ onShelf?: () => void }) {
  const p = tale.current;
  const card = p ? taleCard(p.cardId) : undefined;
  const [extras, setExtras] = useState<Extras>({});
  const [details, toggleDetails] = useDetails();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    setExtras({});
    heading.current?.focus();
  }, [p?.cardId, p?.phase, p?.fight?.round]);
  if (!p || !card) return null;
  if (card.kind === 'interlude') return <TaleInterlude tale={tale} card={card} api={api} />;
  // Arrival news (the Shadow's page, the Follower) was read on arrival; the result shows what the choice did.
  const after = p.events.slice(p.arrived ?? 0);
  // A finished act is the evening's best moment: its own line, in gold (re-test finding 8).
  const acts = after.filter((e) => /^Act \d+ complete/.test(e));
  // So is the Shadow turning, on its own line beside it (BRDC-HUD-022).
  const turns = after.filter((e) => TURN.test(e));
  const rest = after.filter((e) => !acts.includes(e));
  const toggle = (k: keyof Extras) => setExtras((e) => ({ ...e, [k]: !e[k] }));
  const spellDice = spellDiceOf(tale, adventurer, card);
  const extraDice = (extras.skill ? 1 : 0) + (extras.spell ? spellDice : 0) + (extras.mythos ? 2 : 0);
  const shortByOne = p.need !== undefined && p.successes === p.need - 1 && tale.clues > 0;
  // The card answers one from before: said once, when it comes.
  const thread = !p.fight && !p.back && (p.phase === 'choose' || card.kind === 'find') ? threadNote(p, api.journal, now) : null;
  const peril = p.phase === 'choose' ? perilOf(tale, adventurer, card) : null;
  const landmark = card.id.startsWith('anchor-');
  const deepPockets = classOf(tale.cls).ability.id === 'deep-pockets';
  const kind: SigilKind = landmark ? 'landmark' : card.kind;
  // A monster is fought three ways (combat.ts): its own attack, hold your ground, flee.
  const monster = card.kind === 'monster';
  const hitsLeft = monster ? (p.fight?.toughness ?? toughnessFor(foeOf(card))) - (p.fight?.wounds ?? 0) : 0;
  const ways = (monster ? waysOf(card) : card.options).map((o, i) => {
    const way = monster ? waysOf(card)[i]! : null;
    const dice = optionDice(tale, adventurer, card, i) + extraDice + (way?.id === 'attack' && p.fight?.braced ? 1 : 0);
    const deal = way ? null : dealOf(card, i, p.diff, p.storm);
    const need = deal ? deal.need : fightNeed(card, i, p.diff, p.storm);
    // An attack's word is the chance to beat it this round, not of one hit (finding 3).
    const risk = way?.id === 'attack' ? riskOf(dice, Math.max(1, hitsLeft)) : riskOf(dice, need);
    return { o, i, dice, need, risk, way: way?.id, deal, shut: deal ? priceBlock(deal, tale, adventurer) : null };
  });
  const special = monster ? foeOf(card).special : undefined;
  // Never a card with every way shut: then all of them stay open, long shots or not.
  const stuck = monster || ways.every((w) => w.risk === 'needs help' || w.shut);
  // No way is gold (BRDC-STORY-011): each has its own price and prize on its row, and the choice is yours.
  // A sign of the last monster: its own picture, as much of it as the chapter lets out (BRDC-STORY-009).
  const sign = signOf(card.id);
  const foe = monster ? foeOf(card) : null;
  const left = hitsLeft;
  const head = (
    <>
      <span className="tale-chip-kind">{sign ? `Sign ${sign.chapter} of 6 · ${SIGN_STAGES[sign.chapter - 1]}` : isBoss(card.id) ? 'Last monster' : `${landmark ? 'Landmark · ' : ''}${KIND[card.kind]}`}</span>
      {p.fight ? <span className="tale-chip-round">Round {p.fight.round} of {roundsOf(foe!, ROUNDS)}</span> : null}
    </>
  );

  return (
    <TaleFrame kind={kind} id={card.id} titleId="tale-card-title" head={head} side={`card ${tale.encounters}`} art={sign ? artFor(sign.boss, 'monster') : artFor(card.id, card.kind)} artLight={sign ? SIGN_LIGHT[sign.chapter - 1] : undefined}
      artTone={foe && p.phase === 'result' ? (p.pass ? 'good' : p.message?.startsWith('You get away') ? 'away' : 'bad') : undefined}
      artNote={foe ? (p.phase === 'result' ? (p.pass ? 'Beaten' : p.message?.startsWith('You get away') ? 'Left behind' : 'Still standing') : `Might ${mightText(foe, p.fight)} · ${left} hit${left === 1 ? '' : 's'} left`) : undefined}>
      <h2 id="tale-card-title" ref={heading} tabIndex={-1} className="tale-title">{card.title}</h2>
      {details && tale.encounters === 1 && p.phase === 'choose' ? (
        // The prelude, folded into the first card's top line, in case it went unread (findings 7, 10).
        <p className="tale-note tale-first">{[`Chapter ${chapterOf(adventurer).n} of ${chapterOf(adventurer).of} · ${chapterOf(adventurer).chapter.title}`, tale.firstToday ? '+1 die: first walk today' : '', ...(tale.news ?? [])].filter(Boolean).join(' · ')}</p>
      ) : null}
      {/* Read once, when the card comes; after the roll it waits in What happened (BRDC-UI2030-006). */}
      {p.phase === 'choose' && !p.fight ? <p className="tale-text">{card.text}</p> : null}
      {p.back && !p.fight && (p.phase === 'choose' || card.kind === 'find') ? <p className="tale-note tale-back">{p.back}</p> : null}
      {thread ? <p className="tale-thread">{thread.line}{thread.past ? <small>{thread.past}{thread.did ? <span className="tale-thread__did"> {thread.did}</span> : null}</small> : null}</p> : null}
      {p.phase === 'choose' && !p.fight ? <Changes events={p.events} /> : null}
      {p.phase === 'choose' && sign ? <p className="tale-note">Win any way, and you learn how it is fought in chapter 7. Learned so far: {lessons(adventurer, tale.cycle ?? 1).length}.</p> : null}
      {p.phase === 'choose' && peril ? <p className="tale-peril">{peril === 'now' ? 'A miss here can end this story.' : 'Your mind will not bear another break: at 0 Mind this story ends.'}</p> : null}
      {details && p.phase === 'choose' && !p.fight && p.events.length ? <ul className="tale-events">{p.events.map((e, i) => <li key={i} data-tone={tone(e)}><Linked text={e} /></li>)}</ul> : null}

      {p.phase === 'choose' ? (
        <>
          {monster ? <FirstTip id="fight" short="fights go in rounds.">Attack hits on each 5–6 until it falls; hold your ground to take no blow and gain a die; or flee. A miss lets it strike.</FirstTip> : null}
          {special ? <p className="tale-foe"><strong>Special.</strong> {SPECIAL_TEXT[special]}{special === 'deep' ? ` You hold ${adventurer.mythos ?? 0} Mythos card${adventurer.mythos === 1 ? '' : 's'}${adventurer.mythos ? '.' : ' — the steps can buy one.'}` : ''}</p> : null}
          {p.fight && p.faces ? <Dice faces={p.faces} /> : null}
          {p.fight ? <Changes events={after} /> : null}
          {details && p.fight && after.length ? <ul className="tale-events">{after.map((e, i) => <li key={i} data-tone={tone(e)}><Linked text={e} /></li>)}</ul> : null}
          {details && (tale.encounters === 1 || tale.streak >= 2) ? (
            <p className="tale-note">
              {[tale.encounters === 1 ? 'A 5 or 6 on a die is a success.' : '', tale.streak >= 2 ? 'Second wind: +1 die after two misses.' : ''].filter(Boolean).join(' ')}
            </p>
          ) : null}
          <div className="tale-options" role="group" aria-label="Choose a way">
            <WaysHead details={details} onDetails={toggleDetails}>Choose a way</WaysHead>
            {ways.map(({ o, i, dice, need, risk, way, deal, shut }) => {
              const sub = way === 'attack' ? `≈${Math.round(dice / 3)} hit${Math.round(dice / 3) === 1 ? '' : 's'} of ${hitsLeft}` : way ? WAY_NOTE[way] : deal ? dealText(deal, card.kind) : '';
              const shelter = p.storm && i === shelterOf(card) ? 'shelter · ' : '';
              return (
                <button key={o.label} type="button" className="tale-option" data-risk={risk} data-attr={o.attr} data-deal={deal?.kind} disabled={!!shut || (risk === 'needs help' && !stuck)} onClick={() => api.choose(i, extras)}>
                  <span className="tale-option__main">
                    <span className="tale-option__label">{o.label}</span>
                    <span className="tale-option__odds">{shelter}{sub}{shut ? ` · ${shut}` : ''}</span>
                    {details ? <span className="tale-option__odds"><span className="tale-option__attr">{ATTRIBUTE_NAME[wayAttr(card, adventurer, i)]}</span> · {dice} {dice === 1 ? 'die' : 'dice'}{way ? '' : ` · need ${need}`}</span> : null}
                  </span>
                  <strong className="tale-option__risk">{risk}</strong>
                </button>
              );
            })}
          </div>
          <TaleHand tale={tale} adventurer={adventurer} card={card} extras={extras} spellDice={spellDice} canMythos={canMythos(tale, adventurer)} details={details} onToggle={toggle} />
        </>
      ) : null}

      {p.phase === 'then' ? <TaleThen tale={tale} adventurer={adventurer} card={card} acts={acts} turned={turns.length > 0} rest={rest} tone={tone} onFollow={api.follow} details={details} onDetails={toggleDetails} /> : null}

      {p.phase === 'rolled' && p.faces ? (
        <>
          <Dice faces={p.faces} />
          <p className="tale-text">{shortByOne ? 'One success short. Spend a clue to roll one die again?' : `Not enough. ${classOf(tale.cls).ability.name}: roll the failed dice again?`}</p>
          <div className="tale-actions">
            {p.canAbility ? <Liquid onClick={api.ability}>{classOf(tale.cls).ability.name}</Liquid> : null}
            {/* Steel, with its price in the act: a clue spent is a clue the act does not get (play-test v0.25.0). */}
            {shortByOne ? <Liquid metal="steel" onClick={api.reroll}>Reroll · −1 clue (Act {tale.actsDone + 1}: {tale.clues} → {tale.clues - 1}/{taleActNeed(tale)})</Liquid> : null}
            <Liquid metal="steel" onClick={api.accept}>Keep it</Liquid>
          </div>
        </>
      ) : null}

      {p.phase === 'result' ? (
        <>
          {p.first && p.thenIndex !== undefined && p.faces ? <TwoRolls first={p.first} faces={p.faces} second={(p.successes ?? 0) >= (p.need ?? 1)} /> : p.faces ? <Dice faces={p.faces} /> : null}
          {/* An act or a turn of the Shadow comes first, right under the dice: it was under Walk on 23 times of 23 (BRDC-HUD-022). */}
          <Milestones acts={acts} turned={turns.length > 0} tale={tale} />
          <p className={`tale-outcome tale-outcome--${outcomeTone(p)}`}>{p.message}</p>
          {tale.offer ? <TaleChoice offer={tale.offer} onTake={api.take} /> : gainedLabel(p.gained) ? <p className="tale-note">{gainedLabel(p.gained)}</p> : null}
          <Changes events={rest.filter((e) => !TURN.test(e))} />
          {/* The rising dark (BRDC-STORY-004): every card says a little more of what is coming. */}
          <p className="tale-omen"><span>{sign ? 'What it teaches' : 'The rising dark'}</span>{omenOf(card.id)}</p>
          <TaleMore label="What happened" open={details}>
            <p>{card.text}</p>
            {rest.length ? <ul className="tale-events">{rest.map((e, i) => <li key={i} data-tone={tone(e)}><Linked text={e} /></li>)}</ul> : null}
            {card.footnote ? <p className="tale-foot">¹ {card.footnote}</p> : null}
            {card.truth ? <p className="tale-truth"><strong>True thing.</strong> {card.truth}</p> : null}
          </TaleMore>
          <div className="tale-actions tale-actions--stick">
            {canPress(tale) ? <Liquid metal="steel" onClick={api.press} aria-label={`Deeper: need 2, +1 clue${deepPockets ? '' : ', a miss costs 1 Mind'}`}>Deeper? need 2</Liquid> : null}
            {card.id === 'place-shop' && onShelf ? <Liquid metal="steel" onClick={onShelf}>See the shelf</Liquid> : null}
            <Liquid onClick={api.walkOn}>Walk on</Liquid>
          </div>
        </>
      ) : null}
    </TaleFrame>
  );
}
