import { expect, test } from '@playwright/test';
import type { CDPSession, Page } from '@playwright/test';
import { openMap } from './hearth.js';

/**
 * BRDC-UI2030-004 — Ele with a finger, not a mouse: on a card's second beat a touch swipe
 * chooses the way, and on the outcome a swipe walks on (play-test v0.40.0 could not prove it).
 * Real touch events through CDP, 220 px in one quick stroke.
 */
const HERE = { latitude: 61.47290805, longitude: 23.72588249, accuracy: 8 };
test.use({ permissions: ['geolocation'], geolocation: HERE, hasTouch: true, isMobile: true });

async function swipe(cdp: CDPSession, page: Page, dir: 'left' | 'right', y: number): Promise<void> {
  const [from, to] = dir === 'left' ? [300, 80] : [60, 280];
  const touch = (type: string, x?: number) =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints: x === undefined ? [] : [{ x, y }] });
  // Awaited one by one, like a finger's moves, without pauses: under load a round-trip is
  // already 50–150 ms (a burst instead coalesces into one move, which no finger makes).
  await touch('touchStart', from);
  for (let i = 1; i <= 6; i += 1) await touch('touchMove', from + ((to - from) * i) / 6);
  await touch('touchEnd');
}

/** Cards until one asks a second beat (scene, horror or gate); others are answered and passed. */
async function untilSecondBeat(page: Page): Promise<boolean> {
  for (let n = 0; n < 8; n += 1) {
    const card = page.locator('.tale-sheet');
    await card.waitFor({ timeout: 60_000 });
    const way = card.locator('.tale-option:not([disabled])').first();
    if (await way.isVisible().catch(() => false)) await way.click();
    await page.waitForTimeout(400);
    const keep = page.getByRole('button', { name: 'Keep it' });
    if (await keep.isVisible().catch(() => false)) await keep.click();
    if (await page.locator('.tale-then').isVisible().catch(() => false)) return true;
    for (let r = 0; r < 4 && !(await page.getByRole('button', { name: 'Walk on' }).isVisible().catch(() => false)); r += 1) {
      const o = card.locator('.tale-option:not([disabled])').first();
      if (!(await o.isVisible().catch(() => false))) break;
      await o.click();
      await page.waitForTimeout(300);
    }
    await page.getByRole('button', { name: 'Walk on' }).click();
    await page.getByRole('button', { name: 'Next card →' }).click();
  }
  return false;
}

test('a touch swipe chooses the second beat’s way, and another walks on', async ({ page }) => {
  test.setTimeout(240_000);
  await page.addInitScript(() => window.localStorage.setItem('es3:preview-s4', JSON.stringify({ v: 1, d: true })));
  await openMap(page, HERE);
  await page.getByRole('button', { name: /demo walk/ }).click();
  await page.getByRole('button', { name: /The Medium/ }).click();
  await page.getByRole('button', { name: 'I am awake' }).click();
  await page.getByRole('button', { name: 'Walk', exact: true }).click();
  await page.getByRole('button', { name: /Speed ×8/ }).click();
  expect(await untilSecondBeat(page)).toBe(true);

  const cdp = await page.context().newCDPSession(page);
  await page.locator('.tale-then').scrollIntoViewIfNeeded();
  const text = await page.locator('.tale-then').boundingBox();
  const y = text!.y + text!.height / 2;
  // Settled (the half-second guard is unit-tested in gestures.test.ts): ← takes the steady
  // way, and the outcome shows both rolls.
  await page.waitForTimeout(600);
  await swipe(cdp, page, 'left', y);
  await expect(page.locator('.two-rolls__row')).toHaveCount(2);
  // No text was selected by the stroke.
  expect(await page.evaluate(() => String(window.getSelection() ?? ''))).toBe('');

  // On the outcome, a swipe either way walks on — unless a reward waits to be chosen
  // (`.tale-choice`): then the swipe is left alone, so a reward is never skipped by accident.
  if (!(await page.locator('.tale-choice').count())) {
    await page.waitForTimeout(600);
    await page.locator('.tale-outcome').scrollIntoViewIfNeeded();
    const outcome = await page.locator('.tale-outcome').boundingBox();
    await swipe(cdp, page, 'right', outcome!.y + outcome!.height / 2);
    await expect(page.locator('.tale-outcome')).toHaveCount(0);
  }
});
