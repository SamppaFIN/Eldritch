/**
 * Ele on the card in front (BRDC-UI2030-002): in a card's second beat, swipe ← for the steady
 * way and → for the bold; on an outcome, swipe either way to walk on; draw a circle to have the
 * card read aloud. Strokes that start on a button, a link or a field are left to them.
 */
import { useEffect, useRef } from 'react';
import type { TaleState } from '@es3/core';
import { readStroke, type Pt } from './gestures.js';
import { passage, say } from '../sound/narrator.js';

export interface CardMoves {
  follow: (index: number) => void;
  walkOn: () => void;
}

export function useCardGestures(tale: TaleState | null, moves: CardMoves): void {
  const live = useRef({ tale, moves });
  live.current = { tale, moves };
  useEffect(() => {
    let pts: Pt[] | null = null;
    const down = (e: PointerEvent) => {
      const el = e.target as Element | null;
      if (e.button > 0 || !el?.closest?.('.tale-sheet') || el.closest('button, a, input, textarea, select, label')) return;
      pts = [{ x: e.clientX, y: e.clientY, t: e.timeStamp }];
    };
    const move = (e: PointerEvent) => {
      if (pts) pts.push({ x: e.clientX, y: e.clientY, t: e.timeStamp });
    };
    const up = () => {
      const stroke = pts;
      pts = null;
      if (!stroke) return;
      const g = readStroke(stroke);
      const { tale: t, moves: m } = live.current;
      const p = t?.current;
      if (!g || !p) return;
      const buzz = () => navigator.vibrate?.(20);
      if (g === 'circle') {
        buzz();
        say(passage(t));
      } else if (p.phase === 'then') {
        buzz();
        m.follow(g === 'left' ? 0 : 1);
      } else if (p.phase === 'result' && !t.offer) {
        buzz();
        m.walkOn();
      }
    };
    addEventListener('pointerdown', down);
    addEventListener('pointermove', move);
    addEventListener('pointerup', up);
    const cancel = () => {
      pts = null;
    };
    addEventListener('pointercancel', cancel);
    return () => {
      removeEventListener('pointerdown', down);
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', up);
      removeEventListener('pointercancel', cancel);
    };
  }, []);
}
