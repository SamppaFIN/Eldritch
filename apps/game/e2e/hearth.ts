/**
 * Getting past the Hearth.
 *
 * The game now opens by asking the player to accept the ground they are standing on, and
 * it will not ask until the device has produced several fixes that agree. That is the
 * point of BRDC-HEARTH-001, and it is also a wall across every other spec in this
 * directory: "Begin the Awakening" no longer lands on the map.
 *
 * Playwright emits one position when a watch is registered and then only on change, so
 * the stability window never fills on its own. Nudging the location a metre at a time
 * produces real fixes through the real code path — more honest than lowering the bar the
 * screen exists to hold.
 */
import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';

export interface Coords {
  latitude: number;
  longitude: number;
  accuracy: number;
}

/** About a metre of latitude: well inside the agreement threshold, and not zero. */
const NUDGE = 0.00001;

export async function acceptHearth(page: Page, at: Coords): Promise<void> {
  /*
   * Wait for the screen before moving the player.
   *
   * The first version fired all five nudges the instant "Begin" was clicked — before
   * React had mounted the Hearth and registered its watch. Every one of them was
   * delivered to nobody, the device looked to the game like a single stationary fix, and
   * the button that only appears when the fixes agree never appeared at all.
   */
  await expect(page.getByRole('heading', { name: /^(Your Hearth|Where the tale begins)$/ })).toBeVisible({
    timeout: 15_000,
  });

  /*
   * Eight fixes, spaced. The stability window is four, so this clears it with room —
   * and the spacing is what makes them separate fixes rather than one coalesced move.
   *
   * Not a poll on the button: `isEnabled` waits for the element to attach, and the
   * enabled button does not exist until the fixes have already agreed, so polling it
   * spends a thirty-second timeout on every pass and blows the test budget.
   */
  for (let step = 1; step <= 8; step += 1) {
    await page.context().setGeolocation({ ...at, latitude: at.latitude + step * NUDGE });
    await page.waitForTimeout(250);
  }

  const accept = page.getByRole('button', { name: /^(This ground is mine|Begin the tale here)$/ });
  await expect(accept).toBeEnabled({ timeout: 20_000 });
  await accept.click();

  // Put the player back where the spec thinks they are. The nudges were five metres of
  // scaffolding, and a walk that starts five metres north of its own fixture drifts.
  await page.context().setGeolocation(at);
}

/**
 * Title screen, Hearth, map — the whole opening, in the order a player meets it. There
 * is no mode choice any more (BRDC-MODE-004): a route-mode spec passes `'route'` and gets
 * a save that already carries the mark, the way a route walker from before the change does.
 *
 * `everything` switches on "Show everything" (BRDC-ONBOARD-005) the same way, so every
 * spec written before the Charter opened pages one at a time still finds every tab; the
 * Charter's own spec passes `false` to see what a new player sees.
 */
export async function openMap(
  page: Page,
  at: Coords,
  ready = '.es-player__core',
  mode: 'adventure' | 'route' = 'adventure',
  everything = true,
): Promise<void> {
  if (everything) await showEverything(page);
  if (mode === 'route') {
    await page.addInitScript(() => {
      window.localStorage.setItem('es3:mode', JSON.stringify({ v: 1, d: { mode: 'route' } }));
      const raw = window.localStorage.getItem('es3:settings');
      const env = raw ? (JSON.parse(raw) as { v: number; d: Record<string, unknown> }) : { v: 1, d: {} };
      window.localStorage.setItem('es3:settings', JSON.stringify({ ...env, d: { ...env.d, shareWorld: true } }));
    });
  }
  await page.goto('/');
  await page.getByRole('button', { name: 'Begin the Awakening' }).click();
  await acceptHearth(page, at);
  await expect(page.locator(ready)).toBeVisible({ timeout: 20_000 });
}

/**
 * Merged into whatever settings are there — `enableLoopClosure` writes its own first. The
 * walking sheet opens wide as well (BRDC-HUD-006): the specs before it read the pouch, Lands
 * and the Vigil off the sheet, and a new player's narrow one shows none of them.
 */
async function showEverything(page: Page): Promise<void> {
  await page.addInitScript(() => {
    window.localStorage.setItem('es3:hud-size', 'wide');
    const raw = window.localStorage.getItem('es3:settings');
    const env = raw ? (JSON.parse(raw) as { v: number; d: Record<string, unknown> }) : { v: 1, d: {} };
    window.localStorage.setItem('es3:settings', JSON.stringify({ ...env, d: { ...env.d, showEverything: true } }));
  });
}

/**
 * Switch on loop closure before the app boots — BRDC-CLAIM-009 defaulted it off, so a
 * spec written for "walk a lap, watch it fill" has to ask for it explicitly, the same
 * way a player would from the ☰ Menu. Call before `openMap`/`page.goto`, once per page:
 * `addInitScript` re-runs on every navigation that page makes afterwards, reload included.
 */
export async function enableLoopClosure(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const envelope = { v: 1, d: { sound: true, vibration: true, loopClosure: true } };
    window.localStorage.setItem('es3:settings', JSON.stringify(envelope));
  });
}

/** Season 4's welcome: three short pages for a new walker, one after a story told (BRDC-ONBOARD-010). */
export async function wakeUp(page: Page): Promise<void> {
  await expect(page.getByRole('heading', { name: /^Welcome, / })).toBeVisible();
  const next = page.getByRole('button', { name: 'Next', exact: true });
  while (await next.isVisible()) await next.click();
  await page.getByRole('button', { name: 'I am awake' }).click();
}
