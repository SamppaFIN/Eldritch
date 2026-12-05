/**
 * Is the card game the game? (BRDC-RULESET-001)
 *
 * Yes when the shared season is played by cards, or on a device that asked for the preview
 * (`?s4`). The last season heard is remembered, so a Season 4 phone opens straight into the
 * tale instead of flashing Season 3 while the Worker answers.
 */
import { useEffect, useState } from 'react';
import { load, rulesetOf, saveNow } from '@es3/core';
import { seasonOnce } from '../../data/season.js';
import { previewOn } from './taleStore.js';

const KEY = 'season-ruleset';

export function useTaleOn(): boolean {
  const [preview] = useState(previewOn);
  const [cards, setCards] = useState(() => load<string>(KEY, 'civ') === 'cards');
  useEffect(() => {
    let live = true;
    void seasonOnce().then((s) => {
      if (!live || !s) return;
      const rules = rulesetOf(s);
      saveNow(KEY, rules);
      setCards(rules === 'cards');
    });
    return () => {
      live = false;
    };
  }, []);
  return preview || cards;
}
