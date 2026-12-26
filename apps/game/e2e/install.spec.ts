import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { beginTale, deal } from './taleDeal.js';

/** How you play on this device: an iPhone is told how to get the icon, and what it cannot do (BRDC-IOS-001). */
const HERE = { latitude: 61.47290805, longitude: 23.72588249, accuracy: 8 };
const SHOTS = process.env['TALE_SHOTS'];
test.use({ permissions: ['geolocation'], geolocation: HERE });

async function howYouPlay(page: Page) {
  await beginTale(page, HERE);
  await deal(page, { encounters: 2, current: null });
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('button', { name: /Advanced/ }).click();
  return page.getByRole('group', { name: 'How to play on this device' });
}

test.describe('on an iPhone', () => {
  test.use({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1' });
  test('three steps to the home screen, no Android download, and the pocket said straight', async ({ page }) => {
    test.setTimeout(120_000);
    const how = await howYouPlay(page);
    await expect(how.getByRole('list').first().getByRole('listitem')).toHaveCount(3);
    await expect(how.getByText('Choose Add to Home Screen, then Add.')).toBeVisible();
    await expect(how.getByText('In your pocket: not on an iPhone yet')).toBeVisible();
    await expect(how.getByText(/Android/)).toHaveCount(0);
    if (SHOTS) {
      await how.scrollIntoViewIfNeeded();
      await page.screenshot({ path: `${SHOTS}/r5-iphone-${page.viewportSize()!.width}.png` });
    }
  });
});

test('elsewhere the Android app is still offered, and the icon is a PNG', async ({ page }) => {
  test.setTimeout(120_000);
  const how = await howYouPlay(page);
  await expect(how.getByRole('link', { name: /Android app/ })).toBeVisible();
  const href = await page.locator('link[rel="apple-touch-icon"]').getAttribute('href');
  const icon = await page.request.get(new URL(href!, page.url()).href);
  expect(icon.headers()['content-type']).toContain('image/png');
  const png = await icon.body();
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([180, 180]);
});
