import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { beginTale, deal } from './taleDeal.js';

/** A card for 750 steps, on a promise when the purse is short (BRDC-STEPCOIN-003). */
const HERE = { latitude: 61.47290805, longitude: 23.72588249, accuracy: 8 };
const SHOTS = process.env['TALE_SHOTS'];
test.use({ permissions: ['geolocation'], geolocation: HERE });
const shot = (page: Page, name: string) => (SHOTS ? page.screenshot({ path: `${SHOTS}/${name}-${page.viewportSize()!.width}.png` }) : Promise.resolve());

test('taking a card is switched on in Settings, costs 750 steps, and asks for a promise below zero', async ({ page }) => {
  test.setTimeout(120_000);
  await beginTale(page, HERE);
  await deal(page, { encounters: 3, clues: 1, shadow: 1, follower: false, current: null }, { mind: 4, steps: 900 });
  const take = page.getByRole('button', { name: 'Take a card · 750 steps' });
  const steps = page.locator('.tale-tile', { hasText: 'Steps' }).locator('dd');
  await expect(page.getByRole('button', { name: 'End the walk' })).toBeVisible();
  await expect(take).toHaveCount(0);

  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('switch', { name: /take a card for 750 steps/ }).click();
  await shot(page, 'take-settings');
  await page.getByRole('button', { name: 'Close' }).click();
  await expect(take).toBeVisible();
  await shot(page, 'take-button');

  // Enough in the purse: the card comes at once.
  await take.click();
  await expect(page.locator('.tale-sheet')).toBeVisible();
  await expect(steps).toHaveText('150');

  // Short: nothing is taken before the promise, and "Not now" takes nothing.
  await deal(page, { encounters: 3, clues: 1, shadow: 1, follower: false, current: null }, { mind: 4, steps: 150 });
  await take.click();
  const promise = page.getByRole('group', { name: 'Promise the steps' });
  await expect(promise).toContainText('You have 150, so you would owe 600: about 450 m.');
  await shot(page, 'take-promise');
  await expect(steps).toHaveText('150');
  await promise.getByRole('button', { name: 'Not now' }).click();
  await expect(promise).toHaveCount(0);
  await expect(steps).toHaveText('150');
  await take.click();
  await promise.getByRole('button', { name: 'I promise' }).click();
  await expect(page.locator('.tale-sheet')).toBeVisible();
  await expect(steps).toHaveText('−600');
  await shot(page, 'take-card');

  // The debt stands on the bar until it is walked, and it is still there after a reload.
  await deal(page, { encounters: 4, current: null, offer: undefined });
  await expect(page.locator('.walk-bar__owed')).toHaveText('You owe 600 steps · about 450 m');
  await take.click();
  await expect(promise).toContainText('You owe 600 already, so you would owe 1,350: about 1.0 km.');
  await promise.getByRole('button', { name: 'Not now' }).click();
  await shot(page, 'take-owed');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
