/**
 * Four tiles along the top — Mind, Shadow, the Act, Steps — as on the Claude Design board
 * (Kesken kävelyn); the buttons live in the walk bar below (BRDC-FAST-001).
 *
 * The tiles measure themselves into `--tale-hud-h`, so notices drop in below them.
 */
import { useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import { HORROR_FLIP, INSANITY_END, MADNESS, lastNerve, maxMind, mythosCost, taleActNeed, taleShadowThreshold } from '@es3/core';
import type { Adventurer, AuroraDay, TaleState, TermId, Weather } from '@es3/core';
import { Term, setTermNow } from './TaleTerms.js';

interface Tile {
  term: TermId;
  label: string;
  value: string;
  share: number;
  colour: string;
}

export interface TaleHudProps {
  adventurer: Adventurer;
  tale: TaleState | null;
  /** Winter's sky (BRDC-WINTER-001): null outside a winter season. */
  weather?: Weather | null;
  aurora?: AuroraDay | null;
  /** The purse holds a card's price, and one can be bought now (BRDC-STEPCOIN-004): the Steps tile shows it. */
  canBuy?: boolean;
}

export function TaleHud({ adventurer: a, tale, weather = null, aurora = null, canBuy = false }: TaleHudProps) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = document.documentElement;
    const el = box.current;
    const fit = () => root.style.setProperty('--tale-hud-h', `${el?.offsetHeight ?? 0}px`);
    fit();
    const ro = typeof ResizeObserver === 'undefined' || !el ? null : new ResizeObserver(fit);
    if (ro && el) ro.observe(el);
    return () => {
      ro?.disconnect();
      root.style.removeProperty('--tale-hud-h');
    };
  }, []);

  const mind = maxMind(a);
  const tiles: Tile[] = [
    { term: 'mind', label: 'Mind', value: `${a.mind}/${mind}`, share: a.mind / mind, colour: 'var(--ark-clue)' },
    ...(tale
      ? [
          { term: 'shadow' as const, label: 'Shadow', value: `${tale.shadow}/${taleShadowThreshold(tale)}`, share: tale.shadow / taleShadowThreshold(tale), colour: 'var(--ark-blood)' },
          { term: 'act' as const, label: `Act ${tale.actsDone + 1}`, value: `${tale.clues}/${taleActNeed(tale)}`, share: tale.clues / taleActNeed(tale), colour: 'var(--ark-ochre)' },
        ]
      : []),
    // The bar fills toward a card's price, the deck's or a Mythos: steps are what you spend (play-test 2026-12-05, finding 5).
    { term: 'steps', label: 'Steps', value: a.steps.toLocaleString('en-GB').replace('-', '−'), share: a.steps / mythosCost(tale?.fast ?? true), colour: 'var(--ark-ink)' },
  ];
  setTermNow({
    ...Object.fromEntries(tiles.map((t) => [t.term, { value: t.value, share: t.share }])),
    horror: { value: `${a.horror}/${HORROR_FLIP}`, share: a.horror / HORROR_FLIP },
    insanity: { value: `${a.insanity}/${INSANITY_END}`, share: a.insanity / INSANITY_END },
    ...(a.mythos ? { mythos: { value: `×${a.mythos} free`, share: 1 } } : {}),
  });
  const goals = a.madness.map((id) => MADNESS.find((m) => m.id === id)).filter((m) => m !== undefined);

  return (
    <div className="tale-hud" ref={box} aria-label="Season 4 tale" role="group">
      <dl className="tale-tiles" data-count={tiles.length}>
        {tiles.map((t) => (
          <div key={t.label} className="tale-tile" data-buy={(t.term === 'steps' && canBuy) || undefined} style={{ '--tile': t.colour, '--share': `${Math.round(Math.max(0, Math.min(1, t.share)) * 100)}%` } as CSSProperties}>
            <dt>{t.label}</dt>
            <dd>{t.value}</dd>
            <Term id={t.term} className="tale-tile__hit" label={`${t.label} ${t.value}: ${t.term === 'steps' ? 'buy a card' : 'what is this?'}`}>{''}</Term>
          </div>
        ))}
      </dl>
      <div className="tale-hud__row">
        {tale?.reckoning ? <Term id="reckoning" className="tale-chip tale-chip--madness">The Reckoning{tale.dealt ? ` · dealt ${tale.dealt}` : ''}</Term> : null}
        {weather === 'storm' ? <Term id="storm" className="tale-chip">Snowstorm</Term> : null}
        {aurora?.spell ? <Term id="aurora" className="tale-chip">Aurora {aurora.spell > 0 ? 'high · spells +1' : 'quiet · spells −1'}</Term> : null}
        {a.mythos ? <Term id="mythos" className="tale-chip">Mythos ×{a.mythos} free</Term> : null}
        {tale?.follower ? <Term id="follower" className="tale-chip tale-chip--madness">Followed</Term> : null}
        <Term id="horror" className={lastNerve(a) ? 'tale-chip tale-chip--madness' : 'tale-chip'}>Horror {a.horror}/{HORROR_FLIP} · Insanity {a.insanity}/{INSANITY_END}{lastNerve(a) ? ' · one break from the end' : ''}</Term>
        {goals.length ? <Term id="madness" className="tale-chip tale-chip--madness">{goals.map((g) => g.goal).join(' · ')}</Term> : null}
      </div>
    </div>
  );
}
