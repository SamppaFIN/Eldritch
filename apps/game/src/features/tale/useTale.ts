/**
 * One walk, one tale — the hook between the trail and the card engine (BRDC-FAST-001).
 *
 * The tale's clock is the trail's own: the latest accepted fix's time and the run's
 * accepted distance. A phone in a pocket and a route played back at ×60 both drive it,
 * and standing still never brings a card, because no fix is accepted.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  acceptRoll, addSteps, beginTale, cellAt, choose, createAdventurer, crossReference, dismiss, drawEncounter, encounterDue, endTale,
  pressOn, rerollWithClue, rest, toneZone,
} from '@es3/core';
import type { Adventurer, ClassId, Ending, Extras, LatLng, TaleState } from '@es3/core';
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
  const ref = useRef({ adventurer, saved });
  ref.current = { adventurer, saved };

  useEffect(() => saveAdventurer(adventurer), [adventurer]);
  useEffect(() => saveTale(saved), [saved]);

  // Every accepted metre is a step for the purse, and the pace decides when a card is due.
  useEffect(() => {
    const { adventurer: a, saved: s } = ref.current;
    const delta = walkedDelta(s.prevDistanceM, distanceM);
    if (s.prevDistanceM === distanceM && s.prevAt === at) return;
    const walkedM = s.walkedM + delta;
    const clockMs = s.clockMs + clockDelta(s.prevAt, at);
    let next = a && delta > 0 ? addSteps(a, delta) : a;
    let tale = s.tale;
    if (next && !next.ended && tale && !tale.current && point && encounterDue(tale, clockMs, walkedM, calm)) {
      const step = drawEncounter(tale, next, cellAt(point), clockMs, walkedM, 0, Math.random);
      tale = step.tale;
      next = step.adventurer;
      cue(sound, vibration);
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
