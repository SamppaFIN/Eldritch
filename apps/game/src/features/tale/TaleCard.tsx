/**
 * The card that arrives on the walk: read it, choose, roll, walk on (BRDC-FAST-001).
 *
 * One thumb, one tap. Every card waits — there is no timer — and the dice roll themselves;
 * the clue reroll is offered only when a single success is missing.
 */
import { useEffect, useRef, useState } from 'react';
import { RitualButton } from '@es3/ui';
import { ATTRIBUTE_NAME, KEEP_CARDS, canPress, classOf, mythosCost, optionDice, optionNeed, spellSuits, taleCard } from '@es3/core';
import type { Adventurer, Extras, TaleState } from '@es3/core';
import type { TaleApi } from './useTale.js';

const KIND: Readonly<Record<string, string>> = { scene: 'Scene', monster: 'Monster', horror: 'Horror', find: 'Find', gate: 'Frozen window' };

export const gainedLabel = (id: string | undefined): string | null =>
  !id ? null : id === 'mind' ? '+1 Mind' : `Gained: ${KEEP_CARDS.find((k) => k.id === id)?.title ?? id}`;

function Dice({ faces }: { faces: readonly number[] }) {
  const hits = faces.filter((f) => f >= 5).length;
  return (
    <p className="tale-dice" aria-label={`Dice: ${faces.join(', ')}. ${hits} success${hits === 1 ? '' : 'es'}; five and six succeed.`}>
      {faces.map((f, i) => (
        <span key={i} className={f >= 5 ? 'tale-die tale-die--hit' : 'tale-die'} aria-hidden="true">{f}</span>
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
  }, [p?.cardId, p?.phase]);
  if (!p || !card) return null;
  const cost = mythosCost(tale.fast);
  const toggle = (k: keyof Extras) => setExtras((e) => ({ ...e, [k]: !e[k] }));
  const spellDice = 2 + (spellSuits(adventurer, card) ? 1 : 0);
  const extraDice = (extras.skill ? 1 : 0) + (extras.spell ? spellDice : 0) + (extras.mythos ? 2 : 0);
  const shortByOne = p.need !== undefined && p.successes === p.need - 1 && tale.clues > 0;
  const landmark = card.id.startsWith('anchor-');

  return (
    <section className="es-glass tale-sheet" aria-labelledby="tale-card-title" data-kind={card.kind} data-landmark={landmark || undefined}>
      <p className="tale-kind">{landmark ? 'Landmark · ' : ''}{KIND[card.kind]} · card {tale.encounters}</p>
      <h2 id="tale-card-title" ref={heading} tabIndex={-1} className="tale-title">{card.title}</h2>
      <p className="tale-text">{card.text}</p>
      {p.phase === 'choose' && p.events.length ? <ul className="tale-events">{p.events.map((e, i) => <li key={i}>{e}</li>)}</ul> : null}

      {p.phase === 'choose' ? (
        <>
          <div className="tale-options">
            {card.options.map((o, i) => (
              <button key={o.label} type="button" className="tale-option" onClick={() => api.choose(i, extras)}>
                <span className="tale-option__label">{o.label}</span>
                <span className="tale-option__odds">
                  {ATTRIBUTE_NAME[o.attr]} · {optionDice(tale, adventurer, card, i) + extraDice} dice · need {optionNeed(p.diff, i)}
                </span>
              </button>
            ))}
          </div>
          <div className="tale-extras" role="group" aria-label="Add to the roll">
            {adventurer.skills.length ? (
              <button type="button" aria-pressed={!!extras.skill} onClick={() => toggle('skill')}>Skill +1 ({adventurer.skills.length})</button>
            ) : null}
            {adventurer.spells.length && !tale.spellUsed ? (
              <button type="button" aria-pressed={!!extras.spell} onClick={() => toggle('spell')}>Spell +{spellDice}{classOf(tale.cls).ability.id === 'second-sitting' ? '' : ', a price'}</button>
            ) : null}
            {adventurer.steps >= cost ? (
              <button type="button" aria-pressed={!!extras.mythos} onClick={() => toggle('mythos')}>Mythos +2 · {cost} steps · Shadow +1</button>
            ) : null}
          </div>
        </>
      ) : null}

      {p.phase === 'rolled' && p.faces ? (
        <>
          <Dice faces={p.faces} />
          <p className="tale-text">{shortByOne ? 'One success short. Spend a clue to roll one die again?' : 'Not enough. Cross-reference it?'}</p>
          <div className="tale-actions">
            {p.canAbility ? <RitualButton onClick={api.ability}>Cross-Reference</RitualButton> : null}
            {shortByOne ? <RitualButton onClick={api.reroll}>Reroll ({tale.clues} clue{tale.clues === 1 ? '' : 's'})</RitualButton> : null}
            <RitualButton variant="ghost" onClick={api.accept}>Keep it</RitualButton>
          </div>
        </>
      ) : null}

      {p.phase === 'result' ? (
        <>
          {p.faces ? <Dice faces={p.faces} /> : null}
          <p className={p.pass ? 'tale-outcome tale-outcome--pass' : 'tale-outcome tale-outcome--fail'}>{p.message}</p>
          {gainedLabel(p.gained) ? <p className="tale-note">{gainedLabel(p.gained)}</p> : null}
          {p.events.length ? <ul className="tale-events">{p.events.map((e, i) => <li key={i}>{e}</li>)}</ul> : null}
          {card.footnote ? <p className="tale-foot">¹ {card.footnote}</p> : null}
          {card.truth ? <p className="tale-truth"><strong>True thing.</strong> {card.truth}</p> : null}
          <div className="tale-actions">
            {canPress(tale) ? <RitualButton variant="ghost" onClick={api.press}>Deeper?</RitualButton> : null}
            <RitualButton onClick={api.walkOn}>Walk on</RitualButton>
          </div>
        </>
      ) : null}
    </section>
  );
}
