/**
 * Tila OS, phase A (BRDC-UI2030-001): the screen notices the walk and says why.
 *
 * - **Kiertorata:** of everything circling the tale — the stack, the act, the Shadow, the
 *   last monster — only the one thing that needs you now is said, in the walk bar.
 * - **Ympäristö:** the light follows the evening. The sun's height where you stand turns the
 *   screen to dusk or night: dimmer, warmer, no blue. A chip says why.
 *
 * Infinite 2026-12-11: *"nyt sit vikoilla krediiteillä UI/UX tuota tila OS kohti"*.
 *
 * Pure.
 */
import { taleShadowThreshold, type TaleState } from '@es3/core';

export type Light = 'day' | 'dusk' | 'night';

const RAD = Math.PI / 180;

/** The sun's height above the horizon in degrees (NOAA's short form, good to about a degree). */
export function sunElevation(now: number, lat: number, lng: number): number {
  const d = now / 86_400_000 - 10_957.5; // days since J2000
  const g = (357.529 + 0.98560028 * d) * RAD;
  const q = 280.459 + 0.98564736 * d;
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD;
  const e = (23.439 - 0.00000036 * d) * RAD;
  const dec = Math.asin(Math.sin(e) * Math.sin(L));
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L));
  const gmst = (18.697374558 + 24.06570982441908 * d) % 24;
  const ha = ((gmst * 15 + lng) * RAD - ra);
  const alt = Math.asin(Math.sin(lat * RAD) * Math.sin(dec) + Math.cos(lat * RAD) * Math.cos(dec) * Math.cos(ha));
  return alt / RAD;
}

/** Day above 6°, dusk down to −6° (civil twilight), night below. */
export const lightOf = (elevation: number): Light => (elevation > 6 ? 'day' : elevation > -6 ? 'dusk' : 'night');

export const LIGHT_WHY: Readonly<Record<Light, string>> = {
  day: 'Daylight: full colour and contrast.',
  dusk: 'Dusk where you walk: the screen turns warmer.',
  night: 'Night where you walk: dimmer and warmer, no blue, easy on the eyes.',
};

/** The one thing the walk asks of you now, or `null` when it asks nothing. */
export function needsYou(t: TaleState | null, stacked: number): string | null {
  if (!t) return null;
  const shadowAt = taleShadowThreshold(t);
  if (stacked > 0) return `${stacked} card${stacked === 1 ? '' : 's'} wait${stacked === 1 ? 's' : ''} for you`;
  if (t.offer) return 'A reward waits to be chosen';
  if (t.bossBeaten) return 'The tale is won — walk on freely';
  if (shadowAt - t.shadow === 1) return 'The Shadow is one from rising: careful choices';
  return null;
}
