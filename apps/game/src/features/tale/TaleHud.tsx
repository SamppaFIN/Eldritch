/**
 * Four tiles along the top — Mind, Shadow, the Act, Steps — as on the Claude Design board
 * (Kesken kävelyn); the buttons live in the walk bar below (BRDC-FAST-001).
 *
 * The tiles measure themselves into `--tale-hud-h`, so notices drop in below them.
 */
import { useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import { HORROR_FLIP, INSANITY_END, MADNESS, maxMind, mythosCost, taleActNeed, taleShadowThreshold } from '@es3/core';
import type { Adventurer, AuroraDay, TaleState, Weather } from '@es3/core';

interface Tile {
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
}

export function TaleHud({ adventurer: a, tale, weather = null, aurora = null }: TaleHudProps) {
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
    { label: 'Mind', value: `${a.mind}/${mind}`, share: a.mind / mind, colour: 'var(--awareness-green)' },
    ...(tale
      ? [
          { label: 'Shadow', value: `${tale.shadow}/${taleShadowThreshold(tale)}`, share: tale.shadow / taleShadowThreshold(tale), colour: 'var(--danger)' },
          { label: `Act ${tale.actsDone + 1}`, value: `${tale.clues}/${taleActNeed(tale)}`, share: tale.clues / taleActNeed(tale), colour: 'var(--sacred-gold)' },
        ]
      : []),
    // The bar fills toward a Mythos card: steps are what you spend (play-test 2026-12-05, finding 5).
    { label: 'Steps', value: a.steps.toLocaleString('en-GB'), share: a.steps / mythosCost(tale?.fast ?? true), colour: 'var(--mystic-cyan)' },
  ];
  const goals = a.madness.map((id) => MADNESS.find((m) => m.id === id)).filter((m) => m !== undefined);

  return (
    <div className="tale-hud" ref={box} aria-label="Season 4 tale" role="group">
      <dl className="tale-tiles" data-count={tiles.length}>
        {tiles.map((t) => (
          <div key={t.label} className="tale-tile" style={{ '--tile': t.colour, '--share': `${Math.round(Math.max(0, Math.min(1, t.share)) * 100)}%` } as CSSProperties}>
            <dt>{t.label}</dt>
            <dd>{t.value}</dd>
          </div>
        ))}
      </dl>
      <div className="tale-hud__row">
        {tale?.reckoning ? <p className="tale-chip tale-chip--madness">The Reckoning{tale.dealt ? ` · dealt ${tale.dealt}` : ''}</p> : null}
        {weather === 'storm' ? <p className="tale-chip">Snowstorm · +1 success</p> : null}
        {aurora?.spell ? <p className="tale-chip">Aurora {aurora.spell > 0 ? 'high · spells +1' : 'quiet · spells −1'}</p> : null}
        {a.mythos ? <p className="tale-chip">Mythos ×{a.mythos} free</p> : null}
        {tale?.follower ? <p className="tale-chip tale-chip--madness">Followed</p> : null}
        <p className="tale-chip">Horror {a.horror}/{HORROR_FLIP} · Insanity {a.insanity}/{INSANITY_END}</p>
        {goals.length ? <p className="tale-chip tale-chip--madness">{goals.map((g) => g.goal).join(' · ')}</p> : null}
      </div>
    </div>
  );
}
