import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { beginTale, deal } from './taleDeal.js';

/**
 * An ended walk is not a story started over (BRDC-FAST-007, Infinite 2026-12-27: *"Jos laitan
 * End Walk, niin peli jotenkin tuntuu alkavan alusta eikä mene seuraavaan aktiin"*).
 */
const HERE = { latitude: 61.47290805, longitude: 23.72588249, accuracy: 8 };
const SHOTS = process.env['TALE_SHOTS'];
test.use({ permissions: ['geolocation'], geolocation: HERE });
const shot = (page: Page, name: string) => (SHOTS ? page.screenshot({ path: `${SHOTS}/${name}-${page.viewportSize()!.width}.png` }) : Promise.resolve());
const act = (page: Page, value: string) => expect(page.locator('.tale-tiles')).toContainText(value);
async function endWalk(page: Page) {
  await page.getByRole('button', { name: 'End the walk' }).click();
  return page.locator('.tale-sheet[data-kind="epilogue"]');
}

test('the same day goes on from the act and the clues it was left at', async ({ page }) => {
  test.setTimeout(120_000);
  await beginTale(page, HERE);
  await deal(page, { encounters: 6, actsDone: 1, clues: 2, shadow: 3, current: null });
  await act(page, 'Act 22/4');
  const epilogue = await endWalk(page);
  await expect(epilogue.locator('.night-ledger')).toContainText('Until midnightAct 2 goes on from 2/4 clues');
  await expect(epilogue.locator('.night-ledger')).toContainText('TomorrowChapter 2 of 7');
  await epilogue.locator('.night-ledger').scrollIntoViewIfNeeded();
  await shot(page, 'goon-epilogue');
  await epilogue.getByRole('button', { name: 'Close' }).click();
  await expect(page.locator('.walk-bar__where')).toHaveText('Walk ended');
  await expect(page.locator('.walk-bar__next')).toHaveText('Act 2 waits at 2/4 clues');
  await act(page, 'Act 22/4');
  await shot(page, 'goon-ended');
  // It waits over a reload too, and goes on without a prelude.
  await page.reload();
  await page.getByRole('button', { name: 'Go on with Act 2' }).click();
  await expect(page.getByRole('button', { name: 'End the walk' })).toBeVisible();
  await expect(page.locator('.tale-sheet')).toHaveCount(0);
  await act(page, 'Act 22/4');
  await act(page, 'Shadow3/5');
  await shot(page, 'goon-on');
});

test('the next morning opens the next chapter, though the last step on the trail is yesterday’s', async ({ page, context }) => {
  test.setTimeout(150_000);
  await beginTale(page, HERE);
  await deal(page, { encounters: 6, actsDone: 1, clues: 2, current: null });
  await page.getByRole('button', { name: 'End the walk' }).waitFor();
  // A few steps, written to the trail: it is read back in the morning.
  const before = await page.locator('.tale-tiles').innerText();
  for (let i = 1; i <= 4; i += 1) {
    await context.setGeolocation({ ...HERE, latitude: HERE.latitude + (i * 8) / 111_320 });
    await page.waitForTimeout(5_500);
  }
  await expect.poll(() => page.locator('.tale-tiles').innerText(), { timeout: 30_000 }).not.toBe(before);
  await (await endWalk(page)).getByRole('button', { name: 'Close' }).click();
  await page.clock.setSystemTime(Date.now() + 86_400_000);
  await page.reload();
  await page.getByRole('button', { name: 'Begin Chapter 2' }).click();
  await expect(page.locator('.tale-chapter')).toHaveAttribute('aria-label', 'Chapter 2 of 7');
  await expect(page.locator('.tale-chapter__day')).toHaveText('A new day, a new chapter, from its first act. The next opens tomorrow.');
  await shot(page, 'goon-morning');
});
