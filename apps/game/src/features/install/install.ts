/**
 * How the game is played on this device (Infinite 2026-12-11: *"Käyttäjä saa valita onko
 * selain, pwa vai apk"*): in the browser, installed as a web app (PWA), or as the Android
 * app (APK, from GitHub's releases — BRDC-APK-002).
 *
 * The browser offers a web-app install once, early, as `beforeinstallprompt`; it is caught
 * here at boot and kept until the player asks for it. Safari has no such prompt: there the
 * way is Share → Add to Home Screen, and the menu says so.
 */
import { isNative } from '../trail/nativeGeo.js';

export type Mode = 'browser' | 'pwa' | 'apk';

/** The latest APK, built on every release (`.github/workflows/apk.yml`). */
export const APK_URL = 'https://github.com/SamppaFIN/Eldritch/releases/download/apk-latest/eldritch-sanctuary.apk';

interface InstallPrompt extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let deferred: InstallPrompt | null = null;
const listeners = new Set<() => void>();

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e as InstallPrompt;
    listeners.forEach((f) => f());
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    listeners.forEach((f) => f());
  });
}

/** How this copy of the game is running now. */
export function modeNow(): Mode {
  if (isNative()) return 'apk';
  if (typeof window !== 'undefined' && (window.matchMedia?.('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone)) return 'pwa';
  return 'browser';
}

export const canPrompt = (): boolean => deferred !== null;

export const onPromptChange = (f: () => void): (() => void) => {
  listeners.add(f);
  return () => listeners.delete(f);
};

/** Ask the browser to install the web app; `false` when it has no prompt to give. */
export async function installPwa(): Promise<boolean> {
  const d = deferred;
  if (!d) return false;
  await d.prompt();
  const { outcome } = await d.userChoice;
  if (outcome === 'accepted') deferred = null;
  listeners.forEach((f) => f());
  return outcome === 'accepted';
}

/** Android phones can take the APK; others are offered the web app. */
export const isAndroid = (): boolean => typeof navigator !== 'undefined' && /android/i.test(navigator.userAgent);

/** iPhones and iPads have no app of ours: only Safari, or the web app on the home screen (BRDC-IOS-001). An iPad says it is a Mac, with fingers. */
export const isIphone = (): boolean =>
  typeof navigator !== 'undefined' && (/iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1));
