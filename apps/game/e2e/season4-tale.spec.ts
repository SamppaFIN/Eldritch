import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { openMap } from './hearth.js';
import { playRoute } from './playback.js';

/**
 * BRDC-FAST-001 — Season 4's preview: an adventurer, a tale begun, a card that arrives on
 * the walk, a roll, and the epilogue. Behind the `?s4` flag; everyone else sees Season 3.
 */
const HERE = { latitude: 61.47290805, longitude: 23.72588249, accuracy: 8 };
const SHOTS = process.env['TALE_SHOTS'];
test.use({ permissions: ['geolocation'], geolocation: HERE });

/** A straight walk north: `n` fixes, 10 s and 12 m apart (4.3 km/h). */
function gpxNorth(n: number): string {
  const t0 = Date.UTC(2026, 11, 1, 9);
  const body = Array.from({ length: n }, (_, i) => {
    const lat = HERE.latitude + (i * 12) / 111_320;
    return `<trkpt lat="${lat}" lon="${HERE.longitude}"><time>${new Date(t0 + i * 10_000).toISOString()}</time></trkpt>`;
  }).join('');
  return `<?xml version="1.0"?><gpx version="1.1" creator="test"><trk><trkseg>${body}</trkseg></trk></gpx>`;
}

const shot = (page: Page, name: string) => (SHOTS ? page.screenshot({ path: `${SHOTS}/${name}.png` }) : Promise.resolve());

test('Season 4 preview: a story begins, a card arrives on the walk, the tale ends', async ({ page }) => {
  test.setTimeout(180_000);
  await page.addInitScript(() => window.localStorage.setItem('es3:preview-s4', JSON.stringify({ v: 1, d: true })));
  await openMap(page, HERE);

  await page.getByRole('button', { name: 'Season 4: begin a story' }).click();
  await page.getByRole('radio', { name: /The Night Watchman/ }).click();
  await page.locator('.tale-sheet input').fill('Agnes');
  await shot(page, 'tale-create');
  await page.getByRole('button', { name: 'Begin your story' }).click();

  await page.getByRole('button', { name: 'Begin a tale' }).click();
  await expect(page.locator('.tale-sheet[data-kind="prelude"]')).toBeVisible();
  await shot(page, 'tale-prelude');
  await page.getByRole('button', { name: 'Start walking' }).click();

  // Six and a half minutes of walking at ×60: the first card comes after a minute and 50 m.
  await playRoute(page, { text: gpxNorth(40), name: 'north.gpx' }, 60);
  const card = page.locator('.tale-sheet');
  await expect(card).toBeVisible({ timeout: 20_000 });
  await shot(page, 'tale-card');

  const option = card.locator('.tale-option').first();
  if (await option.isVisible().catch(() => false)) {
    await option.click();
    const keep = page.getByRole('button', { name: 'Keep it' });
    await page.waitForTimeout(300);
    if (await keep.isVisible().catch(() => false)) await keep.click();
  }
  await expect(page.getByRole('button', { name: 'Walk on' })).toBeVisible();
  await shot(page, 'tale-result');
  await page.getByRole('button', { name: 'Walk on' }).click();

  await page.getByRole('button', { name: 'End the walk' }).click();
  await expect(page.locator('.tale-sheet[data-kind="epilogue"]')).toBeVisible();
  await shot(page, 'tale-epilogue');
  await page.locator('.tale-sheet[data-kind="epilogue"]').getByRole('button', { name: 'Close' }).click();
  await expect(page.getByRole('button', { name: 'Begin a tale' })).toBeVisible();
  await shot(page, 'tale-bar');
});

test('without the flag, Season 3 is untouched', async ({ page }) => {
  await openMap(page, HERE);
  await expect(page.getByRole('button', { name: 'Season 4: begin a story' })).toHaveCount(0);
});
