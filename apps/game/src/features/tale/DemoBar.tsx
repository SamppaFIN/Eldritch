/**
 * The demo walk's own controls: how far, how fast, pause, again, out (BRDC-FAST-001).
 */
import type { DemoWalk } from './useDemoWalk.js';
import { Liquid } from './parts.js';

const km = (m: number) => (m / 1000).toLocaleString('en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export interface DemoBarProps {
  walk: DemoWalk;
  onAgain: () => void;
  onExit: () => void;
}

export function DemoBar({ walk, onAgain, onExit }: DemoBarProps) {
  return (
    <div className="tale-demo" role="group" aria-label="Demo walk">
      <p className="tale-demo__where" aria-live="polite">
        <span className="tale-demo__dot" aria-hidden="true" />
        Demo · {km(walk.distanceM)} / {km(walk.totalM)} km{walk.done ? ' · walked' : ''}
      </p>
      <div className="tale-demo__do">
        {walk.done ? (
          <Liquid small onClick={onAgain}>Walk it again</Liquid>
        ) : (
          <>
            <Liquid small metal="steel" onClick={walk.togglePause} aria-pressed={walk.paused}>{walk.paused ? 'Walk' : 'Pause'}</Liquid>
            <Liquid small metal="steel" onClick={walk.faster} aria-label={`Speed ×${walk.speed}, tap for the next`}>×{walk.speed}</Liquid>
          </>
        )}
        <Liquid small metal="steel" onClick={onExit}>Exit demo</Liquid>
      </div>
    </div>
  );
}
