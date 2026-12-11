/**
 * Where positions come from.
 *
 * Two sources behind one shape: the device, and — in dev builds only — the keyboard.
 * A territory game cannot be developed if every change costs a walk around the block,
 * but the simulated source must never reach a player, so it is compiled out.
 */
import { takeFix } from './gpsPace.js';
import { isNative, watchNative } from './nativeGeo.js';
import { useCallback, useEffect, useRef, useState } from 'react';
import { destination } from '@es3/core';
import type { LatLng, TrailPoint } from '@es3/core';

/** `playback` is a walked route played back (BRDC-SIM-002, `useWalkSource`). */
export type PositionSource = 'device' | 'simulated' | 'playback';

export type GeoStatus =
  | 'idle'
  | 'pending'
  /** Fixes are arriving. */
  | 'tracking'
  /** The player said no. A decision, not a fault. */
  | 'denied'
  /** No sensor, or the browser will not give us one. */
  | 'unavailable'
  /** Permission is fine but no fix has arrived — indoors, tunnel, cold start. */
  | 'searching';

export interface PositionState {
  point: TrailPoint | null;
  status: GeoStatus;
  source: PositionSource;
}

/** Walking pace, applied per keypress-step in the simulated source. */
const SIM_STEP_M = 8;
const SIM_TICK_MS = 5_000;

export interface UsePositionSourceOptions {
  enabled: boolean;
  /** Start position for the simulated source. */
  origin: LatLng;
  /** Dev only. Ignored entirely in a production build. */
  simulate?: boolean;
}

export function usePositionSource({
  enabled,
  origin,
  simulate = false,
}: UsePositionSourceOptions): PositionState {
  const [state, setState] = useState<PositionState>({
    point: null,
    status: 'idle',
    source: 'device',
  });

  const useSim = import.meta.env.DEV && simulate;

  /* --- Device ----------------------------------------------------------- */

  useEffect(() => {
    if (!enabled || useSim) return;

    // Inside the Android app: the foreground service, which keeps going in the pocket (BRDC-APK-002).
    if (isNative()) {
      setState((st) => ({ ...st, status: 'pending', source: 'device' }));
      return watchNative(
        (f) => {
          if (!takeFix(Date.now(), { lat: f.lat, lng: f.lng, accuracy: f.accuracy })) return;
          setState({ point: { lat: f.lat, lng: f.lng, t: f.t, accuracy: f.accuracy }, status: 'tracking', source: 'device' });
        },
        (why) => setState((prev) => (why === 'denied' ? { point: null, status: 'denied', source: 'device' } : { ...prev, status: 'unavailable' })),
      );
    }

    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setState({ point: null, status: 'unavailable', source: 'device' });
      return;
    }

    setState((s) => ({ ...s, status: 'pending', source: 'device' }));

    // A fix can take half a minute on a cold start under trees. The HUD says
    // "searching" rather than leaving the player looking at a still screen —
    // v2 showed nothing here and people concluded the game had frozen.
    const searching = setTimeout(() => {
      setState((s) => (s.status === 'pending' ? { ...s, status: 'searching' } : s));
    }, 4_000);

    const id = navigator.geolocation.watchPosition(
      (pos) => {
        // iOS fires about once a second; a fix that says nothing new waits 3 s (`gpsPace.ts`).
        if (!takeFix(Date.now(), { lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy })) return;
        setState({
          point: {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            t: pos.timestamp,
            accuracy: pos.coords.accuracy,
          },
          status: 'tracking',
          source: 'device',
        });
      },
      (err) => {
        /*
         * A TIMEOUT is not a fault (BRDC-GEO-001). It means "no fix yet" — indoors, in a
         * tunnel, on a cold start — and the watch is still running, so one may well
         * arrive. Reporting it as `unavailable` told the player their phone had no
         * location sensor, and threw away the last good point along with it. Both are
         * wrong, and together they are the shape of the iPhone bug: a device that was
         * merely slow looked broken and stayed broken on screen.
         */
        if (err.code === err.TIMEOUT) {
          setState((prev) => ({ ...prev, status: 'searching' }));
          return;
        }
        // POSITION_UNAVAILABLE is often a moment, too — the signal drops, the watch carries
        // on. Say so, but keep the last good point: wiping it left the marker where it was
        // and the game unable to say where you are ("Here" flew nowhere). Only a refusal
        // takes the position away.
        if (err.code !== err.PERMISSION_DENIED) {
          setState((prev) => ({ ...prev, status: 'unavailable' }));
          return;
        }
        setState({ point: null, status: 'denied', source: 'device' });
      },
      // maximumAge 0: a cached fix from an hour ago is worse than no fix, because
      // it would be accepted as movement and draw a line the player never walked.
      { enableHighAccuracy: true, timeout: 30_000, maximumAge: 0 },
    );

    return () => {
      clearTimeout(searching);
      navigator.geolocation.clearWatch(id);
    };
  }, [enabled, useSim]);

  /* --- Simulated (dev only) --------------------------------------------- */

  const heading = useRef(0);
  const walking = useRef(false);
  const positionRef = useRef<LatLng>(origin);

  const step = useCallback((bearingDeg: number) => {
    heading.current = bearingDeg;
    walking.current = true;
  }, []);

  useEffect(() => {
    if (!enabled || !useSim) return;

    positionRef.current = origin;
    setState({
      point: { ...origin, t: Date.now(), accuracy: 6 },
      status: 'tracking',
      source: 'simulated',
    });

    const onKey = (e: KeyboardEvent) => {
      const bearing = { w: 0, d: 90, s: 180, a: 270 }[e.key.toLowerCase()];
      if (bearing === undefined) return;
      e.preventDefault();
      step(bearing);
    };
    const onKeyUp = () => {
      walking.current = false;
    };

    // Emitting on the same cadence as MIN_POINT_INTERVAL_MS keeps simulated walks
    // subject to exactly the filtering a real one gets.
    const tick = setInterval(() => {
      if (!walking.current) return;
      positionRef.current = destination(positionRef.current, heading.current, SIM_STEP_M);
      setState({
        point: { ...positionRef.current, t: Date.now(), accuracy: 6 },
        status: 'tracking',
        source: 'simulated',
      });
    }, SIM_TICK_MS);

    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      clearInterval(tick);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [enabled, useSim, origin, step]);

  return state;
}
