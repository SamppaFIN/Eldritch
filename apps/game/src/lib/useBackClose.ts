/**
 * The phone's back button closes what is open, instead of leaving the game or doing
 * nothing (issue #15: *"Takaisin-painike jumiutuu / ei toimi"*).
 *
 * While `open`, one history entry is ours. Back pops it and calls `onClose`; closing with
 * the on-screen button removes it again, so the history never fills up with dead entries.
 * Overlays stack: each owns its own entry, and back closes the newest.
 */
import { useEffect, useRef } from 'react';

let depth = 0;

export function useBackClose(open: boolean, onClose: () => void): void {
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (!open || typeof window === 'undefined') return;
    depth += 1;
    const mine = depth;
    let popped = false;
    window.history.pushState({ es3Overlay: mine }, '');
    const onPop = () => {
      // Only the newest overlay answers a back.
      if (depth !== mine) return;
      popped = true;
      close.current();
    };
    window.addEventListener('popstate', onPop);
    return () => {
      window.removeEventListener('popstate', onPop);
      depth -= 1;
      // Closed on screen: take our entry back off, so back does not hit a dead one.
      if (!popped && (window.history.state as { es3Overlay?: number } | null)?.es3Overlay === mine) window.history.back();
    };
  }, [open]);
}
