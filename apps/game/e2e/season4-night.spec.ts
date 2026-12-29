import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { beginTale, deal } from './taleDeal.js';

/**
 * Play-test v0.44.0 (2026-12-29): a level chosen on the night's page shows at once, on top of it
 * (BRDC-GROW-007), and the night's twenty cards can all be met on a small screen (BRDC-LORE-012).
 */
const HERE = { latitude: 61.47290805, longitude: 23.72588249, accuracy: 8 };
const SHOTS = process.env['TALE_SHOTS'];
test.use({ permissions: ['geolocation'], geolocation: HERE });
const shot = (page: Page, name: string) => (SHOTS ? page.screenshot({ path: `${SHOTS}/${name}-${page.viewportSize()!.width}.png` }) : Promise.resolve());

test('a level chosen at the end of a walk has its moment there and then', async ({ page }) => {
  test.setTimeout(90_000);
  await beginTale(page, HERE);
  await deal(page, { encounters: 5, actsDone: 2, clues: 1, current: null, xpEarned: 11 }, { xp: 14, levels: 0 });
  await page.getByRole('button', { name: 'End the walk' }).click();
  const night = page.locator('.tale-sheet[aria-labelledby="tale-end-title"]');
  await expect(night).toContainText('A level is ready');
  await night.getByRole('button', { name: /^Courage/ }).click();
  await expect(page.getByRole('heading', { name: /^Courage \d → \d$/ })).toBeVisible();
  await shot(page, 'night-grown');
  await page.getByRole('button', { name: 'Onward' }).click({ timeout: 5_000 });
  await expect(night).toBeVisible();
  await expect(night).not.toContainText('A level is ready');
  await night.getByRole('button', { name: 'Close' }).click();
  await expect(page.getByRole('button', { name: 'Onward' })).toHaveCount(0);
});

const TESTED = ['lost-minute', 'uncast-shadows', 'stiff-washing', 'unskied-track', 'last-calendar-door', 'ice-road-sign', 'street-forecast',
  'snow-on-one', 'stair-light', 'tonights-photograph', 'bottle-machine', 'square-revolving-door'];
const FOES = ['pocket-glove', 'after-you', 'snow-lantern'];

// Five cards a test, side by side: each card is a fresh page load.
const ALL = [...TESTED, ...FOES];
for (const part of [0, 1, 2]) test(`the night’s cards, part ${part + 1}: a picture of their own, three ways, nothing off the side`, async ({ page }) => {
  test.setTimeout(150_000);
  await beginTale(page, HERE);
  for (const id of ALL.filter((_, i) => i % 3 === part)) {
    await deal(page, { encounters: 3, clues: 1, shadow: 1, follower: false, current: { cardId: id, phase: 'choose', diff: 1, events: [] } }, { mind: 4 });
    const sheet = page.locator('.tale-sheet');
    await expect(sheet.locator('.tale-option'), id).toHaveCount(3);
    await expect(sheet.locator('.tale-art img'), id).toHaveAttribute('src', new RegExp(`${id}\\.svg$`));
    if (FOES.includes(id)) await expect(sheet.locator('.tale-foe'), id).toContainText('Special.');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), id).toBe(true);
    await shot(page, `night-${id}`);
  }
});
