/**
 * The game module in play, and whether it has a feature (BRDC-PLAT-001).
 *
 * The pick if there is one; otherwise the live season's newest module for its ruleset
 * (`useTaleOn`). A component that belongs to one season asks `useFeature('citizens')`
 * instead of knowing season numbers.
 */
import { useState } from 'react';
import { hasFeature, playedModule, type Feature, type GameModule } from '@es3/core';
import { useTaleOn } from '../tale/useTaleOn.js';
import { pickedModule } from './played.js';

export function usePlayedModule(): GameModule {
  const cards = useTaleOn();
  const [picked] = useState(() => pickedModule());
  return playedModule(picked?.id, cards ? 'cards' : 'civ');
}

export const useFeature = (f: Feature): boolean => hasFeature(usePlayedModule(), f);
