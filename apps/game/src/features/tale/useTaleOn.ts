/**
 * Is the card game the game? (BRDC-RULESET-001)
 *
 * Yes, unless the shared season says outright that it is played by the realm (`ruleset:
 * 'civ'`). Season 4 is the game for everyone (Infinite 2026-12-05: *"kaikilla se alkaa
 * alusta näillä uuden seasonin säännöillä"*; issue #16: a fresh session still opened on
 * Season 3's sealed "It Has Risen"). Seasons 1–3 carry no ruleset and the live Worker still
 * serves the sealed Season 3 until it is reset, so a missing ruleset means cards.
 */
import { useEffect, useState } from 'react';
import { load, saveNow } from '@es3/core';
import { seasonOnce } from '../../data/season.js';
import { previewOn } from './taleStore.js';
import { pickedModule } from '../platform/played.js';

const KEY = 'season-ruleset';
/** What a device that has heard no season plays: cards, but the realm in the e2e build (`.env.e2e`). */
const DEFAULT: string = import.meta.env['VITE_DEFAULT_RULESET'] ?? 'cards';

export function useTaleOn(): boolean {
  // A season the player picked on the platform wins over the live one (BRDC-PLAT-001).
  const [picked] = useState(() => pickedModule());
  const [preview] = useState(previewOn);
  const [cards, setCards] = useState(() => load<string>(KEY, DEFAULT) !== 'civ');
  useEffect(() => {
    let live = true;
    void seasonOnce().then((s) => {
      if (!live || !s) return;
      const rules = s.ruleset ?? DEFAULT;
      saveNow(KEY, rules);
      setCards(rules === 'cards');
    });
    return () => {
      live = false;
    };
  }, []);
  if (picked) return picked.ruleset === 'cards';
  return preview || cards;
}
