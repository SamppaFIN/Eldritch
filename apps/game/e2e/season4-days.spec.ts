import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { beginTale, deal } from './taleDeal.js';

/**
 * Between the days: how many cards met, how many passed, what was got (BRDC-STATS-002,
 * Infinite 2026-12-27: *"Tehdään välitilastot päivien väliin. Montako oot käynyt, päässyt läpi,
 * mitä oot saanut?"*).
 */
const HERE = { latitude: 61.47290805, longitude: 23.72588249, accuracy: 8 };
const SHOTS = process.env['TALE_SHOTS'];
test.use({ permissions: ['geolocation'], geolocation: HERE });
const shot = (page: Page, name: string) => (SHOTS ? page.screenshot({ path: `${SHOTS}/${name}-${page.viewportSize()!.width}.png` }) : Promise.resolve());

test('the day ends with its count, and the next one opens on both days', async ({ page }) => {
  test.setTimeout(120_000);
  await beginTale(page, HERE);
  const id = await page.evaluate(() => (JSON.parse(window.localStorage.getItem('es3:tale-current')!) as { d: { tale: { id: string } } }).d.tale.id);
  const e = (n: number, cardId: string, result: string) => ({ key: `${id}:${n}`, cardId, at: null, time: Date.now(), chapter: 1, result });
  const before = { id: `${new Date(Date.now() - 86_400_000).toISOString().slice(0, 10)}:0`, chapter: 1, cards: 8, tests: 6, passed: 3, monsters: 1, beaten: 0, places: 1, acts: 1, xp: 9, kept: ['crowbar'] };
  // The picks are in the pack: the walk's own prize, drawn at its end, is then never a third one.
  await deal(page, { encounters: 5, actsDone: 2, clues: 1, current: null, xpEarned: 11, kept: ['ice-pick', 'ice-pick'] }, { acts: 3, xp: 8, levels: 1, items: ['ice-pick', 'ice-pick'] }, {
    days: [before],
    journal: [e(1, '', 'pass'), e(2, '', 'fail'), e(3, 'place-window', 'pass'), e(4, 'anchor-statue', 'pass'), e(5, '', 'pass')],
  });
  await page.getByRole('button', { name: 'End the walk' }).click();
  const epilogue = page.locator('.tale-sheet[data-kind="epilogue"]');
  await expect(epilogue.locator('.night-ledger')).toContainText('Cards met5');
  await expect(epilogue.locator('.night-ledger')).toContainText('Tests passed3 of 4');
  await shot(page, 'days-epilogue');
  await epilogue.getByRole('button', { name: 'Close' }).click();

  await page.clock.setSystemTime(Date.now() + 86_400_000);
  await page.reload();
  await page.getByRole('button', { name: 'Begin Chapter 2' }).click();
  await expect(page.getByRole('heading', { name: '2 days behind you' })).toBeVisible();
  const row = (name: string) => page.locator('.day-table').getByRole('row', { name: new RegExp(`^${name}`) });
  await expect(page.locator('.day-table thead')).toHaveText('YesterdayIn all');
  await expect(row('Cards met')).toHaveText('Cards met513');
  await expect(row('Tests passed')).toHaveText('Tests passed3/46/10');
  await expect(row('Acts finished')).toHaveText('Acts finished23');
  await expect(page.locator('.day-kept')).toContainText('×2');
  await shot(page, 'days-between');
  // Nothing hides behind the button, and nothing runs off the side.
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  // The chapter is next, without the greeting again.
  await page.getByRole('button', { name: 'On to Chapter 2' }).click();
  await expect(page.locator('.tale-chapter')).toHaveAttribute('aria-label', 'Chapter 2 of 7');
  await expect(page.getByText('Welcome back')).toHaveCount(0);
  await shot(page, 'days-prelude');
});
