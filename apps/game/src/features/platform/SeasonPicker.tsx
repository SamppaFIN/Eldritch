/**
 * The season in play, when it is not the live one (BRDC-PLAT-001, BRDC-PLAT-002).
 *
 * Seasons 1–3 are at rest (Infinite 2026-12-26: *"piilottaa seasonit 1-3 tai laittaa
 * ei-aktiiviseksi"*): Settings no longer offers them, so one stray tap cannot swap the game.
 * Their code and saves stay, and `?season=1`…`3` still opens them; whoever is in one finds
 * the way back here. In Season 4 there is nothing to show.
 */
import type { ReactNode } from 'react';
import { MODULES } from '@es3/core';
import { pickModule } from './played.js';
import { usePlayedModule } from './usePlayedModule.js';
import './season-picker.css';

export function SeasonPicker(): ReactNode {
  const playing = usePlayedModule();
  const now = MODULES[MODULES.length - 1]!;
  if (playing.ruleset === now.ruleset) return null;
  return (
    <div className="settings__group season-picker">
      <p className="settings__group-label">Season {playing.n} · {playing.name}</p>
      <p className="settings__link-sub">An older season, at rest: {playing.played}. It keeps its own save.</p>
      <button type="button" className="season-picker__live" onClick={() => pickModule(now.id)}>
        Play Season {now.n} · {now.name}
      </button>
    </div>
  );
}
