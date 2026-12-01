/**
 * Season 4 on the map (BRDC-FAST-001): the bar with Mind, Shadow and Act, the prelude,
 * the card, the epilogue. Behind the preview flag (`taleStore.previewOn`).
 */
import { useEffect, useRef, useState } from 'react';
import { RitualButton } from '@es3/ui';
import { HORROR_FLIP, INSANITY_END, MADNESS, PRELUDES, classOf, maxMind, taleActNeed, taleShadowThreshold } from '@es3/core';
import type { LatLng } from '@es3/core';
import { TaleCard, gainedLabel } from './TaleCard.js';
import { TaleCreate } from './TaleCreate.js';
import { useTale } from './useTale.js';
import './tale.css';

export interface TaleLayerProps {
  distanceM: number;
  at: number;
  point: LatLng | null;
  sound: boolean;
  vibration: boolean;
}

export function TaleLayer(props: TaleLayerProps) {
  const api = useTale(props);
  const { adventurer: a, tale, ending } = api;
  const [creating, setCreating] = useState(false);
  const [preludeRead, setPreludeRead] = useState<string | null>(null);
  const bar = useRef<HTMLDivElement>(null);

  // The walking sheet rises by the bar's own height, so the bar never hides its buttons.
  useEffect(() => {
    const root = document.documentElement;
    const el = bar.current;
    root.setAttribute('data-tale', '');
    const fit = () => root.style.setProperty('--tale-bar-h', `${(el?.offsetHeight ?? 0) + 12}px`);
    fit();
    const ro = typeof ResizeObserver === 'undefined' || !el ? null : new ResizeObserver(fit);
    if (ro && el) ro.observe(el);
    return () => {
      ro?.disconnect();
      root.removeAttribute('data-tale');
      root.style.removeProperty('--tale-bar-h');
    };
  }, [a === null, creating]);

  if (!a) {
    return creating ? (
      <TaleCreate onCreate={(n, cls) => { api.create(n, cls); setCreating(false); }} onClose={() => setCreating(false)} />
    ) : (
      <div className="tale-bar es-glass" ref={bar}>
        <RitualButton onClick={() => setCreating(true)}>Season 4: begin a story</RitualButton>
      </div>
    );
  }

  const prelude = tale && tale.encounters === 0 && preludeRead !== tale.id ? PRELUDES.find((p) => p.id === tale.prelude) : undefined;
  const goals = a.madness.map((id) => MADNESS.find((m) => m.id === id)).filter((m) => m !== undefined);

  return (
    <>
      <div className="tale-bar es-glass" aria-label="Season 4 tale" ref={bar}>
        <dl className="tale-stats">
          <div><dt>Mind</dt><dd>{a.mind}/{maxMind(a)}</dd></div>
          {tale ? <div><dt>Shadow</dt><dd>{tale.shadow}/{taleShadowThreshold(tale)}</dd></div> : null}
          {tale ? <div><dt>Act {tale.actsDone + 1}</dt><dd>{tale.clues}/{taleActNeed(tale)}</dd></div> : null}
          <div><dt>Steps</dt><dd>{a.steps.toLocaleString('en-GB')}</dd></div>
          {a.horror || a.insanity ? <div><dt>Horror</dt><dd>{a.horror}/{HORROR_FLIP} · {a.insanity}/{INSANITY_END}</dd></div> : null}
        </dl>
        {a.ended ? (
          <RitualButton variant="ghost" onClick={api.newAdventurer}>Story told · new adventurer</RitualButton>
        ) : tale ? (
          <RitualButton variant="ghost" onClick={api.end}>End the walk</RitualButton>
        ) : (
          <RitualButton onClick={api.begin}>Begin a tale</RitualButton>
        )}
      </div>

      {goals.length && !tale?.current ? (
        <p className="tale-goals">Madness: {goals.map((g) => g.goal).join(' · ')}</p>
      ) : null}

      {prelude && tale ? (
        <section className="es-glass tale-sheet" aria-labelledby="tale-prelude-title" data-kind="prelude">
          <p className="tale-kind">Prelude · {a.name}, {classOf(a.cls).name}</p>
          <h2 id="tale-prelude-title" className="tale-title">{prelude.title}</h2>
          <p className="tale-text">{prelude.text}</p>
          {prelude.footnote ? <p className="tale-foot">¹ {prelude.footnote}</p> : null}
          <p className="tale-note">Act 1 needs {taleActNeed(tale)} clues. The Shadow turns at {taleShadowThreshold(tale)}. Walk, and the first card comes in about a minute.</p>
          <div className="tale-actions">
            <RitualButton onClick={() => setPreludeRead(tale.id)}>Start walking</RitualButton>
          </div>
        </section>
      ) : null}

      {tale?.current ? <TaleCard tale={tale} adventurer={a} api={api} /> : null}

      {ending ? (
        <section className="es-glass tale-sheet" aria-labelledby="tale-end-title" data-kind="epilogue">
          <p className="tale-kind">Epilogue · {a.name}</p>
          <h2 id="tale-end-title" className="tale-title">{ending.epilogue.title}</h2>
          <p className="tale-text">{ending.epilogue.text}</p>
          {gainedLabel(ending.gained) ? <p className="tale-note">{gainedLabel(ending.gained)}</p> : null}
          {ending.events.length ? <ul className="tale-events">{ending.events.map((e, i) => <li key={i}>{e}</li>)}</ul> : null}
          <p className="tale-note">Tales told: {a.tales} · XP {a.xp} · Horror {a.horror}/{HORROR_FLIP} · Insanity {a.insanity}/{INSANITY_END}</p>
          <div className="tale-actions">
            <RitualButton onClick={api.closeEnding}>Close</RitualButton>
          </div>
        </section>
      ) : null}
    </>
  );
}
