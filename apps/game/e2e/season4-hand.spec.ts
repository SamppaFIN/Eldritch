import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { cellAt } from '@es3/core/geo';
import { beginTale, deal } from './taleDeal.js';

/**
 * Round 3 of 2026-12-26: what is with you and what is at home (BRDC-HAND-002), the step shop
 * (BRDC-STEPCOIN-002), and places with something to do (BRDC-PLACE-001).
 */
const HERE = { latitude: 61.47290805, longitude: 23.72588249, accuracy: 8 };
const SHOTS = process.env['TALE_SHOTS'];
test.use({ permissions: ['geolocation'], geolocation: HERE });
const shot = (page: Page, name: string) => (SHOTS ? page.screenshot({ path: `${SHOTS}/${name}-${page.viewportSize()!.width}.png` }) : Promise.resolve());

test('the pack: with you up to a limit, the rest at home, one tap between them', async ({ page }) => {
  test.setTimeout(120_000);
  await beginTale(page, HERE);
  await deal(page, { encounters: 2, current: null }, { items: ['watchman-lantern', 'thermos', 'ice-pick'], spells: ['snow-word'], skills: ['haggling', 'night-rounds'], home: ['amulet', 'iron-word'] });
  await page.getByRole('button', { name: 'Pack' }).click();
  const withYou = page.getByRole('list', { name: 'With you' }), home = page.getByRole('list', { name: 'At home' });
  await expect(page.getByRole('heading', { name: /^With you 6 of 6/ })).toContainText('level 1 brings the next place');
  await expect(home.getByRole('button', { name: 'Take with you: An Amulet' })).toBeDisabled();
  await shot(page, 'r3-pack-full');
  await withYou.getByRole('button', { name: 'Leave home: Haggling' }).click();
  await home.getByRole('button', { name: 'Take with you: An Amulet' }).click();
  await expect(withYou.getByText('An Amulet')).toBeVisible();
  await expect(home.getByText('Haggling')).toBeVisible();
  await expect(page.getByRole('heading', { name: /^With you 6 of 6/ })).toBeVisible();
  // Kept over a reload, and closed while a card is open.
  await deal(page, { current: { cardId: 'ticket-stub', phase: 'choose', diff: 1, events: [], arrived: 0 } });
  await page.locator('.tale-sheet').waitFor();
  const kept = await page.evaluate(() => (JSON.parse(window.localStorage.getItem('es3:tale-adventurer')!) as { d: { items: string[]; home: string[] } }).d);
  expect(kept.items).toContain('amulet');
  expect(kept.home).toEqual(['iron-word', 'haggling']);
});

test('the step counter sells for steps, and says what is missing', async ({ page }) => {
  test.setTimeout(120_000);
  await beginTale(page, HERE);
  await deal(page, { encounters: 2, current: null }, { steps: 1500, mind: 5 });
  await page.getByRole('button', { name: 'Places' }).click();
  await page.getByRole('button', { name: /The step counter/ }).click();
  const shop = page.getByRole('region', { name: 'The step counter' });
  await expect(shop.getByRole('listitem')).toHaveCount(4);
  await expect(shop.getByText(/2,400 steps short · about 1\.8 km/)).toBeVisible();
  await shot(page, 'r3-shop');
  const skill = shop.locator('li[data-kind="skill"]');
  await skill.getByRole('button').click();
  await expect(shop.getByText('you have 200 steps')).toBeVisible();
  await expect(shop.getByRole('status')).toContainText('with you now');
  await expect(skill.getByRole('button')).toBeDisabled();
  await shot(page, 'r3-shop-bought');
  await shop.getByRole('button', { name: '‹ Places' }).click();
  await expect(page.getByRole('heading', { name: /Places to walk to/ })).toBeVisible();
});

test('places: nearest first with a way there, and something to do when you stand there', async ({ page }) => {
  test.setTimeout(120_000);
  await beginTale(page, HERE);
  await deal(page, { encounters: 2, current: null }, { steps: 9000 });
  await page.getByRole('button', { name: 'Places' }).click();
  // Nothing found yet: the town's own places are goals, and the first one is named.
  await expect(page.getByText(/^Start with /)).toBeVisible();
  const rows = page.locator('.place-row');
  expect(await rows.count()).toBeGreaterThan(3);
  await expect(rows.first().locator('.place-row__when')).toHaveText(/(m|km) (north|south|east|west)|you are here/);
  await shot(page, 'r3-places');
  // The map goes there, and the pack is out of the way.
  const show = page.getByRole('button', { name: /^Show on the map/ }).first();
  const asked = (await show.getAttribute('aria-label'))!.replace('Show on the map: ', '');
  await show.click();
  await expect(page.locator('.place-rows')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Recenter the map on you' })).toBeVisible();
  // The goal is marked there, in what the sheets leave of the map.
  const goal = page.locator('.place-mark[data-goal]');
  await expect(goal).toHaveText(asked);
  await expect.poll(async () => {
    const at = (await goal.boundingBox())!, foot = (await page.locator('.walk-bar').boundingBox())!;
    return at.y > 150 && at.y + at.height < foot.y;
  }, { timeout: 8000 }).toBe(true);
  await shot(page, 'r3-map');
  // Standing at one: the button says so, its own card comes at once, and tomorrow is the next time.
  await expect(page.getByRole('button', { name: 'Places: you are at one' })).toContainText('here');
  await page.getByRole('button', { name: 'Places' }).click();
  const here = rows.filter({ hasText: 'The Boy Asks' });
  await here.getByRole('button', { name: 'Go closer' }).click();
  await expect(page.locator('.tale-sheet')).toBeVisible();
  await shot(page, 'r3-place-card');
  await deal(page, { current: null });
  await page.getByRole('button', { name: 'Places' }).click();
  await expect(here).toContainText('again tomorrow');
  await expect(here.getByRole('button', { name: 'Go closer' })).toHaveCount(0);
});

test('a shop found on the walk is marked on the map, and its door opens the back shelf', async ({ page }) => {
  test.setTimeout(120_000);
  await beginTale(page, HERE);
  const h3 = cellAt({ lat: HERE.latitude, lng: HERE.longitude });
  await deal(page, { encounters: 2, current: null }, { steps: 9000 }, { places: [{ h3, kind: 'shop', day: '2026-12-01' }] });
  await expect(page.locator('.place-mark')).toHaveText('The Shop That Should Have Closed');
  await shot(page, 'r3-shop-mark');
  await page.getByRole('button', { name: 'Places' }).click();
  await page.getByRole('button', { name: 'Go in' }).click();
  const shelf = page.getByRole('region', { name: 'The back shelf' });
  await expect(shelf.getByRole('listitem')).toHaveCount(4);
  // Straight in: no card was dealt for it.
  expect(await page.evaluate(() => (JSON.parse(window.localStorage.getItem('es3:tale-current')!) as { d: { tale: { current: unknown } } }).d.tale.current)).toBeNull();
  await shot(page, 'r3-backshelf');
  await shelf.locator('li[data-kind="item"]').first().getByRole('button').click();
  await expect(shelf.getByText('you have 5,880 steps')).toBeVisible(); // 3,900 less a fifth
});
