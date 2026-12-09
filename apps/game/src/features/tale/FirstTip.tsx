/** A one-time note for a mechanic met for the first time (BRDC-ONBOARD-008). */
import { useFirstTime } from './useFirstTime.js';

export function FirstTip({ id, children }: { id: string; children: string }) {
  return useFirstTime(id) ? <p className="tale-new"><strong>New:</strong> {children}</p> : null;
}
