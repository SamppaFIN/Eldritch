/**
 * One walk, one tale — the hook between the trail and the card engine (BRDC-FAST-001).
 *
 * The tale's clock is the trail's own: the latest accepted fix's time and the run's
 * accepted distance. A phone in a pocket, a route played back and the demo walk all drive
 * it, and standing still never brings a card, because no fix is accepted.
 *
 * Infinite 2026-12-02: *"voisko nyt vaan alottaa tarinan"*. No "begin" button: choosing a
 * calling starts the first tale at once, and after that a tale starts by itself once you
 * have walked 20 m.
 *
 * The walker, the tale and the ending are one state, and every change is computed from
 * the one before it: the map re-renders many times a second, and a step computed from a
 * stale copy would quietly undo a tap (a tale begun, then gone).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  acceptRoll, addSteps, anchorDue, anchorWithin, beginTale, cellAt, choose, createAdventurer, crossReference, dismiss, drawEncounter,
  encounterDue, endTale, pressOn, rerollWithClue, rest, routeKey, terrainAt, toneZone,
} from '@es3/core';
import type { Adventurer, ClassId, Ending, Extras, LatLng, TaleState, Where } from '@es3/core';
import { seasonOnce } from '../../data/season.js';
import { taleAnchorSites } from './anchorSites.js';
import { clockDelta, cue, loadAdventurer, loadTale, localDay, saveAdventurer, saveTale, unlockAudio, walkedDelta, type SavedTale } from './taleStore.js';

/** Until the Worker opens Season 4 with its own seed (BRDC-RULESET-001). */
export const PREVIEW_SEED = 's4-preview';

/** Metres walked, with no tale running, before the next tale starts by itself. */
export const AUTO_BEGIN_M = 20;

export interface UseTaleInput {
  distanceM: number;
  /** The latest accepted fix's time, or the clock. */
  at: number;
  point: LatLng | null;
  sound: boolean;
  vibration: boolean;
  calm?: boolean;
  /** Storage namespace: '' for the real story, `DEMO_NS` for the demo walk. */
  ns?: string;
}

export interface TaleApi {
  adventurer: Adventurer | null;
  tale: TaleState | null;
  ending: Ending | null;
  walkedM: number;
  /** The tale's own clock, for "how long until the next card". */
  clockMs: number;
  create: (name: string, cls: ClassId) => void;
  /** Skip the wait: the next card now (or the tale, if none is running). */
  next: () => void;
  begin: () => void;
  choose: (index: number, extras: Extras) => void;
  reroll: () => void;
  ability: () => void;
  accept: () => void;
  press: () => void;
  walkOn: () => void;
  end: () => void;
  closeEnding: () => void;
  newAdventurer: () => void;
}

export interface Story {
  adventurer: Adventurer | null;
  saved: SavedTale;
  ending: Ending | null;
  /** Where the walker stood when the last tale ended (or the app opened). */
  idleFrom: number;
}

const open = (a: Adventurer, s: SavedTale, day: string, where: LatLng | null): TaleState =>
  beginTale({ cls: a.cls, seed: PREVIEW_SEED, day, zone: where ? toneZone(where.lat) : 'northern', fast: true, now: s.clockMs, distanceM: s.walkedM });

interface Fix {
  distanceM: number;
  at: number;
  point: LatLng | null;
  calm: boolean;
  doom: number;
}

/** A new fix: steps for the purse, a tale begun after 20 m, a card when one is due. */
export function advance(cur: Story, { distanceM, at, point, calm, doom }: Fix): Story {
  const s = cur.saved;
  if (s.prevDistanceM === distanceM && s.prevAt === at) return cur;
  const delta = walkedDelta(s.prevDistanceM, distanceM);
  const walkedM = s.walkedM + delta;
  const clockMs = s.clockMs + clockDelta(s.prevAt, at);
  const a = cur.adventurer;
  let next = a && delta > 0 ? addSteps(a, delta) : a;
  let tale = s.tale;
  if (next && !next.ended && !tale && walkedM - cur.idleFrom >= AUTO_BEGIN_M) {
    tale = open(next, { ...s, walkedM, clockMs }, localDay(at), point);
  } else if (next && !next.ended && tale && !tale.current && point) {
    // A fixed place within reach deals its own card, early; otherwise the deck, at its pace.
    const day = localDay(at);
    const cell = cellAt(point);
    const site = anchorWithin(next, day, point, taleAnchorSites());
    const where: Where | null =
      site && anchorDue(tale, clockMs, walkedM) ? { anchor: { site, day } }
      : encounterDue(tale, clockMs, walkedM, calm) ? { terrain: terrainAt(cell).kind }
      : null;
    if (where) {
      const step = drawEncounter(tale, next, routeKey(day, cell), clockMs, walkedM, doom, Math.random, where);
      tale = step.tale;
      next = step.adventurer;
    }
  }
  return { ...cur, adventurer: next, saved: { tale, walkedM, prevDistanceM: distanceM, clockMs, prevAt: at } };
}

/**
 * "Simuloi seuraavaan korttiin" (Infinite 2026-12-02): the wait skipped, the card dealt as
 * if it were due — a landmark within reach still deals its own. The pace starts again
 * from here, so the card after comes at the usual distance.
 */
export function drawNow(cur: Story, point: LatLng | null, at: number, doom: number): Story {
  const a = cur.adventurer, s = cur.saved, tale = s.tale;
  if (!a || a.ended) return cur;
  if (!tale) return { ...cur, saved: { ...s, tale: open(a, s, localDay(at), point) } };
  if (tale.current) return cur;
  const day = localDay(at);
  const cell = point ? cellAt(point) : null;
  const site = point ? anchorWithin(a, day, point, taleAnchorSites()) : null;
  const where: Where = site ? { anchor: { site, day } } : cell ? { terrain: terrainAt(cell).kind } : {};
  const step = drawEncounter(tale, a, cell ? routeKey(day, cell) : `${day}:here`, s.clockMs, s.walkedM, doom, Math.random, where);
  return { ...cur, adventurer: step.adventurer, saved: { ...s, tale: step.tale } };
}

export function useTale({ distanceM, at, point, sound, vibration, calm = false, ns = '' }: UseTaleInput): TaleApi {
  const [story, setStory] = useState<Story>(() => {
    const a = loadAdventurer(ns);
    const saved = loadTale(distanceM, at, ns);
    return { adventurer: a ? rest(a, localDay(Date.now())) : null, saved, ending: null, idleFrom: saved.walkedM };
  });
  // The season's Doom ramps the hard cards (SEASON4-RULES §7); 0 until the Worker answers.
  const [doom, setDoom] = useState(0);
  const here = useRef({ at, point });
  here.current = { at, point };

  useEffect(() => {
    let live = true;
    void seasonOnce().then((s) => {
      if (live && s?.phase === 'open') setDoom(s.doom);
    });
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => saveAdventurer(story.adventurer, ns), [story.adventurer, ns]);
  useEffect(() => saveTale(story.saved, ns), [story.saved, ns]);

  useEffect(() => {
    setStory((cur) => advance(cur, { distanceM, at, point, calm, doom }));
  }, [distanceM, at, point, calm, doom]);

  // A card arrived, or a tale began by itself: buzz once. A tale begun by a tap stays quiet.
  const tapped = useRef(false);
  const tale = story.saved.tale;
  const beat = `${tale?.id ?? ''}:${tale?.encounters ?? 0}`;
  const lastBeat = useRef(beat);
  useEffect(() => {
    if (beat === lastBeat.current) return;
    lastBeat.current = beat;
    if (tale && !tapped.current) cue(sound, vibration);
    tapped.current = false;
  }, [beat, tale, sound, vibration]);

  const apply = useCallback((f: (t: TaleState, a: Adventurer) => { tale: TaleState; adventurer: Adventurer }) => {
    setStory((cur) => {
      if (!cur.adventurer || !cur.saved.tale) return cur;
      const step = f(cur.saved.tale, cur.adventurer);
      return { ...cur, adventurer: step.adventurer, saved: { ...cur.saved, tale: step.tale } };
    });
  }, []);

  const begin = useCallback(() => {
    unlockAudio();
    tapped.current = true;
    const { at: t, point: p } = here.current;
    setStory((cur) => {
      const a = cur.adventurer;
      if (!a || a.ended || cur.saved.tale) return cur;
      return { ...cur, saved: { ...cur.saved, tale: open(a, cur.saved, localDay(t), p) } };
    });
  }, []);

  const end = useCallback(() => {
    setStory((cur) => {
      const a = cur.adventurer;
      if (!a || !cur.saved.tale) return cur;
      const e = endTale(cur.saved.tale, a, Math.random);
      return { adventurer: e.adventurer, ending: e, saved: { ...cur.saved, tale: null }, idleFrom: cur.saved.walkedM };
    });
  }, []);

  return {
    adventurer: story.adventurer,
    tale,
    ending: story.ending,
    walkedM: story.saved.walkedM,
    clockMs: story.saved.clockMs,
    next: () => {
      unlockAudio();
      const { at: t, point: p } = here.current;
      setStory((cur) => drawNow(cur, p, t, doom));
    },
    // Choosing a calling is the start of the story: the first tale opens with it.
    create: (name, cls) => {
      unlockAudio();
      tapped.current = true;
      const { at: t, point: p } = here.current;
      setStory((cur) => {
        const a = createAdventurer(name, cls, localDay(Date.now()));
        return { ...cur, adventurer: a, ending: null, saved: { ...cur.saved, tale: open(a, cur.saved, localDay(t), p) } };
      });
    },
    begin,
    choose: (index, extras) => apply((t, a) => choose(t, a, index, extras, Math.random)),
    reroll: () => apply((t, a) => rerollWithClue(t, a, Math.random)),
    ability: () => apply((t, a) => crossReference(t, a, Math.random)),
    accept: () => apply((t, a) => acceptRoll(t, a, Math.random)),
    press: () => apply((t, a) => pressOn(t, a, Math.random)),
    walkOn: () => apply((t, a) => ({ tale: dismiss(t), adventurer: a })),
    end,
    closeEnding: () => setStory((cur) => ({ ...cur, ending: null })),
    newAdventurer: () => setStory((cur) => ({ ...cur, adventurer: null, ending: null, saved: { ...cur.saved, tale: null }, idleFrom: cur.saved.walkedM })),
  };
}
