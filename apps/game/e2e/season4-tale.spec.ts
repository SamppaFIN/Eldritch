import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { openMap, wakeUp } from './hearth.js';
import { playRoute } from './playback.js';

/**
 * BRDC-FAST-001 — Season 4's preview: a calling tapped in the opening text starts the story,
 * a card arrives on the walk, a roll, the epilogue; the demo walk does the same without
 * walking. Behind the `?s4` flag; everyone else sees Season 3.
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

/**
 * A visit: 54 m east to `to`, then two slow laps 15 m around it — the way a walker lingers
 * at a place. Fixes 10 s apart.
 */
function gpxVisit(to: { lat: number; lng: number }): string {
  const t0 = Date.UTC(2026, 11, 1, 9);
  const mLat = 1 / 111_320, mLng = 1 / (111_320 * Math.cos((to.lat * Math.PI) / 180));
  const approach = Array.from({ length: 6 }, (_, i) => ({ lat: to.lat, lng: to.lng + (i - 6) * 9 * mLng }));
  const laps = Array.from({ length: 17 }, (_, i) => {
    const a = Math.PI + (i * Math.PI) / 4;
    return { lat: to.lat + 15 * Math.sin(a) * mLat, lng: to.lng + 15 * Math.cos(a) * mLng };
  });
  const body = [...approach, ...laps]
    .map((p, i) => `<trkpt lat="${p.lat}" lon="${p.lng}"><time>${new Date(t0 + i * 10_000).toISOString()}</time></trkpt>`)
    .join('');
  return `<?xml version="1.0"?><gpx version="1.1" creator="test"><trk><trkseg>${body}</trkseg></trk></gpx>`;
}

/** Answer whatever the card asks, then walk on. */
async function resolve(page: Page, onResult?: () => Promise<void>): Promise<void> {
  // A monster is a fight of up to three rounds (combat.ts): keep choosing until it ends.
  const walkOn = page.getByRole('button', { name: 'Walk on' });
  const keep = page.getByRole('button', { name: 'Keep it' });
  const option = page.locator('.tale-sheet .tale-option:not([disabled])').first();
  // One success short asks first: whatever the card asks next, wait for it, not for a fixed time.
  const ask = walkOn.or(keep).or(option).first();
  for (let round = 0; round < 8 && !(await walkOn.isVisible().catch(() => false)); round += 1) {
    if (!(await ask.waitFor({ timeout: 3_000 }).then(() => true, () => false))) break;
    if (await walkOn.isVisible()) break;
    await (await keep.isVisible() ? keep : option).click();
    await page.waitForTimeout(300);
  }
  await onResult?.();
  await walkOn.click();
}

const shot = (page: Page, name: string) => (SHOTS ? page.screenshot({ path: `${SHOTS}/${name}.png` }) : Promise.resolve());

test('Season 4 preview: a story begins, a card arrives on the walk, the tale ends', async ({ page }) => {
  test.setTimeout(180_000);
  await page.addInitScript(() => window.localStorage.setItem('es3:preview-s4', JSON.stringify({ v: 1, d: true })));
  await openMap(page, HERE);

  // One tap: the calling's name in the opening text begins the story (Infinite 2026-12-02).
  await expect(page.getByRole('heading', { name: 'Who walks tonight?' })).toBeVisible();
  await expect(page.locator('.hud')).toHaveCount(0);
  await shot(page, 'tale-create');
  await page.getByRole('button', { name: /The Night Watchman/ }).click();
  await expect(page.getByRole('heading', { name: 'Who walks tonight?' })).toHaveCount(0);
  await expect(page.locator('.tale-sheet[data-kind="prelude"]')).toBeVisible();
  await shot(page, 'tale-prelude');
  await wakeUp(page);
  await page.getByRole('button', { name: 'Walk', exact: true }).click();

  // Six and a half minutes of walking at ×60: the first card comes after a minute and 50 m.
  await playRoute(page, { text: gpxNorth(40), name: 'north.gpx' }, 60);
  const card = page.locator('.tale-sheet');
  await expect(card).toBeVisible({ timeout: 20_000 });
  await shot(page, 'tale-card');

  await resolve(page);

  await page.getByRole('button', { name: 'End the walk' }).click();
  await expect(page.locator('.tale-sheet[data-kind="epilogue"]')).toBeVisible();
  await shot(page, 'tale-epilogue');
  await page.locator('.tale-sheet[data-kind="epilogue"]').getByRole('button', { name: 'Close' }).click();
  // Ended is ended: today's act waits, and goes on with a tap (BRDC-FAST-007).
  await expect(page.locator('.walk-bar__next')).toContainText(/^Act \d waits at \d\/\d clues$/);
  await expect(page.getByRole('button', { name: /^Go on with Act \d$/ })).toBeVisible();
  await shot(page, 'tale-bar');
});

test('the demo walk: tap a calling, the phone walks the lake, cards come (Infinite 2026-12-02)', async ({ page }) => {
  test.setTimeout(180_000);
  await page.addInitScript(() => window.localStorage.setItem('es3:preview-s4', JSON.stringify({ v: 1, d: true })));
  await openMap(page, HERE);
  await page.getByRole('button', { name: /demo walk/ }).click();
  await expect(page.getByRole('button', { name: '← Exit demo' })).toBeVisible();
  await page.getByRole('button', { name: /The Medium/ }).click();
  await expect(page.getByRole('group', { name: 'Demo walk' })).toBeVisible();
  await wakeUp(page);
  await page.getByRole('button', { name: 'Walk', exact: true }).click();
  await page.getByRole('button', { name: /Speed ×8/ }).click(); // ×16

  // A card within seconds; the walker waits while it is open.
  const card = page.locator('.tale-sheet');
  await expect(card).toBeVisible({ timeout: 30_000 });
  await shot(page, 'tale-demo-card');
  const where = await page.locator('.walk-bar__where').textContent();
  await page.waitForTimeout(1500);
  expect(await page.locator('.walk-bar__where').textContent()).toBe(where);
  await resolve(page);
  await shot(page, 'tale-demo-walk');

  // "Simuloi seuraavaan korttiin": the wait skipped, the next card now.
  await expect(card).toHaveCount(0);
  await page.getByRole('button', { name: 'Next card →' }).click();
  await expect(card).toBeVisible();
  await expect(card.locator('.tale-side')).toHaveText('card 2');
  await resolve(page);

  // Out of the demo, the real story is untouched: still no walker chosen.
  // At ×16 the next card can open over the button on a busy machine: answer it, then leave.
  // A slow click can have left already: then there is no button to try again.
  const out = page.getByRole('heading', { name: 'Who walks tonight?' });
  await expect(async () => {
    if (await out.isVisible()) return;
    if (await card.isVisible()) await resolve(page);
    await page.getByRole('button', { name: 'Exit demo' }).click({ timeout: 1_500 });
  }).toPass({ timeout: 60_000 });
  await expect(out).toBeVisible();
  await expect(page.getByRole('group', { name: 'Demo walk' })).toHaveCount(0);
});

test('a landmark deals its own card: the healing shrine mends (BRDC-ANCHOR-001)', async ({ page }) => {
  test.setTimeout(180_000);
  await page.addInitScript(() => window.localStorage.setItem('es3:preview-s4', JSON.stringify({ v: 1, d: true })));
  await openMap(page, HERE);
  await page.getByRole('button', { name: /The Medium/ }).click();
  await wakeUp(page);
  await page.getByRole('button', { name: 'Walk', exact: true }).click();

  // Walk to the shrine and linger: once a minute and 50 m have passed, the place's own card
  // comes before the deck's. ×10, not ×60: playback flushes the trail once a real second,
  // and at ×60 that is a whole minute of walking per flush.
  const shrine = { lat: 61.47295360880876, lng: 23.726675342590156 };
  await playRoute(page, { text: gpxVisit(shrine), name: 'shrine.gpx' }, 10);
  const card = page.locator('.tale-sheet[data-kind="landmark"]');
  await expect(card).toBeVisible({ timeout: 20_000 });
  await expect(card.getByRole('heading', { name: 'The Healing Shrine' })).toBeVisible();
  await expect(card.getByText('Landmark · Find')).toBeVisible();
  await shot(page, 'tale-landmark');
  await page.getByRole('button', { name: 'Walk on' }).click();
  await expect(card).toHaveCount(0);
});

test('without the flag, Season 3 is untouched', async ({ page }) => {
  await openMap(page, HERE);
  await expect(page.getByRole('heading', { name: 'Who walks tonight?' })).toHaveCount(0);
  await expect(page.locator('.hud')).toBeVisible();
});

test('the pack: who you are, what you carry, and the calm pace (BRDC-ADVENTURER-001)', async ({ page }) => {
  await page.addInitScript(() => window.localStorage.setItem('es3:preview-s4', JSON.stringify({ v: 1, d: true })));
  await openMap(page, HERE);
  await page.getByRole('button', { name: /The Dockworker/ }).click();
  await wakeUp(page);
  await page.getByRole('button', { name: 'Walk', exact: true }).click();
  await page.getByRole('button', { name: 'Pack', exact: true }).click();
  const pack = page.locator('.tale-sheet[data-kind="landmark"]');
  await expect(pack.getByRole('heading', { name: 'The Dockworker' })).toBeVisible();
  await expect(pack.getByText('Mara’s Crowbar')).toBeVisible();
  // Character · Pack · Places (BRDC-HUD-015): growth on its own view.
  await pack.getByRole('tab', { name: 'Character' }).click();
  await expect(pack.getByText('Insanity', { exact: true })).toBeVisible();
  await expect(pack.getByRole('progressbar', { name: /Experience/ })).toBeVisible();
  const calm = pack.getByRole('button', { name: /Calm pace/ });
  await expect(calm).toHaveAttribute('aria-pressed', 'false');
  await calm.click();
  await expect(calm).toHaveAttribute('aria-pressed', 'true');
  await shot(page, 'tale-pack');
  await page.getByRole('button', { name: 'Back to the walk' }).click();
  await expect(pack).toHaveCount(0);

  // The phone's back button closes the pack and stays in the game (issue #15).
  await page.getByRole('button', { name: 'Pack', exact: true }).click();
  await expect(pack).toBeVisible();
  await page.goBack();
  await expect(pack).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Pack', exact: true })).toBeVisible();

  // Tiles explain themselves (issue #14).
  await page.getByRole('button', { name: /^Mind .*what is this\?/ }).click();
  const term = page.getByRole('dialog', { name: 'Mind' });
  await expect(term).toBeVisible();
  await term.getByRole('button', { name: 'Horror' }).click();
  await expect(page.getByRole('dialog', { name: 'Horror' })).toBeVisible();
  await page.getByRole('button', { name: 'Close' }).click();
  await expect(page.getByRole('dialog', { name: 'Horror' })).toHaveCount(0);
});

test('a story told: into the Chronicles, one item handed on (SEASON4-RULES §4)', async ({ page }) => {
  await page.addInitScript(() => {
    const told = {
      name: 'Mara', cls: 'dockworker', attrs: { courage: 4, attention: 1, composure: 1 }, mind: 3, horror: 0, insanity: 5,
      madness: ['saved-chair'], items: ['crowbar', 'ice-pick'], skills: [], spells: [], xp: 0, levels: 1, steps: 0,
      restDay: '2026-12-01', tales: 14, ended: true, anchors: {}, born: '2026-12-01', acts: 11, gen: 2,
    };
    window.localStorage.setItem('es3:preview-s4', JSON.stringify({ v: 1, d: true }));
    window.localStorage.setItem('es3:tale-adventurer', JSON.stringify({ v: 1, d: told }));
  });
  await openMap(page, HERE);
  const end = page.locator('.tale-sheet[data-kind="madness"]');
  await expect(end.getByRole('heading', { name: 'Mara’s story is told' })).toBeVisible();
  await shot(page, 'tale-told');
  await end.getByRole('button', { name: /Ice Pick/ }).click();
  await expect(page.getByRole('heading', { name: 'Who walks tonight?' })).toBeVisible();
  await expect(page.getByText(/You will carry Ice Pick, left to you by Mara/)).toBeVisible();
  await page.getByRole('button', { name: /The Medium/ }).click();
  await wakeUp(page);
  await page.getByRole('button', { name: 'Walk', exact: true }).click();
  await page.getByRole('button', { name: 'Pack', exact: true }).click();
  const pack = page.locator('.tale-sheet[data-kind="landmark"]');
  await expect(pack.getByText(/Ice Pick/).first()).toBeVisible();
  await expect(pack.getByText(/heirloom/)).toBeVisible();
  await pack.getByRole('tab', { name: 'Character' }).click();
  await expect(pack.getByRole('heading', { name: 'The Chronicles' })).toBeVisible();
  await expect(pack.getByText(/Mara/)).toBeVisible();
});

test('Season 4 maps only the ground: a hex is not a button, and there is no Keep (Infinite 2026-12-05)', async ({ page }) => {
  await page.addInitScript(() => window.localStorage.setItem('es3:preview-s4', JSON.stringify({ v: 1, d: true })));
  await openMap(page, HERE);
  await page.getByRole('button', { name: /The Surveyor/ }).click();
  await wakeUp(page);
  await page.getByRole('button', { name: 'Walk', exact: true }).click();
  // Where the player stands — the Hearth's own hex — and two beside it.
  const view = page.viewportSize()!;
  for (const [dx, dy] of [[0, 0], [45, 10], [-40, 35]] as const) {
    await page.mouse.click(view.width / 2 + dx, view.height / 2 + dy);
    await page.waitForTimeout(400);
  }
  await expect(page.locator('.cell-panel')).toHaveCount(0);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await shot(page, 'tale-ground-only');
});

test('a new adventurer is welcomed in three pages; a card keeps its numbers behind Details (BRDC-ONBOARD-010, BRDC-UI2030-006)', async ({ page }) => {
  test.setTimeout(180_000);
  await page.addInitScript(() => window.localStorage.setItem('es3:preview-s4', JSON.stringify({ v: 1, d: true })));
  await openMap(page, HERE);
  await expect(page.getByText(/^Welcome, adventurer\./)).toBeVisible();
  await page.getByRole('button', { name: /demo walk/ }).click();
  await page.getByRole('button', { name: /The Librarian/ }).click();
  await expect(page.getByRole('heading', { name: 'Welcome, Librarian' })).toBeVisible();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'How a walk goes' })).toBeFocused();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.getByText('Chapter 1 of 7')).toBeVisible();
  await expect(page.getByText(/^Act 1 · 0\/4 clues$/)).toBeVisible();
  await expect(page.getByText(/^Level 0 · 0\/\d+ XP$/)).toBeVisible();
  await page.getByRole('button', { name: 'I am awake' }).click();

  // The prelude: the monster on one line, its story behind it.
  await expect(page.getByText('Something waits')).toBeVisible();
  await expect(page.getByText('If it wakes.')).toBeHidden();
  await page.getByText('Something waits').click();
  await expect(page.getByText('If it wakes.')).toBeVisible();
  await page.getByRole('button', { name: 'Walk', exact: true }).click();

  await page.getByRole('button', { name: 'Next card →' }).click();
  const card = page.locator('.tale-sheet');
  await expect(card.locator('.tale-option').first()).toBeVisible();
  await expect(card.getByText(/ · need \d/)).toHaveCount(0);
  await card.getByRole('button', { name: 'Details' }).click();
  await expect(card.getByText(/ · need \d/).first()).toBeVisible();
  await card.getByRole('button', { name: 'Details' }).click();
  await resolve(page, async () => {
    // Nothing is lost: the lines the sum was made of are one tap away.
    await expect(card.locator('.tale-more .tale-events')).toBeHidden();
    await card.getByText('What happened').click();
    await expect(card.locator('.tale-more .tale-events')).toBeVisible();
  });
});
