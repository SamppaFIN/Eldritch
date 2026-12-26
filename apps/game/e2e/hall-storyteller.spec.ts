import { expect, test } from '@playwright/test';
import { openMap } from './hearth.js';

/**
 * The chronicle told on this device (BRDC-HALL-005). The engine is a stand-in: the test is
 * about what the game asks for, when, and what it does when there is no engine at all.
 */
const HERE = { latitude: 61.47290805, longitude: 23.72588249, accuracy: 8 };
const ENGINE = '**/RAGPlayground/moottori/kipina.js';

test.use({ permissions: ['geolocation'], geolocation: HERE });

test('a plain chronicle can be told anew on this device, and survives a failure', async ({ page }) => {
  test.setTimeout(120_000);
  let asked = 0;
  let broken = true;
  await page.route(ENGINE, (route) => {
    asked++;
    if (broken) return route.abort();
    return route.fulfill({
      contentType: 'text/javascript',
      headers: { 'access-control-allow-origin': '*' },
      body: `export const createEngine = () => ({ model: { megabytes: 397 }, load: async ({ onProgress }) => onProgress(1),
        chat: async ({ user }) => 'The Void remembers. ' + user });`,
    });
  });
  await openMap(page, HERE);
  await page.waitForTimeout(2_000);
  await page.getByRole('button', { name: 'Menu' }).click();
  const retire = page.getByRole('button', { name: 'Retire this kingdom' });
  if (!(await retire.isVisible().catch(() => false))) await page.getByRole('button', { name: /^Advanced/ }).click();
  await retire.click();
  await page.getByRole('button', { name: 'Retire it' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible({ timeout: 20_000 });

  await openMap(page, HERE);
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('button', { name: 'Hall of Fame Kingdoms retired' }).click();
  const hall = page.getByRole('region', { name: 'Hall of Fame' });
  await hall.getByRole('button', { name: /Reveal the chronicle/i }).click();
  await expect(hall).toContainText('this much is written down');
  expect(asked).toBe(0); // nothing is fetched before the player asks

  const tell = hall.getByRole('button', { name: /told on this device \(397 MB/i });
  await tell.click();
  await expect(hall).toContainText('could not be woken');
  await expect(hall).toContainText('this much is written down');

  broken = false;
  await tell.click();
  await expect(hall).toContainText('The Void remembers. Kingdom:');
  await expect(tell).toHaveCount(0);
});
