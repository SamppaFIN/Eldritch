/**
 * The adventurer's own card, opened from the walk bar: who you are, what you carry, what
 * the sky is doing, the stories told before yours, and the three switches a walker needs
 * (BRDC-ADVENTURER-001, BRDC-FAST-001, BRDC-ART-009).
 *
 * Three views, three buttons on the bar (BRDC-HUD-015, issue #25): Character (how you
 * grow), Pack (what you carry) and Places (the map's own cards and the sky).
 *
 * Season 3's settings menu is hidden while the tale is on, so sound, vibration and the
 * *calm pace* live here.
 */
import type { CSSProperties } from 'react';
import {
  KEEP_CARDS, MADNESS, WEATHER_NAME, auroraOn, classOf, winterWeather,
} from '@es3/core';
import type { Adventurer, Chronicle, Counter, LevelChoice, KeepCard, LatLng, PlaceRow, TalePlace } from '@es3/core';
import { localDay } from './taleStore.js';
import type { Settings } from '../hud/settings.js';
import { Liquid, TaleFrame } from './parts.js';
import { TaleCharacter } from './TaleCharacter.js';
import { TaleJournal } from './TaleJournal.js';
import { NemesisTeaser, TaleNemesis } from './TaleNemesis.js';
import { TaleHall } from './TaleHall.js';
import { TaleCarry, type Move } from './TaleCarry.js';
import { TalePlaces } from './TalePlaces.js';
import { TaleShop } from './TaleShop.js';
import { taleAnchorSites } from './anchorSites.js';
import type { JournalEntry } from './journal.js';
import { Icon } from './icons.js';
import './char.css';

import { CALLING } from './TaleOpening.js';
import type { Sky } from './taleFlow.js';
import './pack.css';

const card = (id: string): KeepCard | undefined => KEEP_CARDS.find((k) => k.id === id);

export type PackView = 'character' | 'pack' | 'places' | 'journal' | 'nemesis' | 'hall' | 'shop' | 'backshelf';
const VIEWS: readonly { id: PackView; name: string }[] = [
  { id: 'character', name: 'Character' }, { id: 'pack', name: 'Pack' }, { id: 'places', name: 'Places' }, { id: 'journal', name: 'Journal' },
];

export interface TalePackProps {
  adventurer: Adventurer;
  sky: Sky;
  at: number;
  chronicles: readonly Chronicle[];
  /** Places found on the walk (`places.ts`). */
  places?: readonly TalePlace[];
  /** Where you stand, for the compass. */
  point?: LatLng | null;
  settings: Settings;
  onSettings: (s: Settings) => void;
  onClose: () => void;
  view?: PackView;
  onView?: (v: PackView) => void;
  /** Choose a waiting level; absent while a card is open (levels are chosen between cards). */
  onRaise?: ((c: LevelChoice) => void) | undefined;
  /** What can be done between cards; absent while one is open. */
  acts?: { move: (id: string, to: Move) => void; buy: (counter: Counter, id: string) => void } | undefined;
  /** Do what the place under your feet offers; absent while a card is open or no walk runs. */
  onVisit?: ((row: PlaceRow) => void) | undefined;
  /** Show a place on the map, and close the pack. */
  onShow?: ((row: PlaceRow) => void) | undefined;
  /** Every card met, for the Journal view. */
  journal?: readonly JournalEntry[];
}

export function TalePack({ adventurer: a, sky, at, chronicles, places = [], point = null, settings, onSettings, onClose, view = 'pack', onView, onRaise, acts, onVisit, onShow, journal = [] }: TalePackProps) {
  const cls = classOf(a.cls);
  const weather = sky.winter ? winterWeather(sky.seed, at) : null;
  const aurora = sky.winter ? auroraOn(sky.seed, at) : null;
  const madness = a.madness.map((id) => MADNESS.find((m) => m.id === id)).filter((m) => m !== undefined);
  const toggle = (k: 'sound' | 'vibration' | 'calmPace') => onSettings({ ...settings, [k]: !settings[k] });

  return (
    <TaleFrame kind="landmark" id={`pack:${a.name}:${a.cls}`} titleId="tale-pack-title" head={VIEWS.find((v) => v.id === view)?.name ?? (view === 'hall' ? 'Hall of Fame' : view === 'nemesis' ? 'The last monster' : 'The shop')} side={<span className="tale-who" style={{ '--calling': CALLING[a.cls].colour } as CSSProperties}>{cls.name}</span>}>
      <h2 id="tale-pack-title" className="tale-title" tabIndex={-1}>{a.name}</h2>
      <div className="pack-tabs" role="tablist" aria-label="Your card">
        {VIEWS.map((v) => (
          <button key={v.id} type="button" role="tab" aria-selected={v.id === (view === 'shop' || view === 'backshelf' ? 'places' : view)} onClick={() => onView?.(v.id)}>{v.name}{v.id === 'places' && places.length ? ` · ${places.length}` : ''}</button>
        ))}
      </div>

      {view === 'character' ? (
      <>
      <TaleCharacter adventurer={a} onRaise={onRaise} />
      <NemesisTeaser adventurer={a} onOpen={() => onView?.('nemesis')} />
      {chronicles.length ? (
        <>
          <h3 className="pack-head">The Chronicles</h3>
          <ul className="pack-list">
            {chronicles.slice(0, 5).map((c, i) => (
              <li key={`${c.name}-${c.ended}-${i}`}><strong>{c.name}</strong>, {classOf(c.cls).name.replace(/^The /, '')} · {c.tales} tales, {c.acts} acts · {c.born} – {c.ended}{c.passed ? ` · left ${card(c.passed)?.title ?? c.passed}` : ''}</li>
            ))}
          </ul>
        </>
      ) : null}
      <button type="button" className="tale-link" onClick={() => onView?.('hall')}>Hall of Fame ›</button>

      </>
      ) : null}

      {view === 'hall' ? <TaleHall chronicles={chronicles} /> : null}

      {view === 'pack' ? (
      <>
      <TaleCarry adventurer={a} onMove={acts?.move} />
      <ul className="pack-relics pack-relics--waiting">
        <li><Icon name="relic" size={26} /><span><strong>Seventh walking day</strong>{a.streak ? (() => { const n = Math.max(0, 7 - (((a.streak.count - 1) % 7) + 1)); return n === 0 ? 'Today brought one.' : `${n} more day${n === 1 ? '' : 's'} in a row bring${n === 1 ? 's' : ''} the next.`; })() : 'Walk seven days in a row.'}</span></li>
        <li><Icon name="relic" size={26} /><span><strong>The tale’s last monster</strong>Beat it after two acts and it leaves one behind.</span></li>
      </ul>

      {madness.length ? (
        <>
          <h3 className="pack-head">Madness</h3>
          <ul className="pack-list">
            {madness.map((m) => <li key={m.id}><strong>{m.title}.</strong> {m.text} <em>{m.goal}</em></li>)}
          </ul>
        </>
      ) : null}

      </>
      ) : null}

      {view === 'journal' ? <><NemesisTeaser adventurer={a} onOpen={() => onView?.('nemesis')} /><TaleJournal journal={journal} now={at} /></> : null}
      {view === 'nemesis' ? <TaleNemesis adventurer={a} /> : null}

      {view === 'places' ? (
      <>
      {weather || aurora || sky.reckoning ? (
        <p className="tale-note pack-sky">
          {[sky.reckoning ? 'The Reckoning: it is awake' : '', weather && weather !== 'calm' ? (weather === 'storm' ? 'Snowstorm: one way is shelter, the bold way is harder' : WEATHER_NAME[weather]) : '',
            aurora ? `${aurora.name}${aurora.spell ? `: spells ${aurora.spell > 0 ? '+1 die' : '−1 die'}` : ''}` : ''].filter(Boolean).join(' · ')}
        </p>
      ) : null}

      <TalePlaces adventurer={a} places={places} sites={taleAnchorSites()} point={point} day={localDay(at)} onVisit={onVisit} onShow={onShow} onShop={(c) => onView?.(c === 'street' ? 'shop' : 'backshelf')} {...(onVisit ? {} : { why: acts ? 'Start a walk first: a place answers a walker.' : 'Finish the card first.' })} />
      </>
      ) : null}

      {view === 'shop' || view === 'backshelf' ? <TaleShop adventurer={a} day={localDay(at)} counter={view === 'shop' ? 'street' : 'back'} onBuy={acts?.buy} onBack={() => onView?.('places')} /> : null}

      <div className="pack-switches" role="group" aria-label="Walk settings">
        <button type="button" aria-pressed={settings.sound} onClick={() => toggle('sound')}>Sound</button>
        <button type="button" aria-pressed={settings.vibration} onClick={() => toggle('vibration')}>Vibration</button>
        <button type="button" aria-pressed={settings.calmPace} onClick={() => toggle('calmPace')}>Calm pace · 80 m</button>
      </div>
      <div className="tale-actions tale-actions--stick">
        <Liquid onClick={onClose}>Back to the walk</Liquid>
      </div>
    </TaleFrame>
  );
}
