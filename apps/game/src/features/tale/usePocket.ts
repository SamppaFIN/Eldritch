/**
 * Is the phone in the pocket? Set by hand on the walk bar, and on by itself while the
 * screen is off or the game is behind another app (`pocket.ts`). The hand-set switch keeps.
 */
import { useEffect, useState } from 'react';
import { load, saveNow } from '@es3/core';

export function usePocket(): { pocket: boolean; byHand: boolean; toggle: () => void } {
  const [byHand, setByHand] = useState(() => load<boolean>('tale-pocket', false));
  const [hidden, setHidden] = useState(() => typeof document !== 'undefined' && document.visibilityState === 'hidden');
  useEffect(() => {
    const on = () => setHidden(document.visibilityState === 'hidden');
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, []);
  const toggle = () =>
    setByHand((v) => {
      saveNow('tale-pocket', !v);
      return !v;
    });
  return { pocket: byHand || hidden, byHand, toggle };
}
