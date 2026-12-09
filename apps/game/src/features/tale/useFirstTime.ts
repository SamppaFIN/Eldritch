/**
 * A new mechanic is introduced the first time it is met, not all at once (BRDC-ONBOARD-008,
 * issue #26). True for the whole mount on which it was first seen, then never again.
 */
import { useState } from 'react';
import { load, saveNow } from '@es3/core';

export function useFirstTime(key: string, when = true): boolean {
  const [first] = useState(() => {
    if (!when) return false;
    const seen = load<boolean>(`tip:${key}`, false);
    if (!seen) saveNow(`tip:${key}`, true);
    return !seen;
  });
  return first;
}
