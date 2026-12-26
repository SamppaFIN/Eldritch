import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { beginTale, deal } from './taleDeal.js';

/**
 * Round 4 of 2026-12-26: a light moment between the hard ones (BRDC-EVENT-003), second beats
 * from the card's own world (BRDC-LORE-011), and foes with a rule each (BRDC-MONSTER-002).
 */
const HERE = { latitude: 61.47290805, longitude: 23.72588249, accuracy: 8 };
const SHOTS = process.env['TALE_SHOTS'];
test.use({ permissions: ['geolocation'], geolocation: HERE });
const shot = (page: Page, name: string) => (SHOTS ? page.screenshot({ path: `${SHOTS}/${name}-${page.viewportSize()!.width}.png` }) : Promise.resolve());
const card = (cardId: string, more: object = {}) => ({ encounters: 4, current: { cardId, phase: 'choose', diff: 1, events: [], arrived: 0, ...more } });
const who = (page: Page) => page.evaluate(() => (JSON.parse(window.localStorage.getItem('es3:tale-adventurer')!) as { d: { steps: number; owed?: { id: string }[] } }).d);

test('an interlude: two answers, no odds, and it is remembered', async ({ page }) => {
  test.setTimeout(120_000);
  await beginTale(page, HERE);
  await deal(page, card('choir-raffle'), { steps: 1000 });
  const sheet = page.locator('.tale-sheet[data-kind="interlude"]');
  await expect(sheet.getByText('No dice, no Shadow. Whatever you say is fine.')).toBeVisible();
  await expect(sheet.getByRole('group', { name: 'Choose an answer' }).getByRole('button')).toHaveCount(2);
  await expect(sheet.getByText(/%|dice? of|in 6/)).toHaveCount(0);
  await shot(page, 'r4-interlude');
  await sheet.getByRole('button', { name: 'Buy one, for 200 steps' }).click();
  await expect(sheet.getByText('−200 steps', { exact: true })).toBeVisible();
  await expect(sheet.getByText('The rising dark')).toHaveCount(0);
  await shot(page, 'r4-interlude-said');
  expect((await who(page)).owed?.map((o) => o.id)).toEqual(['choir-raffle']);
  await sheet.getByRole('button', { name: 'Walk on' }).click();
  await expect(sheet).toHaveCount(0);
});

test('an old answer comes back with a later card, in its own words', async ({ page }) => {
  test.setTimeout(120_000);
  await beginTale(page, HERE);
  await deal(page, card('night-bakery', { back: 'The angler from the car park waves you over. He has caught something at last, and it is yours. You never even missed it.', events: ['Mind +2.'], arrived: 1 }));
  await expect(page.locator('.tale-back')).toContainText('The angler from the car park');
  await shot(page, 'r4-back');
});

test('a scene goes on in its own world, and a new foe says its rule', async ({ page }) => {
  test.setTimeout(120_000);
  await beginTale(page, HERE);
  await deal(page, { encounters: 4, current: { cardId: 'bus-shelter', phase: 'then', diff: 1, events: [], arrived: 0, first: { pass: true, faces: [5, 6], need: 1, successes: 2, optionIndex: 0, message: 'You let it go by.' } } });
  await expect(page.locator('.tale-then')).toContainText('sticky note');
  await expect(page.getByRole('button', { name: /Run after the bus/ })).toBeVisible();
  await shot(page, 'r4-beat');
  await deal(page, card('icicle-chorister'));
  await expect(page.locator('.tale-sheet[data-kind="monster"]')).toBeVisible();
  await shot(page, 'r4-foe');
});
