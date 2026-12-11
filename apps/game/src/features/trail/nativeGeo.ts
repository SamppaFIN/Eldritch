/**
 * The walk in the pocket (BRDC-APK-002): inside the Android app, positions come from a
 * foreground service that keeps running with the screen locked, under a notification that
 * says so. In the browser this file does nothing — `isNative()` is false and the web watch
 * in `usePositionSource` carries on as before.
 */
import { Capacitor, registerPlugin } from '@capacitor/core';
import type { BackgroundGeolocationPlugin } from '@capacitor-community/background-geolocation';

const BackgroundGeolocation = registerPlugin<BackgroundGeolocationPlugin>('BackgroundGeolocation');

export const isNative = (): boolean => Capacitor.isNativePlatform();

export interface NativeFix {
  lat: number;
  lng: number;
  accuracy: number;
  t: number;
}

/** Watch the native GPS; returns the stop. Errors say whether the walker refused or the sensor is quiet. */
export function watchNative(onFix: (f: NativeFix) => void, onError: (why: 'denied' | 'unavailable') => void): () => void {
  let id: string | null = null;
  let stopped = false;
  void BackgroundGeolocation.addWatcher(
    {
      backgroundTitle: 'Eldritch Sanctuary listens to your steps',
      backgroundMessage: 'The walk goes on in your pocket. Cards stack until you look.',
      requestPermissions: true,
      stale: false,
      distanceFilter: 5,
    },
    (loc, err) => {
      if (err) return onError(err.code === 'NOT_AUTHORIZED' ? 'denied' : 'unavailable');
      if (loc) onFix({ lat: loc.latitude, lng: loc.longitude, accuracy: loc.accuracy, t: loc.time ?? Date.now() });
    },
  ).then((w) => {
    id = w;
    if (stopped) void BackgroundGeolocation.removeWatcher({ id: w });
  });
  return () => {
    stopped = true;
    if (id) void BackgroundGeolocation.removeWatcher({ id });
  };
}
