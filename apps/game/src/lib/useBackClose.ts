/**
 * The phone's back button closes what is open, instead of leaving the game or doing
 * nothing (issue #15: *"Takaisin-painike jumiutuu / ei toimi"*).
 *
 * One history entry guards every open overlay together. Back pops it: the newest overlay
 * closes, and if others are still open the guard goes back up. When the last overlay closes
 * on screen, the guard is taken off — a tick later, so an overlay opening from another (the
 * Guide from the menu) keeps it, and a back never walks out of the game by mistake.
 */
import { useEffect, useRef } from 'react';

interface Entry {
  close: () => void;
}

const stack: Entry[] = [];
let guard = false;
let skip = 0;
let listening = false;

function raise(): void {
  if (guard) return;
  window.history.pushState({ es3Overlay: true }, '');
  guard = true;
}

function onPop(): void {
  if (skip > 0) {
    skip -= 1;
    return;
  }
  guard = false;
  stack.pop()?.close();
  if (stack.length) raise();
}

export function useBackClose(open: boolean, onClose: () => void): void {
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (!open || typeof window === 'undefined') return;
    if (!listening) {
      window.addEventListener('popstate', onPop);
      listening = true;
    }
    const entry: Entry = { close: () => close.current() };
    stack.push(entry);
    raise();
    return () => {
      const i = stack.indexOf(entry);
      if (i < 0) return; // closed by back: the guard is already gone
      stack.splice(i, 1);
      setTimeout(() => {
        if (stack.length || !guard) return;
        guard = false;
        skip += 1;
        window.history.back();
      }, 0);
    };
  }, [open]);
}
