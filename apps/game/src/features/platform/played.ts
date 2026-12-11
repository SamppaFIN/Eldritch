/**
 * Which game module this device plays (BRDC-PLAT-001).
 *
 * The player's own pick, kept in `es3:play-module`, wins. `?season=1`…`4` sets it from a
 * link, so a tester can be sent straight into a season. Without a pick the live season
 * decides, as it always did (`useTaleOn`). Changing the pick reloads the page: every
 * layer reads the module once, at boot, and nothing has to unmount half a game.
 */
import { load, moduleFromQuery, moduleById, remove, saveNow, type GameModule } from '@es3/core';

const PICK = 'play-module';

const search = () => (typeof location === 'undefined' ? '' : location.search);

/** The pick, after reading `?season=` once; `null` when the live season decides. */
export function pickedModule(q: string = search()): GameModule | undefined {
  const asked = moduleFromQuery(q);
  if (asked) saveNow(PICK, asked.id);
  return moduleById(load<string | null>(PICK, null));
}

/** Play `id` from now on, or hand the choice back to the live season (`null`). */
export function pickModule(id: string | null): void {
  if (id) saveNow(PICK, id);
  else remove(PICK);
  if (typeof location !== 'undefined') {
    const url = new URL(location.href);
    url.searchParams.delete('season');
    url.searchParams.delete('s4');
    location.replace(url.toString());
  }
}
