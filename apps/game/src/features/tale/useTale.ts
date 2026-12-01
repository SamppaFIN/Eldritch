/**
 * One walk, one tale — the hook between the trail and the card engine (BRDC-FAST-001).
 *
 * The tale's clock is the trail's own: the latest accepted fix's time and the run's
 * accepted distance. A phone in a pocket and a route played back at ×60 both drive it,
 * and standing still never brings a card, because no fix is accepted.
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

export interface UseTaleInput {
  distanceM: number;
  /** The latest accepted fix's time, or the clock. */
  at: number;
  point: LatLng | null;
  sound: boolean;
  vibration: boolean;
  calm?: boolean;
}

export interface TaleApi {
  adventurer: Adventurer | null;
  tale: TaleState | null;
  ending: Ending | null;
  walkedM: number;
  create: (name: string, cls: ClassId) => void;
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

export function useTale({ distanceM, at, point, sound, vibration, calm = false }: UseTaleInput): TaleApi {
  const [adventurer, setAdventurer] = useState<Adventurer | null>(() => {
    const a = loadAdventurer();
    return a ? rest(a, localDay(Date.now())) : null;
  });
  const [saved, setSaved] = useState<SavedTale>(() => loadTale(distanceM, at));
  const [ending, setEnding] = useState<Ending | null>(null);
  // The season's Doom ramps the hard cards (SEASON4-RULES §7); 0 until the Worker answers.
  const [doom, setDoom] = useState(0);
  const ref = useRef({ adventurer, saved, doom });
  ref.current = { adventurer, saved, doom };

  useEffect(() => {
    let live = true;
    void seasonOnce().then((s) => {
      if (live && s?.phase === 'open') setDoom(s.doom);
    });
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => saveAdventurer(adventurer), [adventurer]);
  useEffect(() => saveTale(saved), [saved]);

  // Every accepted metre is a step for the purse, and the pace decides when a card is due.
  useEffect(() => {
    const { adventurer: a, saved: s, doom: d } = ref.current;
    const delta = walkedDelta(s.prevDistanceM, distanceM);
    if (s.prevDistanceM === distanceM && s.prevAt === at) return;
    const walkedM = s.walkedM + delta;
    const clockMs = s.clockMs + clockDelta(s.prevAt, at);
    let next = a && delta > 0 ? addSteps(a, delta) : a;
    let tale = s.tale;
    if (next && !next.ended && tale && !tale.current && point) {
      // A fixed place within reach deals its own card, early; otherwise the deck, at its pace.
      const day = localDay(at);
      const cell = cellAt(point);
      const site = anchorWithin(next, day, point, taleAnchorSites());
      const where: Where | null =
        site && anchorDue(tale, clockMs, walkedM) ? { anchor: { site, day } }
        : encounterDue(tale, clockMs, walkedM, calm) ? { terrain: terrainAt(cell).kind }
        : null;
      if (where) {
        const step = drawEncounter(tale, next, routeKey(day, cell), clockMs, walkedM, d, Math.random, where);
        tale = step.tale;
        next = step.adventurer;
        cue(sound, vibration);
      }
    }
    setSaved({ tale, walkedM, prevDistanceM: distanceM, clockMs, prevAt: at });
    if (next !== a) setAdventurer(next);
  }, [distanceM, at, point, sound, vibration, calm]);

  const apply = useCallback((f: (t: TaleState, a: Adventurer) => { tale: TaleState; adventurer: Adventurer }) => {
    const { adventurer: a, saved: s } = ref.current;
    if (!a || !s.tale) return;
    const step = f(s.tale, a);
    setSaved({ ...s, tale: step.tale });
    setAdventurer(step.adventurer);
  }, []);

  const begin = useCallback(() => {
    unlockAudio();
    const { adventurer: a, saved: s } = ref.current;
    if (!a || a.ended) return;
    const tale = beginTale({
      cls: a.cls, seed: PREVIEW_SEED, day: localDay(at), zone: point ? toneZone(point.lat) : 'northern',
      fast: true, now: s.clockMs, distanceM: s.walkedM,
    });
    setSaved({ ...s, tale });
  }, [at, point]);

  const end = useCallback(() => {
    const { adventurer: a, saved: s } = ref.current;
    if (!a || !s.tale) return;
    const e = endTale(s.tale, a, Math.random);
    setAdventurer(e.adventurer);
    setEnding(e);
    setSaved({ ...s, tale: null });
  }, []);

  return {
    adventurer,
    tale: saved.tale,
    ending,
    walkedM: saved.walkedM,
    create: (name, cls) => {
      unlockAudio();
      setAdventurer(createAdventurer(name, cls, localDay(Date.now())));
    },
    begin,
    choose: (index, extras) => apply((t, a) => choose(t, a, index, extras, Math.random)),
    reroll: () => apply((t, a) => rerollWithClue(t, a, Math.random)),
    ability: () => apply((t, a) => crossReference(t, a, Math.random)),
    accept: () => apply((t, a) => acceptRoll(t, a, Math.random)),
    press: () => apply((t, a) => pressOn(t, a, Math.random)),
    walkOn: () => apply((t, a) => ({ tale: dismiss(t), adventurer: a })),
    end,
    closeEnding: () => setEnding(null),
    newAdventurer: () => {
      setAdventurer(null);
      setSaved((s) => ({ ...s, tale: null }));
    },
  };
}
