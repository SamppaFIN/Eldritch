/**
 * The hex's actions in one row at the top of its card (BRDC-DETAIL-003). A press acts; a
 * section toggles open under the row.
 *
 * Every action shows at once: the "More" fold (BRDC-UX-005) hid the rest behind a press
 * nobody needed (Infinite 2026-10-19: *"more napit on jotenkin turhia"*). Why a press is
 * grey is said under that press, not in a line between the buttons that names no one.
 */
import { RitualButton } from '@es3/ui';
import type { ActionId, CellAction } from './hexActions.js';

export interface CellActionsProps {
  actions: readonly CellAction[];
  open: ActionId | null;
  onPress: (id: ActionId) => void;
  /** After-the-fact refusals (a ward or an expansion that did not go through), by the press. */
  status?: Partial<Record<ActionId, string>>;
}

export function CellActions({ actions, open, onPress, status = {} }: CellActionsProps) {
  if (actions.length === 0 && Object.keys(status).length === 0) return null;
  // A refusal for a press this hex no longer offers still has to be said somewhere.
  const stray = Object.entries(status)
    .filter(([id]) => !actions.some((a) => a.id === id))
    .map(([, why]) => why);

  return (
    <div className="cell-actions" role="group" aria-label="Actions on this hex">
      {actions.length > 0 ? (
        <div className="cell-actions__row">
          {actions.map((a) => {
            const why = status[a.id] ?? a.why;
            return (
              <div key={a.id} className="cell-actions__item">
                <RitualButton
                  variant={a.opens ? 'ghost' : 'primary'}
                  className={`cell-actions__btn cell-actions__btn--${a.id}`}
                  disabled={a.disabled}
                  aria-expanded={a.opens ? open === a.id : undefined}
                  onClick={() => onPress(a.id)}
                >
                  {a.label}
                </RitualButton>
                {why ? (
                  <p className="cell-panel__why" role="status">
                    {why}
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      ) : null}
      {stray.length > 0 ? (
        <p className="cell-panel__why" role="status">
          {stray.join(' ')}
        </p>
      ) : null}
    </div>
  );
}
