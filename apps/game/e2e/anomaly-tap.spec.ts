import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
// Subpath imports, not the barrel (see encounter.spec.ts).
import { cellAt, cellCentre, cellsWithin, regionOf } from '@es3/core/geo';
import { anomalyAt } from '@es3/core/rules';
import { openMap } from './hearth.js';

/**
 * Infinite 2026-10-19: *"Tee anomaliesista sellainen minkä tutkiminen aloitetaan suoraan
 * klikkaamalla heksaa"* — a tap on a hex whose anomaly sleeps starts the study; no section
 * to open, no button to find.
 */
const HERE = { latitude: 61.47290805, longitude: 23.72588249, accuracy: 8 };
test.use({ permissions: ['geolocation'], geolocation: HERE });

const HOME = cellAt({ lat: HERE.latitude, lng: HERE.longitude });
/** The nearest held hex with an anomaly on it. */
const ANOMALY = cellsWithin(HOME, 5).find((h) => h !== HOME && anomalyAt(h) !== null) as string;

/** Five rings of held ground — enough that some hex carries an anomaly — and food to study it. */
async function seed(page: Page) {
  const cells = cellsWithin(HOME, 5).map((h3) => ({ key: `cell:${regionOf(h3)}:${h3}`, h3 }));
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const fed = await page.evaluate((cells) => new Promise<boolean>((resolve) => {
      const open = indexedDB.open('es3');
      open.onsuccess = () => {
        const tx = open.result.transaction('kv', 'readwrite');
        const kv = tx.objectStore('kv');
        const me = kv.get('profile');
        me.onsuccess = () => {
          for (const c of cells) kv.put({ h3: c.h3, ownerId: me.result.id, strength: 200, lastVisitedAt: Date.now(), visitDays: [] }, c.key);
        };
        const get = kv.get('resources');
        get.onsuccess = () => kv.put({ ...get.result, pool: { ...get.result.pool, food: 100 } }, 'resources');
        tx.oncomplete = () => setTimeout(() => {
          const read = open.result.transaction('kv', 'readonly').objectStore('kv').get('resources');
          read.onsuccess = () => { open.result.close(); resolve((read.result?.pool?.food ?? 0) >= 20); };
        }, 400);
      };
    }), cells);
    if (fed) return;
  }
  throw new Error('the food would not stay seeded');
}

test('a tap on a hex with an anomaly starts the study', async ({ page }) => {
  test.setTimeout(150_000);
  await openMap(page, HERE);
  await seed(page);
  await page.reload();
  await expect(page.locator('.es-player__core')).toBeVisible({ timeout: 20_000 });
  for (let i = 0; i < 4; i += 1) {
    const b = page.getByRole('button', { name: /^(Not now|Understood)/ }).first();
    if (await b.isVisible().catch(() => false)) await b.click();
  }

  // Stand on it and open it with Here — the same tap as on the map, without guessing where
  // on the screen the hex has drifted to.
  const { lat, lng } = cellCentre(ANOMALY);
  await page.context().setGeolocation({ latitude: lat, longitude: lng, accuracy: 8 });
  const here = page.getByRole('button', { name: 'Here', exact: true });
  await expect.poll(async () => {
    const n = page.getByRole('button', { name: 'Not now' }).first();
    if (await n.isVisible().catch(() => false)) await n.click();
    return here.isEnabled();
  }, { timeout: 30_000 }).toBe(true);
  await page.waitForTimeout(3_000);
  await here.click();

  const anomaly = page.getByRole('region', { name: 'Selected cell' }).getByRole('region', { name: 'Anomaly' });
  await expect(anomaly).toContainText(/Studying it/, { timeout: 15_000 });
  await page.screenshot({ path: 'C:/Users/User/AppData/Local/Temp/claude/c--Projects-Klitoritari-FinalFantasy/27bd54f7-66d3-41b5-b027-226ec7e8fb2b/scratchpad/anomaly-tap.png' });
});
