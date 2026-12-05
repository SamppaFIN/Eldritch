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
import { ATTRIBUTE_NAME, SPECIAL_TEXT, canMythos, foeLine, foeOf, riskOf, wayNeed, waysOf, canPress, classOf, clueReward, gainedWithEffect, mythosCost, optionDice, optionNeed, spellDice as spellDiceOf, taleCard } from '@es3/core';
import type { Adventurer, Extras, TaleState } from '@es3/core';
import { Liquid, TaleFrame } from './parts.js';
import type { SigilKind } from './sigil.js';
import type { TaleApi } from './useTale.js';

/** What each way of a fight does, beside its dice. */
const WAY_NOTE: Readonly<Record<string, string>> = { attack: 'each 5–6 hits', defend: 'no blow, +1 die next', flee: 'away, no clue' };

const KIND: Readonly<Record<string, string>> = { scene: 'Scene', monster: 'Monster', horror: 'Horror', find: 'Find', gate: 'Frozen window' };

export const gainedLabel = (id: string | undefined): string | null => (!id ? null : id === 'mind' ? '+1 Mind' : `Gained: ${gainedWithEffect(id)}`);

/** What an option needs and pays, in the row's own words (play-test 2026-12-05, finding 4). */
const odds = (dice: number, need: number, clues: number): string =>
  `${dice} ${dice === 1 ? 'die' : 'dice'} · need ${need} · ${clues ? `+${clues} clue${clues === 1 ? '' : 's'}` : 'no clue'}`;

function Dice({ faces }: { faces: readonly number[] }) {
  const hits = faces.filter((f) => f >= 5).length;
  return (
    <p className="tale-dice" aria-label={`Dice: ${faces.join(', ')}. ${hits} success${hits === 1 ? '' : 'es'}; five and six succeed.`}>
      {faces.map((f, i) => (
        <span key={i} className={f >= 5 ? 'tale-die tale-die--hit' : 'tale-die'} style={{ animationDelay: `${i * 0.09}s`, '--spin': `${((f * 137 + i * 211) % 600) - 300}deg` } as CSSProperties} aria-hidden="true">{f}</span>
      ))}
    </p>
  );
}

export function TaleCard({ tale, adventurer, api }: { tale: TaleState; adventurer: Adventurer; api: TaleApi }) {
  const p = tale.current;
  const card = p ? taleCard(p.cardId) : undefined;
  const [extras, setExtras] = useState<Extras>({});
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    setExtras({});
    heading.current?.focus();
  }, [p?.cardId, p?.phase, p?.fight?.round]);
  if (!p || !card) return null;
  // Arrival news (the Shadow's page, the Follower) was read on arrival; the result shows what the choice did.
  const after = p.events.slice(p.arrived ?? 0);
  // A finished act is the evening's best moment: its own line, in gold (re-test finding 8).
  const acts = after.filter((e) => /^Act \d+ complete/.test(e));
  const rest = after.filter((e) => !acts.includes(e));
  const cost = mythosCost(tale.fast);
  const toggle = (k: keyof Extras) => setExtras((e) => ({ ...e, [k]: !e[k] }));
  const spellDice = spellDiceOf(tale, adventurer, card);
  const freeMythos = (adventurer.mythos ?? 0) > 0;
  const extraDice = (extras.skill ? 1 : 0) + (extras.spell ? spellDice : 0) + (extras.mythos ? 2 : 0);
  const shortByOne = p.need !== undefined && p.successes === p.need - 1 && tale.clues > 0;
  const landmark = card.id.startsWith('anchor-');
  const deepPockets = classOf(tale.cls).ability.id === 'deep-pockets';
  const kind: SigilKind = landmark ? 'landmark' : card.kind;
  // A monster is fought three ways (combat.ts): its own attack, hold your ground, flee.
  const monster = card.kind === 'monster';
  const ways = (monster ? waysOf(card) : card.options).map((o, i) => {
    const way = monster ? waysOf(card)[i]! : null;
    const dice = optionDice(tale, adventurer, card, i) + extraDice + (way?.id === 'attack' && p.fight?.braced ? 1 : 0);
    const need = way ? wayNeed(way.id, p.diff) : optionNeed(p.diff, i);
    return { o, i, dice, need, risk: riskOf(dice, need), way: way?.id };
  });
  const special = monster ? foeOf(card).special : undefined;
  // Never a card with every way shut: then all of them stay open, long shots or not.
  const stuck = ways.every((w) => w.risk === 'needs help');

  return (
    <TaleFrame kind={kind} id={card.id} titleId="tale-card-title" head={`${landmark ? 'Landmark · ' : ''}${KIND[card.kind]}`} side={`card ${tale.encounters}`}>
      <h2 id="tale-card-title" ref={heading} tabIndex={-1} className="tale-title">{card.title}</h2>
      <p className="tale-text">{card.text}</p>
      {p.phase === 'choose' && !p.fight && p.events.length ? <ul className="tale-events">{p.events.map((e, i) => <li key={i}>{e}</li>)}</ul> : null}

      {p.phase === 'choose' ? (
        <>
          {monster ? <p className="tale-foe"><strong>{foeLine(card, p.fight)}</strong>{special ? ` · ${SPECIAL_TEXT[special]}` : ''}</p> : null}
          {p.fight && p.faces ? <Dice faces={p.faces} /> : null}
          {p.fight && after.length ? <ul className="tale-events">{after.map((e, i) => <li key={i}>{e}</li>)}</ul> : null}
          {tale.encounters === 1 || tale.streak >= 2 ? (
            <p className="tale-note">
              {[tale.encounters === 1 ? 'A 5 or 6 on a die is a success.' : '', tale.streak >= 2 ? 'Second wind: +1 die after two misses.' : ''].filter(Boolean).join(' ')}
            </p>
          ) : null}
          <div className="tale-extras" role="group" aria-label="Add to the roll">
            {adventurer.skills.length ? (
              <button type="button" aria-pressed={!!extras.skill} onClick={() => toggle('skill')}>Skill +1 ({adventurer.skills.length})</button>
            ) : null}
            {adventurer.spells.length && !tale.spellUsed ? (
              <button type="button" aria-pressed={!!extras.spell} onClick={() => toggle('spell')}>Spell +{spellDice}{classOf(tale.cls).ability.id === 'second-sitting' ? '' : ', a price'}</button>
            ) : null}
            {canMythos(tale, adventurer) ? (
              <button type="button" aria-pressed={!!extras.mythos} onClick={() => toggle('mythos')}>Mythos +2 · {freeMythos ? 'free' : `${cost} steps`} · Shadow +1</button>
            ) : null}
          </div>
          <div className="tale-options">
            {ways.map(({ o, i, dice, need, risk, way }) => {
              return (
                <button key={o.label} type="button" className="tale-option" data-risk={risk} disabled={risk === 'needs help' && !stuck} onClick={() => api.choose(i, extras)}>
                  <span className="tale-option__label">{o.label}</span>
                  <span className="tale-option__attr">{ATTRIBUTE_NAME[o.attr]}{way ? '' : i > 0 ? ' · pays more' : ''}</span>
                  <span className="tale-option__odds">{way ? `${dice} ${dice === 1 ? 'die' : 'dice'} · ${WAY_NOTE[way]}` : odds(dice, need, clueReward(card, need))} · <strong>{risk}</strong></span>
                </button>
              );
            })}
          </div>
        </>
      ) : null}

      {p.phase === 'rolled' && p.faces ? (
        <>
          <Dice faces={p.faces} />
          <p className="tale-text">{shortByOne ? 'One success short. Spend a clue to roll one die again?' : 'Not enough. Cross-reference it?'}</p>
          <div className="tale-actions">
            {p.canAbility ? <Liquid onClick={api.ability}>Cross-Reference</Liquid> : null}
            {shortByOne ? <Liquid onClick={api.reroll}>Reroll · {tale.clues} clue{tale.clues === 1 ? '' : 's'}</Liquid> : null}
            <Liquid metal="steel" onClick={api.accept}>Keep it</Liquid>
          </div>
        </>
      ) : null}

      {p.phase === 'result' ? (
        <>
          {p.faces ? <Dice faces={p.faces} /> : null}
          <p className={p.pass ? 'tale-outcome tale-outcome--pass' : 'tale-outcome tale-outcome--fail'}>{p.message}</p>
          {gainedLabel(p.gained) ? <p className="tale-note">{gainedLabel(p.gained)}</p> : null}
          {acts.map((e) => <p key={e} className="tale-act">{e}</p>)}
          {rest.length ? <ul className="tale-events">{rest.map((e, i) => <li key={i}>{e}</li>)}</ul> : null}
          {card.footnote ? <p className="tale-foot">¹ {card.footnote}</p> : null}
          {card.truth ? (
            <details className="tale-truth">
              <summary><strong>True thing</strong></summary>
              {card.truth}
            </details>
          ) : null}
          <div className="tale-actions tale-actions--stick">
            {canPress(tale) ? <Liquid metal="steel" onClick={api.press} aria-label={`Deeper: need 2, +1 clue${deepPockets ? '' : ', a miss costs 1 Mind'}`}>Deeper? need 2</Liquid> : null}
            <Liquid onClick={api.walkOn}>Walk on</Liquid>
          </div>
        </>
      ) : null}
    </TaleFrame>
  );
}
