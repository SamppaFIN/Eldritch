/**
 * Four tiles along the top — Mind, Shadow, the Act, Steps — as on the Claude Design board
 * (Kesken kävelyn), and one steel button to end the walk (BRDC-FAST-001).
 *
 * The tiles measure themselves into `--tale-hud-h`, so notices drop in below them.
 */
import { useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import { HORROR_FLIP, INSANITY_END, MADNESS, maxMind, taleActNeed, taleShadowThreshold } from '@es3/core';
import type { Adventurer, TaleState } from '@es3/core';
import { Liquid } from './parts.js';

interface Tile {
  label: string;
  value: string;
  share: number;
  colour: string;
}

export interface TaleHudProps {
  adventurer: Adventurer;
  tale: TaleState | null;
  onEnd: () => void;
  onNew: () => void;
}

export function TaleHud({ adventurer: a, tale, onEnd, onNew }: TaleHudProps) {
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
    { label: 'Steps', value: a.steps.toLocaleString('en-GB'), share: Math.min(1, (a.steps % 1000) / 1000), colour: 'var(--mystic-cyan)' },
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
        {a.horror || a.insanity ? (
          <p className="tale-chip">Horror {a.horror}/{HORROR_FLIP} · Insanity {a.insanity}/{INSANITY_END}</p>
        ) : null}
        {goals.length ? <p className="tale-chip tale-chip--madness">{goals.map((g) => g.goal).join(' · ')}</p> : null}
        {a.ended ? (
          <Liquid small onClick={onNew}>Story told · begin again</Liquid>
        ) : tale ? (
          <Liquid small metal="steel" onClick={onEnd}>End the walk</Liquid>
        ) : (
          <p className="tale-chip">Walk, and a tale begins.</p>
        )}
      </div>
    </div>
  );
}
