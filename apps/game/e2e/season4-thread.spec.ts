import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { beginTale, deal } from './taleDeal.js';

/** A card answers one from before, in the journal's own words (BRDC-STORY-015). */
const HERE = { latitude: 61.47290805, longitude: 23.72588249, accuracy: 8 };
const SHOTS = process.env['TALE_SHOTS'];
test.use({ permissions: ['geolocation'], geolocation: HERE });
const shot = (page: Page, name: string) => (SHOTS ? page.screenshot({ path: `${SHOTS}/${name}-${page.viewportSize()!.width}.png` }) : Promise.resolve());

test('a card says which earlier one it answers, and the ways stay where they were', async ({ page }) => {
  test.setTimeout(120_000);
  await beginTale(page, HERE);
  const open = (thread?: string) => deal(page,
    { encounters: 3, clues: 1, shadow: 1, follower: false, current: { cardId: 'reindeer-tracks', phase: 'choose', diff: 1, events: [], ...(thread ? { thread } : {}) } }, { mind: 4 },
    { journal: [{ key: 'before:3', cardId: 'unskied-track', at: null, time: Date.now() - 86_400_000, chapter: 1, way: 1, result: 'fail' }] });
  const ways = page.locator('.tale-sheet .tale-option');
  const lowest = async () => { const b = (await ways.last().boundingBox())!; return b.y + b.height; };

  await open();
  await expect(ways).toHaveCount(3);
  await expect(page.locator('.tale-thread')).toHaveCount(0);
  await shot(page, 'thread-without');
  const sheet = async () => { const s = (await page.locator('.tale-sheet').boundingBox())!; return s.y + s.height; };
  const before = (await lowest()) - (await sheet());

  await open('unskied-track');
  await expect(page.locator('.tale-thread')).toHaveText('You have seen prints like these.Yesterday: The Track Nobody Skied. You chose “Follow it in”, and it went badly.');
  await expect(ways).toHaveCount(3);
  // The picture has given way before anything is measured.
  await expect.poll(async () => (await page.locator('.tale-art img').boundingBox())!.height).toBeLessThan(90);
  await shot(page, 'thread-with');
  const after = (await lowest()) - (await sheet());
  expect(after).toBeLessThanOrEqual(Math.max(before, 0) + 14);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
