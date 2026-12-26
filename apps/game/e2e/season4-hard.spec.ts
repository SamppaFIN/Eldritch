import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { openMap, wakeUp } from './hearth.js';

/**
 * Round 2 of 2026-12-26: each way its own price and prize, none of them gold (BRDC-STORY-011),
 * a storm with a shelter (BRDC-WINTER-002), death seen coming (BRDC-BALANCE-001) and the last
 * monster's signs (BRDC-STORY-009).
 */
const HERE = { latitude: 61.47290805, longitude: 23.72588249, accuracy: 8 };
const SHOTS = process.env['TALE_SHOTS'];
test.use({ permissions: ['geolocation'], geolocation: HERE });
const shot = (page: Page, name: string) => (SHOTS ? page.screenshot({ path: `${SHOTS}/${name}.png` }) : Promise.resolve());

type Bag = Record<string, unknown>;
/** Put this on the table: merged into the saved tale and walker before the app next reads them. */
async function deal(page: Page, tale: Bag, walker: Bag = {}): Promise<void> {
  await page.evaluate((p) => window.sessionStorage.setItem('deal', p), JSON.stringify({ tale, walker }));
  await page.reload();
}

async function begin(page: Page): Promise<void> {
  await page.addInitScript(() => {
    window.localStorage.setItem('es3:season-ruleset', JSON.stringify({ v: 1, d: 'cards' }));
    const p = window.sessionStorage.getItem('deal');
    if (!p) return;
    window.sessionStorage.removeItem('deal');
    const { tale, walker } = JSON.parse(p) as { tale: object; walker: object };
    const at = (k: string) => JSON.parse(window.localStorage.getItem(`es3:${k}`)!) as { v: number; d: Record<string, unknown> };
    const cur = at('tale-current'), who = at('tale-adventurer');
    cur.d['tale'] = { ...(cur.d['tale'] as object), ...tale };
    who.d = { ...who.d, ...walker };
    window.localStorage.setItem('es3:tale-current', JSON.stringify(cur));
    window.localStorage.setItem('es3:tale-adventurer', JSON.stringify(who));
  });
  await openMap(page, HERE);
  await page.getByRole('button', { name: /The Night Watchman/ }).click();
  await wakeUp(page);
  await page.getByRole('button', { name: 'Walk', exact: true }).click();
}
const table = (cardId: string, over: Bag = {}): Bag => ({ encounters: 3, current: { cardId, phase: 'choose', diff: 1, events: [], arrived: 0, ...over } });

test('three ways, three prices, no gold; a storm says which way is shelter; a last nerve is warned', async ({ page }) => {
  test.setTimeout(120_000);
  await begin(page);
  const sheet = page.locator('.tale-sheet');
  const rows = sheet.locator('.tale-option');

  await deal(page, table('ticket-stub'), { mind: 5 });
  await expect(rows).toHaveCount(3);
  await expect(rows.nth(0)).toContainText('+1 clue');
  await expect(rows.nth(1)).toContainText('+3 clues · a miss: Shadow +1');
  await expect(rows.nth(2)).toContainText(/ · win /);
  const paper = await rows.evaluateAll((els) => els.map((e) => getComputedStyle(e).backgroundColor));
  expect(new Set(paper).size).toBe(1);
  await shot(page, 'r2-ways');

  await deal(page, table('statue-counting', { diff: 2, storm: true, events: ['Snowstorm: “Count with him, slowly” is shelter, one success is enough. “Find the number he waits for” needs one more.'], arrived: 1 }));
  await expect(sheet.getByText('Snowstorm · shelter: Count with him, slowly')).toBeVisible();
  await expect(rows.nth(0)).toContainText('shelter · +1 clue');
  await shot(page, 'r2-storm');

  await deal(page, table('number-called', { diff: 2 }), { mind: 2, horror: 1, insanity: 2 });
  await expect(sheet.getByText('A miss here can end this story.')).toBeVisible();
  await shot(page, 'r2-peril');

  await deal(page, { current: null, agendas: 2, actsDone: 1 });
  await expect(page.getByText('The Shadow leads 2–1. End now, and this story ends.')).toBeVisible();
  await expect(page.getByText(/one break from the end/)).toBeVisible();
  await shot(page, 'r2-cost');
});

test('the last monster shows itself as a sign, and its page keeps what was learned', async ({ page }) => {
  test.setTimeout(120_000);
  await begin(page);
  const sheet = page.locator('.tale-sheet');
  await deal(page, { ...table('sign-deep-2'), cycle: 1, chapter: 2 }, { tales: 1, attrs: { courage: 5, attention: 5, composure: 5 }, signs: { cycle: 1, seen: [1, 2], held: [1] } });
  await expect(sheet.getByText('Sign 2 of 6 · a trace')).toBeVisible();
  await expect(sheet.getByText(/Learned so far: 1\./)).toBeVisible();
  await shot(page, 'r2-sign');
  await deal(page, { current: null });
  await page.getByRole('button', { name: 'Character' }).click();
  await page.locator('.nem-teaser').first().click();
  await expect(page.locator('.nem-signs li')).toHaveCount(6);
  await expect(page.locator('.nem-signs li[data-state="held"]')).toHaveCount(1);
  await page.locator('.nem-signs').scrollIntoViewIfNeeded();
  await shot(page, 'r2-nemesis');
});
