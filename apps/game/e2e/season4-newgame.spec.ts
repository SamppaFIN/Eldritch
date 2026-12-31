import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { acceptHearth, openMap, wakeUp } from './hearth.js';

/**
 * Round 1 of 2026-12-26: a new game from the menu (BRDC-PERSIST-004), cards without walking in
 * test mode (BRDC-SIM-004), Seasons 1–3 out of Settings (BRDC-PLAT-002), one chapter a day and
 * one verdict (BRDC-LORE-010), a finished act first (BRDC-HUD-022).
 */
const HERE = { latitude: 61.47290805, longitude: 23.72588249, accuracy: 8 };
const SHOTS = process.env['TALE_SHOTS'];
test.use({ permissions: ['geolocation'], geolocation: HERE });

const shot = (page: Page, name: string) => (SHOTS ? page.screenshot({ path: `${SHOTS}/${name}.png` }) : Promise.resolve());

/** Season 4 the way a player has it: the season's own ruleset, not the tester's `?s4`. */
async function openTale(page: Page): Promise<void> {
  await page.addInitScript(() => window.localStorage.setItem('es3:season-ruleset', JSON.stringify({ v: 1, d: 'cards' })));
  await openMap(page, HERE);
}

async function setTestMode(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('switch', { name: /Test mode/ }).click();
  await shot(page, 'r1-settings');
  await page.getByRole('button', { name: 'Close' }).click();
}

/** Play the open card to its end; the acts finished on it. */
async function playCard(page: Page): Promise<number> {
  const walkOn = page.getByRole('button', { name: 'Walk on' });
  for (let i = 0; i < 8 && !(await walkOn.isVisible()); i += 1) {
    const keep = page.getByRole('button', { name: 'Keep it' });
    if (await keep.isVisible()) await keep.click();
    else await page.locator('.tale-sheet .tale-option:not([disabled])').first().click();
    await page.waitForTimeout(150);
  }
  const act = page.locator('.tale-sheet .tale-act').first();
  const had = await act.isVisible();
  if (had) {
    // Seen without scrolling, above the Walk on bar.
    const a = (await act.boundingBox())!, w = (await walkOn.boundingBox())!;
    expect(a.y).toBeGreaterThan(0);
    expect(a.y + a.height).toBeLessThanOrEqual(w.y + 1);
    await shot(page, 'r1-act');
  }
  // The Shadow's turn stands in the same place, and is no act.
  const finished = await page.locator('.tale-sheet .tale-act:not(.tale-act--dark)').count();
  await walkOn.click();
  return finished;
}

/** One evening in test mode, from the prelude to the epilogue. */
async function evening(page: Page, cards: number): Promise<{ verdict: string; acts: number }> {
  await page.getByRole('button', { name: 'Walk', exact: true }).click();
  let acts = 0;
  for (let i = 0; i < cards; i += 1) {
    const next = page.getByRole('button', { name: 'Next card →' });
    if (!(await next.isVisible())) break; // the last monster beaten: the tale is over
    await next.click();
    acts += await playCard(page);
  }
  const end = page.getByRole('button', { name: 'End the day' });
  const epilogue = page.locator('.tale-sheet[data-kind="epilogue"]');
  if (!(await epilogue.isVisible())) await end.click();
  const verdict = (await epilogue.locator('.tale-outcome').innerText()).trim();
  await shot(page, 'r1-epilogue');
  await epilogue.getByRole('button', { name: 'Later' }).click();
  return { verdict, acts };
}

test('without test mode a real walk has no Next card, and Settings offers no old season', async ({ page }) => {
  await openTale(page);
  await page.getByRole('button', { name: /The Night Watchman/ }).click();
  await wakeUp(page);
  await expect(page.locator('.tale-chapter__day')).toHaveText('One chapter for each day you walk. The next opens tomorrow.');
  await page.getByRole('button', { name: 'Walk', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Next card →' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Menu' }).click();
  await expect(page.getByRole('dialog', { name: 'Settings' })).toBeVisible();
  await expect(page.getByText('Deep Awakens')).toHaveCount(0);
  await expect(page.getByText('Awakening the Ground')).toHaveCount(0);
});

test('test mode deals cards without a step; the verdict is said again; a new game brings the same walker back', async ({ page }) => {
  test.setTimeout(180_000);
  await openTale(page);
  await page.getByRole('button', { name: /Captain Jack Rourke/ }).click();
  await wakeUp(page);
  await page.getByRole('button', { name: 'Walk', exact: true }).click();
  await setTestMode(page);
  await expect(page.locator('.walk-bar__where')).toHaveText('Test mode');
  await page.getByRole('button', { name: 'End the day' }).click();
  await page.locator('.tale-sheet[data-kind="epilogue"]').getByRole('button', { name: 'Later' }).click();

  await page.getByRole('button', { name: 'Begin Chapter 2' }).click();
  await expect(page.locator('.tale-chapter')).toHaveAttribute('aria-label', 'Chapter 2 of 7');
  const first = await evening(page, 9);
  await page.getByRole('button', { name: 'Begin Chapter 3' }).click();
  // Between the tales, what the last one came to (BRDC-STATS-002).
  const between = page.locator('.tale-sheet[data-kind="prelude"]');
  await expect(between).toContainText(`Earlier today: ${first.verdict}`);
  await expect(between.getByRole('row', { name: /^Acts finished/ })).toHaveText(`Acts finished${first.acts}${first.acts}`);
  await shot(page, 'r1-days');
  await page.getByRole('button', { name: 'On to Chapter 3' }).click();
  await shot(page, 'r1-prelude');
  await page.getByRole('button', { name: 'Walk', exact: true }).click();

  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('button', { name: /^New game/ }).click();
  await expect(page.getByRole('dialog')).toContainText('Stays: your settings.');
  await shot(page, 'r1-newgame');
  await page.getByRole('button', { name: 'Start again' }).click();

  await page.getByRole('button', { name: 'Begin the Awakening' }).click({ timeout: 20_000 });
  await acceptHearth(page, HERE);
  await expect(page.getByRole('heading', { name: 'Who walks tonight?' })).toBeVisible();
  await page.getByRole('button', { name: /Captain Jack Rourke/ }).click();
  await wakeUp(page);
  await expect(page.locator('.tale-chapter')).toHaveAttribute('aria-label', 'Chapter 1 of 7');
  await page.getByRole('button', { name: 'Walk', exact: true }).click();
  // The setting stayed: the button is still there.
  await expect(page.getByRole('button', { name: 'Next card →' })).toBeVisible();
});
