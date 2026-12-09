/**
 * A one-time note for a mechanic met for the first time (BRDC-ONBOARD-008), folded to one
 * line so it never pushes the ways down (BRDC-FAST-002, play-test v0.21.1 finding 6).
 */
import { useFirstTime } from './useFirstTime.js';

export function FirstTip({ id, short, children }: { id: string; short: string; children: string }) {
  return useFirstTime(id) ? (
    <details className="tale-new">
      <summary><strong>New:</strong> {short} <span className="tale-new__more">more</span></summary>
      {children}
    </details>
  ) : null;
}
