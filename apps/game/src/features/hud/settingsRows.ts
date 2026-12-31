/**
 * The Settings sheet's toggle rows, by group (Sigil screen 01). Lifted out of
 * `SettingsMenu.tsx` at its line ceiling.
 */
import type { Settings } from './settings.js';

/** The document's groups. The loop toggle went with BRDC-CLAIM-010: a loop now claims on top of stepping. */
export const WALKING: [keyof Settings, string][] = [
  ['sound', 'Sound'],
  ['vibration', 'Vibration'],
  ['showEverything', 'Show everything'],
];

export const CARD_WALKING: [keyof Settings, string][] = [
  ['sound', 'Sound · 432, 528, 963\u00a0Hz'],
  ['music', 'Music · a drone on 432\u00a0Hz'],
  ['narrator', 'Read cards aloud'],
  ['vibration', 'Vibration'],
  ['calmPace', 'Calm pace · 80\u00a0m a card'],
  ['daylight', 'Daylight mode'],
  ['testMode', 'Test mode · free cards, every walk a new day'],
  ['takeCards', 'Test · take a card for 750 steps'],
];

export const MAP: [keyof Settings, string][] = [
  ['buildingIcons', 'Building icons'],
  ['yieldOverlay', 'Yields on the map'],
  ['revealRivals', 'Rival cell detail'],
  ['daylight', 'Daylight mode'],
  ['shareWorld', 'Share your realm'],
];
