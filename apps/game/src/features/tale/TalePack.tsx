/**
 * The adventurer's own card, opened from the walk bar: who you are, what you carry, what
 * the sky is doing, the stories told before yours, and the three switches a walker needs
 * (BRDC-ADVENTURER-001, BRDC-FAST-001, BRDC-ART-009).
 *
 * Season 3's settings menu is hidden while the tale is on, so sound, vibration and the
 * *calm pace* live here.
 */
import type { CSSProperties } from 'react';
import {
  ATTRIBUTES, ATTRIBUTE_NAME, HORROR_FLIP, PLACE_NAME, nearestPlace, INSANITY_END, KEEP_CARDS, MADNESS, WEATHER_NAME, auroraOn, cardEffect, classOf, maxMind, mythosCost,
  winterWeather, xpForNext,
} from '@es3/core';
import type { Adventurer, Chronicle, KeepCard, LatLng, TalePlace } from '@es3/core';
import { localDay } from './taleStore.js';
import type { Settings } from '../hud/settings.js';
import { Liquid, TaleFrame } from './parts.js';
import { Term } from './TaleTerms.js';
import { CALLING } from './TaleOpening.js';
import type { Sky } from './taleFlow.js';
import './pack.css';

const card = (id: string): KeepCard | undefined => KEEP_CARDS.find((k) => k.id === id);
const what = (k: KeepCard | undefined): string => (k ? cardEffect(k.id) : '');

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
}

export function TalePack({ adventurer: a, sky, at, chronicles, places = [], point = null, settings, onSettings, onClose }: TalePackProps) {
  const cls = classOf(a.cls);
  const weather = sky.winter ? winterWeather(sky.seed, at) : null;
  const aurora = sky.winter ? auroraOn(sky.seed, at) : null;
  const madness = a.madness.map((id) => MADNESS.find((m) => m.id === id)).filter((m) => m !== undefined);
  const compass = point && a.items.includes('home-compass') ? nearestPlace(places, 'mythos', point) : null;
  const toggle = (k: 'sound' | 'vibration' | 'calmPace') => onSettings({ ...settings, [k]: !settings[k] });

  return (
    <TaleFrame kind="landmark" id={`pack:${a.name}:${a.cls}`} titleId="tale-pack-title" head="Your pack" side={<span className="tale-who" style={{ '--calling': CALLING[a.cls].colour } as CSSProperties}>{cls.name}</span>}>
      <h2 id="tale-pack-title" className="tale-title" tabIndex={-1}>{a.name}</h2>
      <dl className="pack-stats">
        {ATTRIBUTES.map((k) => (
          <div key={k}><dt><Term id={k}>{ATTRIBUTE_NAME[k]}</Term></dt><dd>{a.attrs[k]}</dd></div>
        ))}
        <div><dt><Term id="mind">Mind</Term></dt><dd>{a.mind}/{maxMind(a)}</dd></div>
        <div><dt><Term id="horror">Horror</Term></dt><dd>{a.horror}/{HORROR_FLIP}</dd></div>
        <div><dt><Term id="insanity">Insanity</Term></dt><dd>{a.insanity}/{INSANITY_END}</dd></div>
      </dl>
      <p className="tale-note">Level {a.levels} · XP {a.xp}/{xpForNext(a)} · tales told {a.tales} · acts {a.acts ?? 0}</p>
      <p className="tale-note tale-gift" style={{ '--calling': CALLING[a.cls].colour } as CSSProperties}><strong>{cls.ability.name}.</strong> {cls.ability.text}</p>
      <p className="tale-foot"><strong>{cls.weakness.name}.</strong> {cls.weakness.text}</p>

      <h3 className="pack-head">Carried</h3>
      <ul className="pack-list">
        {a.items.map((id) => (
          <li key={id}><strong>{card(id)?.title ?? id}</strong> · {what(card(id))}{a.heirloom === id ? ' · heirloom' : ''}</li>
        ))}
        {a.spells.map((id) => (
          <li key={id}><strong>{card(id)?.title ?? id}</strong> · spell, +2 dice once a walk{card(id)?.vs ? `, +3 against ${card(id)!.vs}s` : ''}</li>
        ))}
        {a.skills.length ? <li><strong>Skills ×{a.skills.length}</strong> · +1 die each, then spent ({a.skills.map((id) => card(id)?.title ?? id).join(', ')})</li> : null}
        <li><strong>Mythos</strong> · {a.mythos ? `${a.mythos} held free · ` : ''}{a.steps.toLocaleString('en-GB')} steps, one costs {mythosCost(true)}</li>
      </ul>

      {madness.length ? (
        <>
          <h3 className="pack-head">Madness</h3>
          <ul className="pack-list">
            {madness.map((m) => <li key={m.id}><strong>{m.title}.</strong> {m.text} <em>{m.goal}</em></li>)}
          </ul>
        </>
      ) : null}

      {weather || aurora || sky.reckoning ? (
        <p className="tale-note pack-sky">
          {[sky.reckoning ? 'The Reckoning: it is awake' : '', weather && weather !== 'calm' ? (weather === 'storm' ? 'Snowstorm: every test needs one more success' : WEATHER_NAME[weather]) : '',
            aurora ? `${aurora.name}${aurora.spell ? `: spells ${aurora.spell > 0 ? '+1 die' : '−1 die'}` : ''}` : ''].filter(Boolean).join(' · ')}
        </p>
      ) : null}

      {places.length ? (
        <>
          <h3 className="pack-head">Places on your map</h3>
          {compass ? <p className="tale-note"><strong>The compass</strong> points {compass.way}: a Mythos point {Math.round(compass.m / 10) * 10} m away.</p> : null}
          <ul className="pack-list">
            {places.map((p) => <li key={p.h3}><strong>{PLACE_NAME[p.kind]}</strong> · found {p.day}{p.visited === localDay(at) ? ' · visited today' : ' · walk back to it'}</li>)}
          </ul>
        </>
      ) : null}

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
