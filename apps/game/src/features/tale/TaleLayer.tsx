/**
 * Season 4 on the map (BRDC-FAST-001): the tiles along the top, then one card at a time —
 * the opening, the prelude, the walk's cards, the epilogue. Behind the preview flag
 * (`useTaleOn`: a cards season, or `?s4`).
 *
 * The demo walk (`?s4=demo`, or the link on the opening card) swaps the trail for a
 * walker of its own and keeps its own save; the story underneath is the same code.
 */
import { useEffect, useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import { HORROR_FLIP, INSANITY_END, auroraOn, classOf, load, saveNow, mythosFor, preludeOf, taleActNeed, taleShadowThreshold, winterWeather } from '@es3/core';
import type { Adventurer, GameRepository, LatLng, LevelChoice } from '@es3/core';
import type { Settings } from '../hud/settings.js';
import { TaleCard, gainedLabel } from './TaleCard.js';
import { TaleHud } from './TaleHud.js';
import { TalePack, type PackView } from './TalePack.js';
import { TaleSuccession } from './TaleSuccession.js';
import { WalkBar } from './WalkBar.js';
import { CALLING, TaleOpening } from './TaleOpening.js';
import { Liquid, TaleFrame } from './parts.js';
import { TaleWelcome } from './TaleWelcome.js';
import { TaleLevel } from './TaleLevel.js';
import { TaleGrown } from './TaleGrown.js';
import { usePocket } from './usePocket.js';
import { OPEN_PAST, closePast, marksOf } from './journal.js';
import type { JournalMark } from './useJournalMarks.js';
import { NightLedger, TaleChapter, TaleSince } from './TaleSince.js';
import './tale-choice.css';
import { TermSheet } from './TaleTerms.js';
import { useBackClose } from '../../lib/useBackClose.js';
import { DEMO_NS, clearDemo, demoAsked, growthCue, previewOn } from './taleStore.js';
import { useDemoWalk, type DemoWalk } from './useDemoWalk.js';
import { useTale } from './useTale.js';
import './tale.css';
import './arkham.css';
import './ark-design.css';
import './small-screens.css';
import './tila.css';
import { TalePastCard } from './TalePastCard.js';
import { useSoundscape } from '../sound/useSoundscape.js';
import { lightOf, needsYou, sunElevation, type Light } from './ambient.js';
import { useCardGestures } from './useCardGestures.js';
import { TaleWalkKind } from './TaleWalkKind.js';
import { TaleMonster, TaleStory } from './TaleIntro.js';
import { useHallSync } from './useHall.js';

export interface TaleLayerProps {
  distanceM: number;
  /** The trail has restored its run: until then its distance is not the walk's (`useTrail`). */
  ready?: boolean;
  at: number;
  point: LatLng | null;
  settings: Settings;
  onSettings: (s: Settings) => void;
  /** The realm: a tale's clues and blows go to the shared season (never from the demo). */
  repository: GameRepository | null;
  /** Where the demo walker is, for the map's dot; null outside the demo. */
  onDemoPosition?: (p: LatLng | null) => void;
  /** The hexes of the places found, for the map (`places.ts`). */
  onPlaces?: (h3s: readonly string[]) => void;
  /** Every card met, as map markers with their pictures (`journal.ts`). */
  onJournal?: (marks: readonly JournalMark[]) => void;
  /** How many rings around a step the map opens: Dr. Marsh sees one further (design plan). */
  onSight?: (rings: number) => void;
}

const DAY_MS = 86_400_000;

interface StageProps {
  ns: string;
  distanceM: number;
  ready: boolean;
  at: number;
  point: LatLng | null;
  settings: Settings;
  onSettings: (s: Settings) => void;
  repository: GameRepository | null;
  walk: DemoWalk | null;
  onHold: (held: boolean) => void;
  onDemo?: (() => void) | undefined;
  onAgain: () => void;
  onExit: () => void;
  onPlaces?: ((h3s: readonly string[]) => void) | undefined;
  onJournal?: ((marks: readonly JournalMark[]) => void) | undefined;
  onSight?: ((rings: number) => void) | undefined;
}

function TaleStage({ ns, distanceM, ready, at, point, settings, onSettings, repository, walk, onHold, onDemo, onAgain, onExit, onPlaces, onSight, onJournal }: StageProps) {
  const demo = walk !== null;
  const demoDone = walk?.done ?? false;
  const { sound, vibration, calmPace: calm } = settings;
  const pocket = usePocket();
  const api = useTale({ distanceM, ready, at, point, sound, vibration, calm, ns, repository: demo ? null : repository, pocket: pocket.pocket });
  useHallSync(api.chronicles, !demo); // every told story goes to the shared Hall of Fame (BRDC-HALL-004)
  useEffect(() => onJournal?.(marksOf(api.journal, Date.now())), [api.journal, onJournal]);
  const placeHexes = useMemo(() => api.places.map((p) => p.h3), [api.places]);
  useEffect(() => onPlaces?.(placeHexes), [placeHexes, onPlaces]);
  const sight = api.adventurer?.cls === 'doctor' ? 2 : 1;
  useEffect(() => onSight?.(sight), [sight, onSight]);
  const { adventurer: a, tale, ending, sky } = api;
  useSoundscape(tale, settings); // the drone, the bells and the narrator (BRDC-SOUND-001)
  const [preludeRead, setPreludeRead] = useState<string | null>(null);
  const [packView, setPackView] = useState<PackView | null>(null);
  const [grown, setGrown] = useState<Adventurer | null>(null);
  // A level chosen gets its moment: a card, a cue (BRDC-GROW-006).
  const raise = (c: LevelChoice) => {
    if (!api.adventurer) return;
    setGrown(api.adventurer);
    api.raise(c);
    growthCue(settings.sound, settings.vibration);
  };
  // A past card, opened from a map marker or a Journal row (`journal.ts` openPast).
  const [pastKey, setPastKey] = useState<string | null>(null);
  useEffect(() => {
    const open = (ev: Event) => {
      setPackView(null);
      setPastKey((ev as CustomEvent<string>).detail);
    };
    window.addEventListener(OPEN_PAST, open);
    return () => window.removeEventListener(OPEN_PAST, open);
  }, []);
  const past = pastKey ? api.journal.find((e) => e.key === pastKey) : undefined;
  // Closed, it goes back where it was opened: the map, the Journal, or the Memory (BRDC-JOURNAL-001).
  const closePastCard = () => {
    setPastKey(null);
    if (closePast()) setPackView('journal');
  };
  useBackClose(!!past, closePastCard);
  const packOpen = packView !== null;
  const closePack = () => setPackView(null);
  useBackClose(packOpen, closePack); // issue #15
  // The welcome is read once per adventurer (TaleWelcome).
  const [welcomed, setWelcomed] = useState(() => load<string>(`${ns}tale-welcomed`, ''));
  const welcomeKey = a ? `${a.cls}:${a.born ?? ''}` : '';
  const welcome = !!a && !!tale && !a.ended && tale.encounters === 0 && welcomed !== welcomeKey;
  const prelude = a && tale && tale.encounters === 0 && preludeRead !== tale.id ? preludeOf(tale.prelude) : undefined;
  const told = !!a?.ended && !tale && !ending;
  // A card is read standing still: the demo walker waits while one is open.
  const held = !a || welcome || !!prelude || !!tale?.current || !!ending || packOpen || told || !!past;
  useEffect(() => onHold(held), [held, onHold]);

  // The demo's lap is walked: the tale ends and the epilogue is read.
  const { end } = api;
  const lapDone = demo && demoDone && !!tale && !tale.current;
  useEffect(() => {
    if (lapDone) end();
  }, [lapDone, end]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-tale', '');
    return () => root.removeAttribute('data-tale');
  }, []);

  // Ele: swipe the card's second beat, swipe an outcome away, circle to hear it (BRDC-UI2030-002).
  useCardGestures(tale, { follow: api.follow, walkOn: api.walkOn });

  // Tila OS, phase A (BRDC-UI2030-001). Kerros: an open card comes forward and the rest recedes.
  // Ympäristö: the light follows the sun where you walk.
  const focused = !!tale?.current || !!past || packView !== null;
  const light: Light = point ? lightOf(sunElevation(at, point.lat, point.lng)) : 'day';
  useEffect(() => {
    const root = document.documentElement;
    if (focused) root.setAttribute('data-focus', '');
    else root.removeAttribute('data-focus');
    root.setAttribute('data-light', light);
    return () => { root.removeAttribute('data-focus'); root.removeAttribute('data-light'); };
  }, [focused, light]);

  if (!a) return <TaleOpening demo={demo} heirloom={api.heirloom} from={api.chronicles[0]?.name} onPick={(cls) => api.create('', cls)} onDemo={onDemo} onExit={onExit} />;
  const cls = classOf(a.cls);
  const weather = sky.winter ? winterWeather(sky.seed, at) : null;
  const aurora = sky.winter ? auroraOn(sky.seed, at) : null;
  // Tomorrow's paper: the season's own, or the coming one's from its seed (play-test finding 7).
  const tomorrow = mythosFor(api.season ?? { seed: sky.seed, opensAt: 0 }, at + DAY_MS).headline;
  const card = !packOpen && tale?.current;

  return (
    <>
      <div className="ark-fog" aria-hidden="true" />
      <TermSheet />
      <TaleHud adventurer={a} tale={tale} weather={weather} aurora={aurora} />
      <WalkBar
        adventurer={a} tale={tale} clockMs={api.clockMs} walkedM={api.walkedM} calm={calm}
        onNext={api.next} onEnd={api.end} onPack={setPackView} placeCount={api.places.length} walk={walk} onAgain={onAgain} onExit={onExit}
        canSkip={demo || previewOn()} stacked={api.queue.length} onTurnOver={api.turnOver} pocket={pocket.byHand} onPocket={pocket.toggle}
        needs={needsYou(tale, api.queue.length)} light={light}
      />

      {grown ? <TaleGrown before={grown} after={a} onClose={() => setGrown(null)} /> : packOpen ? (
        <TalePack places={api.places} point={point} adventurer={a} sky={sky} at={at} chronicles={api.chronicles} settings={settings} onSettings={onSettings} onClose={closePack} view={packView ?? 'pack'} onView={setPackView} onRaise={tale?.current ? undefined : raise} journal={api.journal} />
      ) : null}

      {told && !packOpen ? <TaleSuccession adventurer={a} onPass={api.passOn} chronicles={api.chronicles} now={at} /> : null}

      {welcome && tale && !packOpen ? (
        <TaleWelcome adventurer={a} tale={tale} calm={calm} onReady={(name) => { if (name !== a.name) api.rename(name); saveNow(`${ns}tale-welcomed`, welcomeKey); setWelcomed(welcomeKey); }} />
      ) : null}

      {prelude && tale && !packOpen && !welcome ? (
        <TaleFrame kind="prelude" id={prelude.id} titleId="tale-prelude-title" head="Prelude" side={<span className="tale-who" style={{ '--calling': CALLING[a.cls].colour } as CSSProperties}>{cls.name}</span>}>
          <TaleStory adventurer={a} />
          {/* The kind of walk first, under the story (BRDC-UI2030-005, play-test v0.40.0). */}
          <TaleWalkKind onPick={(k) => {
            onSettings({ ...settings, calmPace: k.calm, narrator: k.narrator });
            if (pocket.byHand !== k.pocket) pocket.toggle();
          }} />
          <TaleChapter adventurer={a} />
          <TaleMonster adventurer={a} onOpen={() => setPackView('nemesis')} />
          <TaleSince adventurer={a} tale={tale} />
          <h2 id="tale-prelude-title" className="tale-title">{prelude.title}</h2>
          <p className="tale-text">{prelude.text}</p>
          {prelude.footnote ? <p className="tale-foot">¹ {prelude.footnote}</p> : null}
          {a.tales < 2 ? (
            <>
              <p className="tale-note tale-gift" style={{ '--calling': CALLING[a.cls].colour } as CSSProperties}><strong>{cls.ability.name}.</strong> {cls.ability.text}</p>
              <p className="tale-foot"><strong>{cls.weakness.name}.</strong> {cls.weakness.text}</p>
            </>
          ) : null}
          <p className="tale-note">Act 1 needs {taleActNeed(tale)} clues; the Shadow turns at {taleShadowThreshold(tale)}. Finish acts before it turns: every card moves the Shadow one step, and a missed test one more — a monster you miss follows you instead. A 5 or 6 on a die is a success. The first card comes in about a minute.</p>
          {weather === 'storm' || aurora?.spell ? (
            <p className="tale-note pack-sky">
              {[weather === 'storm' ? 'Snowstorm tonight: every test needs one more success.' : '', aurora?.spell ? `${aurora.name}: spells ${aurora.spell > 0 ? 'roll a die more' : 'roll a die fewer'}.` : ''].filter(Boolean).join(' ')}
            </p>
          ) : null}
          <div className="tale-actions tale-actions--stick">
            <Liquid onClick={() => setPreludeRead(tale.id)}>Walk</Liquid>
          </div>
        </TaleFrame>
      ) : null}

      {past ? (
        <TalePastCard entry={past} tale={tale} now={at} onRetry={api.retry} onClose={closePastCard} narrate={settings.narrator} onNarrateAlways={() => onSettings({ ...settings, narrator: true })} adventurer={a} onReplay={api.replay} />
      ) : card && tale ? <TaleCard tale={tale} adventurer={a} api={api} /> : null}

      {ending && !packOpen ? (
        <TaleFrame kind="epilogue" id={ending.epilogue.id} titleId="tale-end-title" head="Epilogue" side={a.name}>
          <p className={`tale-outcome tale-outcome--${ending.epilogue.won ? 'pass' : ending.verdict.startsWith('A short tale') ? 'even' : 'fail'}`}>{ending.verdict}</p>
          <h2 id="tale-end-title" className="tale-title">{ending.epilogue.title}</h2>
          <p className="tale-text">{ending.epilogue.text}</p>
          {gainedLabel(ending.gained) ? <p className="tale-note">{gainedLabel(ending.gained)}</p> : null}
          <NightLedger adventurer={a} />
          {ending.events.some((e) => !e.startsWith('Tonight:')) ? <ul className="tale-events">{ending.events.filter((e) => !e.startsWith('Tonight:')).map((e, i) => <li key={i}>{e}</li>)}</ul> : null}
          <TaleLevel adventurer={a} onRaise={raise} />
          <p className="tale-foot">Tales told {a.tales} · XP {a.xp} · Horror {a.horror}/{HORROR_FLIP} · Insanity {a.insanity}/{INSANITY_END}</p>
          {tomorrow && !ending.storyOver ? <p className="tale-truth"><strong>Tomorrow’s paper.</strong> {tomorrow}</p> : null}
          <div className="tale-actions tale-actions--stick">
            <Liquid onClick={api.closeEnding}>{ending.storyOver ? 'To the Chronicles' : 'Close'}</Liquid>
          </div>
        </TaleFrame>
      ) : null}
    </>
  );
}

export function TaleLayer({ distanceM, ready = true, at, point, settings, onSettings, repository, onDemoPosition, onPlaces, onSight, onJournal }: TaleLayerProps) {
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
  const feed = demo ? { distanceM: walk.distanceM, ready: true, at: walk.at, point: walk.point } : { distanceM, ready, at, point };

  return (
    <>
      <TaleStage
        key={demo ? `demo-${run}` : 'story'}
        ns={demo ? DEMO_NS : ''}
        {...feed}
        settings={settings}
        onSettings={onSettings}
        repository={repository}
        walk={demo ? walk : null}
        onPlaces={onPlaces}
        onSight={onSight}
        onJournal={onJournal}
        onHold={setHeld}
        onDemo={demo ? undefined : startDemo}
        onAgain={startDemo}
        onExit={() => setDemo(false)}
      />
    </>
  );
}
