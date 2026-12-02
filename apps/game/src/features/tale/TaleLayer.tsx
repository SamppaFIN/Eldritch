/**
 * Season 4 on the map (BRDC-FAST-001): the tiles along the top, then one card at a time —
 * the opening, the prelude, the walk's cards, the epilogue. Behind the preview flag
 * (`taleStore.previewOn`).
 *
 * The demo walk (`?s4=demo`, or the link on the opening card) swaps the trail for a
 * walker of its own and keeps its own save; the story underneath is the same code.
 */
import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { HORROR_FLIP, INSANITY_END, PRELUDES, classOf, taleActNeed, taleShadowThreshold } from '@es3/core';
import type { LatLng } from '@es3/core';
import { TaleCard, gainedLabel } from './TaleCard.js';
import { TaleHud } from './TaleHud.js';
import { WalkBar } from './WalkBar.js';
import { CALLING, TaleOpening } from './TaleOpening.js';
import { Liquid, TaleFrame } from './parts.js';
import { DEMO_NS, clearDemo, demoAsked } from './taleStore.js';
import { useDemoWalk, type DemoWalk } from './useDemoWalk.js';
import { useTale } from './useTale.js';
import './tale.css';

export interface TaleLayerProps {
  distanceM: number;
  at: number;
  point: LatLng | null;
  sound: boolean;
  vibration: boolean;
  /** Where the demo walker is, for the map's dot; null outside the demo. */
  onDemoPosition?: (p: LatLng | null) => void;
}

interface StageProps {
  ns: string;
  distanceM: number;
  at: number;
  point: LatLng | null;
  sound: boolean;
  vibration: boolean;
  walk: DemoWalk | null;
  onHold: (held: boolean) => void;
  onDemo?: (() => void) | undefined;
  onAgain: () => void;
  onExit: () => void;
}

function TaleStage({ ns, distanceM, at, point, sound, vibration, walk, onHold, onDemo, onAgain, onExit }: StageProps) {
  const demo = walk !== null;
  const demoDone = walk?.done ?? false;
  const api = useTale({ distanceM, at, point, sound, vibration, ns });
  const { adventurer: a, tale, ending } = api;
  const [preludeRead, setPreludeRead] = useState<string | null>(null);
  const prelude = a && tale && tale.encounters === 0 && preludeRead !== tale.id ? PRELUDES.find((p) => p.id === tale.prelude) : undefined;
  // A card is read standing still: the demo walker waits while one is open.
  const held = !a || !!prelude || !!tale?.current || !!ending;
  useEffect(() => onHold(held), [held, onHold]);

  // The demo's lap is walked: the tale ends and the epilogue is read.
  const { end } = api;
  const ready = demo && demoDone && !!tale && !tale.current;
  useEffect(() => {
    if (ready) end();
  }, [ready, end]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-tale', '');
    return () => root.removeAttribute('data-tale');
  }, []);

  if (!a) return <TaleOpening demo={demo} onPick={(cls) => api.create('', cls)} onDemo={onDemo} onExit={onExit} />;
  const cls = classOf(a.cls);

  return (
    <>
      <TaleHud adventurer={a} tale={tale} />
      <WalkBar
        adventurer={a} tale={tale} clockMs={api.clockMs} walkedM={api.walkedM}
        onNext={api.next} onEnd={api.end} onNew={api.newAdventurer} walk={walk} onAgain={onAgain} onExit={onExit}
      />

      {prelude && tale ? (
        <TaleFrame kind="prelude" id={prelude.id} titleId="tale-prelude-title" head="Prelude" side={<span className="tale-who" style={{ '--calling': CALLING[a.cls].colour } as CSSProperties}>{cls.name}</span>}>
          <h2 id="tale-prelude-title" className="tale-title">{prelude.title}</h2>
          <p className="tale-text">{prelude.text}</p>
          {prelude.footnote ? <p className="tale-foot">¹ {prelude.footnote}</p> : null}
          <p className="tale-note tale-gift" style={{ '--calling': CALLING[a.cls].colour } as CSSProperties}><strong>{cls.ability.name}.</strong> {cls.ability.text}</p>
          <p className="tale-foot"><strong>{cls.weakness.name}.</strong> {cls.weakness.text}</p>
          <p className="tale-note">Act 1 needs {taleActNeed(tale)} clues; the Shadow turns at {taleShadowThreshold(tale)}. The first card comes in about a minute.</p>
          <div className="tale-actions">
            <Liquid onClick={() => setPreludeRead(tale.id)}>Walk</Liquid>
          </div>
        </TaleFrame>
      ) : null}

      {tale?.current ? <TaleCard tale={tale} adventurer={a} api={api} /> : null}

      {ending ? (
        <TaleFrame kind="epilogue" id={ending.epilogue.id} titleId="tale-end-title" head="Epilogue" side={a.name}>
          <h2 id="tale-end-title" className="tale-title">{ending.epilogue.title}</h2>
          <p className="tale-text">{ending.epilogue.text}</p>
          {gainedLabel(ending.gained) ? <p className="tale-note">{gainedLabel(ending.gained)}</p> : null}
          {ending.events.length ? <ul className="tale-events">{ending.events.map((e, i) => <li key={i}>{e}</li>)}</ul> : null}
          <p className="tale-foot">Tales told {a.tales} · XP {a.xp} · Horror {a.horror}/{HORROR_FLIP} · Insanity {a.insanity}/{INSANITY_END}</p>
          <div className="tale-actions">
            <Liquid onClick={api.closeEnding}>Close</Liquid>
          </div>
        </TaleFrame>
      ) : null}
    </>
  );
}

export function TaleLayer({ distanceM, at, point, sound, vibration, onDemoPosition }: TaleLayerProps) {
  // `?s4=demo` opens straight into a fresh demo.
  const [demo, setDemo] = useState(() => {
    const asked = demoAsked();
    if (asked) clearDemo();
    return asked;
  });
  const [run, setRun] = useState(0);
  const [held, setHeld] = useState(true);
  const walk = useDemoWalk(demo, held);
  const { restart } = walk;

  useEffect(() => onDemoPosition?.(demo ? walk.point : null), [demo, walk.point, onDemoPosition]);

  const startDemo = () => {
    clearDemo();
    restart();
    setRun((r) => r + 1);
    setDemo(true);
  };
  const feed = demo ? { distanceM: walk.distanceM, at: walk.at, point: walk.point } : { distanceM, at, point };

  return (
    <>
      <TaleStage
        key={demo ? `demo-${run}` : 'story'}
        ns={demo ? DEMO_NS : ''}
        {...feed}
        sound={sound}
        vibration={vibration}
        walk={demo ? walk : null}
        onHold={setHeld}
        onDemo={demo ? undefined : startDemo}
        onAgain={startDemo}
        onExit={() => setDemo(false)}
      />
    </>
  );
}
