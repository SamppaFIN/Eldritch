/**
 * Choose the season to play (BRDC-PLAT-001): Seasons 1–4 on the one engine, side by side,
 * so anyone can try the game as it was in each. The live season is the default; a pick
 * holds until it is changed back. A change reloads the game.
 */
import type { ReactNode } from 'react';
import { MODULES } from '@es3/core';
import { pickModule, pickedModule } from './played.js';
import { usePlayedModule } from './usePlayedModule.js';
import './season-picker.css';

export function SeasonPicker(): ReactNode {
  const playing = usePlayedModule();
  const own = pickedModule('');
  return (
    <div className="settings__group season-picker">
      <p className="settings__group-label">Season</p>
      <div className="season-picker__list" role="radiogroup" aria-label="Season to play">
        {MODULES.map((m) => {
          const on = m.id === playing.id;
          return (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={on}
              className="season-picker__item"
              onClick={() => (on ? undefined : pickModule(m.id))}
            >
              <span className="season-picker__n">{m.n}</span>
              <span className="season-picker__text">
                <strong>{m.name}</strong>
                <span>{m.tagline}</span>
                <small>{m.played}</small>
              </span>
            </button>
          );
        })}
      </div>
      {own ? (
        <button type="button" className="season-picker__live" onClick={() => pickModule(null)}>
          Back to the live season
        </button>
      ) : null}
    </div>
  );
}
