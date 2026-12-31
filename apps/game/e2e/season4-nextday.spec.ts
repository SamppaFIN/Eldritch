import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { beginTale, deal } from './taleDeal.js';

/** From one day to the next (BRDC-FAST-008, Infinite 2026-12-31: *"Mä en nyt pääse omasta mielestä eteenpäin"*). */
const HERE = { latitude: 61.47290805, longitude: 23.72588249, accuracy: 8 };
const SHOTS = process.env['TALE_SHOTS'];
test.use({ permissions: ['geolocation'], geolocation: HERE });
const shot = async (page: Page, name: string) => { if (SHOTS) { await page.waitForTimeout(400); await page.screenshot({ path: `${SHOTS}/${name}-${page.viewportSize()!.width}.png` }); } };
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const mid = { encounters: 5, actsDone: 3, clues: 2, shadow: 1, agendas: 1, follower: false, current: null, xpEarned: 9 };

/** Act 4 of the first day, with its cards in the journal. */
async function evening(page: Page): Promise<void> {
  await beginTale(page, HERE);
  const id = await page.evaluate(() => (JSON.parse(window.localStorage.getItem('es3:tale-current')!) as { d: { tale: { id: string } } }).d.tale.id);
  const e = (n: number, result: string) => ({ key: `${id}:${n}`, cardId: 'ticket-stub', at: null, time: Date.now(), chapter: 1, result });
  await deal(page, mid, { mind: 4, steps: 900 }, { journal: [e(1, 'pass'), e(2, 'fail'), e(3, 'pass'), e(4, 'pass'), e(5, 'pass')] });
}

/** From the day's last page to the next chapter's first, with one button on each. */
async function onToChapter2(page: Page): Promise<void> {
  const epilogue = page.locator('.tale-sheet[data-kind="epilogue"]');
  await expect(epilogue.getByText('Tomorrow')).toHaveCount(0);
  await epilogue.getByRole('button', { name: 'Next day' }).click();
  await expect(page.getByRole('heading', { name: 'One day behind you' })).toBeVisible();
  await expect(page.getByText('Welcome back')).toHaveCount(0);
  await shot(page, 'next-days');
  await button(page, 'On to Chapter 2').click();
  await expect(page.locator('.tale-chapter')).toHaveAttribute('aria-label', 'Chapter 2 of 7');
  await shot(page, 'next-prelude');
  await button(page, 'Walk').click();
  await expect(page.locator('.tale-sheet')).toHaveCount(0);
  await expect(page.locator('.tale-tile', { hasText: 'Act 1' })).toContainText('0/4');
}

test('a walk left open ends with its night, and the morning leads on to the next chapter', async ({ page }) => {
  test.setTimeout(120_000);
  await evening(page);
  await button(page, 'End the walk').waitFor();
  await page.clock.setSystemTime(Date.now() + 86_400_000);
  await page.reload();
  const epilogue = page.locator('.tale-sheet[data-kind="epilogue"]');
  await expect(epilogue).toContainText('You never ended this walk, so the night did. A new day has come.');
  await expect(epilogue).toContainText('Yesterday');
  await shot(page, 'next-morning');
  await onToChapter2(page);
});

test('in test mode a day ends when you say so, and the next one opens at once', async ({ page }) => {
  test.setTimeout(120_000);
  await evening(page);
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('switch', { name: 'Test mode · free cards, every walk a new day' }).click();
  await page.getByRole('button', { name: 'Close' }).click();
  await shot(page, 'next-testbar');
  await button(page, 'End the day').click();
  await shot(page, 'next-test');
  await onToChapter2(page);
});

test('left for later, the bar names the chapter that waits', async ({ page }) => {
  test.setTimeout(120_000);
  await evening(page);
  await button(page, 'End the walk').waitFor();
  await page.clock.setSystemTime(Date.now() + 86_400_000);
  await page.reload();
  await page.locator('.tale-sheet[data-kind="epilogue"]').getByRole('button', { name: 'Later' }).click();
  await expect(page.locator('.walk-bar__next')).toHaveText('Walk, and Chapter 2 begins.');
  await expect(button(page, 'Begin Chapter 2')).toBeVisible();
  await shot(page, 'next-later');
});
