import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { beginTale, deal } from './taleDeal.js';

/** A card for 750 steps from the Steps tile, on a promise when the purse is short (BRDC-STEPCOIN-003, -004). */
const HERE = { latitude: 61.47290805, longitude: 23.72588249, accuracy: 8 };
const SHOTS = process.env['TALE_SHOTS'];
test.use({ permissions: ['geolocation'], geolocation: HERE });
const shot = async (page: Page, name: string) => { if (SHOTS) { await page.waitForTimeout(400); await page.screenshot({ path: `${SHOTS}/${name}-${page.viewportSize()!.width}.png` }); } };
const between = { encounters: 3, clues: 1, shadow: 1, follower: false, current: null };

test('a card is bought by tapping Steps, and on a promise below zero', async ({ page }) => {
  test.setTimeout(120_000);
  await beginTale(page, HERE);
  await deal(page, between, { mind: 4, steps: 900 });
  const tile = page.locator('.tale-tile', { hasText: 'Steps' });
  const steps = tile.locator('dd');
  const tap = () => page.getByRole('button', { name: /^Steps .*: buy a card$/ }).click();
  const buy = page.getByRole('region', { name: 'Buy a card' });

  // The trial is over: no switch, and no button of its own on the walk bar.
  await page.getByRole('button', { name: 'Menu' }).click();
  await expect(page.getByRole('switch', { name: /Test mode/ })).toBeVisible();
  await expect(page.getByRole('switch', { name: /take a card/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'Close' }).click();
  await expect(page.locator('.walk-bar').getByRole('button', { name: /card/i })).toHaveCount(0);
  await expect(tile).toHaveAttribute('data-buy', 'true');
  await shot(page, 'buy-tile');

  // Enough in the purse: said what is left, and the card comes at once.
  await tap();
  await expect(buy).toContainText('The next card, now. You will have 150 left.');
  const go = buy.getByRole('button', { name: 'Buy a card · 750 steps' });
  const box = (await go.boundingBox())!;
  expect(box.y + box.height).toBeLessThan(page.viewportSize()!.height);
  await shot(page, 'buy-page');
  await go.click();
  await expect(page.locator('.tale-termsheet')).toHaveCount(0);
  await expect(page.locator('.tale-sheet')).toBeVisible();
  await expect(steps).toHaveText('150');

  // Short: nothing is taken before the promise, and closing the page takes nothing.
  await deal(page, between, { mind: 4, steps: 150 });
  await expect(tile).not.toHaveAttribute('data-buy', 'true');
  await tap();
  await expect(buy).toContainText('You have 150, so you would owe 600: about 450 m to walk later.');
  await shot(page, 'buy-promise');
  await page.locator('.tale-termsheet__close').click();
  await expect(steps).toHaveText('150');
  await tap();
  await buy.getByRole('button', { name: 'I promise · buy for 750' }).click();
  await expect(page.locator('.tale-sheet')).toBeVisible();
  await expect(steps).toHaveText('−600');

  // The debt stands on the bar until it is walked, over a reload too; another adds to it.
  await deal(page, { ...between, encounters: 4, offer: undefined });
  await expect(page.locator('.walk-bar__owed')).toHaveText('You owe 600 steps · about 450 m');
  await shot(page, 'buy-owed');
  await tap();
  await expect(buy).toContainText('You owe 600 already, so you would owe 1,350: about 1.0 km to walk later.');
  await page.locator('.tale-termsheet__close').click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  // Between walks the page says what is missing.
  await page.getByRole('button', { name: 'End the walk' }).click();
  await page.locator('.tale-sheet[data-kind="epilogue"]').getByRole('button', { name: 'Close' }).click();
  await tap();
  await expect(buy).toHaveText('Cards are bought on a walk. Begin one first.');
});
