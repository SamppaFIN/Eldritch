/**
 * The game as an Android app (BRDC-APK-002): the same web build in a native shell, with a
 * foreground service that keeps the walk's GPS running in the pocket. Built and signed in
 * GitHub Actions (`.github/workflows/apk.yml`); no Play Store (`claude.md` §Distribution).
 */
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'fi.samppafin.eldritch',
  appName: 'Eldritch Sanctuary',
  webDir: 'dist',
  android: {
    // Keeps location updates coming after five minutes in the background (background-geolocation #89).
    useLegacyBridge: true,
  },
};

export default config;
