import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { acceptHearth, openMap as open } from './hearth.js';
import type { Page } from '@playwright/test';

/**
 * The standards claude.md §14 commits to, measured rather than assumed.
 *
 * Both halves of this were written down as targets and never checked, which is the
 * state most accessibility statements and performance budgets live in. Automated tools
 * catch about 30% of a11y defects — but 30% caught beats 100% asserted.
 */
const HERE = { latitude: 61.47290805, longitude: 23.72588249, accuracy: 8 };

test.use({ permissions: ['geolocation'], geolocation: HERE });

/** WCAG 2.2 AA is the floor, so that is what is scanned for. */
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function openMap(page: Page) {
  await open(page, HERE);
}

function report(violations: Array<{ id: string; impact?: string | null; nodes: unknown[] }>) {
  return violations
    .map((v) => `${v.impact ?? 'unknown'}: ${v.id} (${v.nodes.length} node(s))`)
    .join('\n');
}

test('the title screen has no automatable accessibility violations', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(report(results.violations)).toBe('');
});

// The mode-select screen is gone (BRDC-MODE-004); Season 4's opening takes its place here.
test('the Season 4 opening has no automatable accessibility violations', async ({ page }) => {
  await page.addInitScript(() => window.localStorage.setItem('es3:preview-s4', JSON.stringify({ v: 1, d: true })));
  await openMap(page);
  await expect(page.getByRole('heading', { name: 'Who walks tonight?' })).toBeVisible();

  const results = await new AxeBuilder({ page }).include('.tale-sheet').withTags(TAGS).analyze();
  expect(report(results.violations)).toBe('');
});

test('the map screen has no automatable accessibility violations', async ({ page }) => {
  await openMap(page);

  const results = await new AxeBuilder({ page })
    .withTags(TAGS)
    // The map canvas is MapLibre's; its internals are not ours to fix, and the game
    // state it shows is duplicated in words in the HUD.
    .exclude('.maplibregl-canvas-container')
    .analyze();
  expect(report(results.violations)).toBe('');
});

test('an open dialog has no automatable accessibility violations', async ({ page }) => {
  await openMap(page);
  await page.getByRole('button', { name: 'Menu' }).click();
  // Behind Advanced since the Sigil redesign (screen 01) — the pane above it fits a screen.
  await page.getByRole('button', { name: /^Advanced/ }).click();
  await page.getByRole('button', { name: 'Retreat from the map' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();

  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(report(results.violations)).toBe('');
});

test('headings go h1 then h2, with nothing skipped', async ({ page }) => {
  await openMap(page);
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('button', { name: /^Advanced/ }).click();
  await page.getByRole('button', { name: 'Retreat from the map' }).click();

  const levels = await page.evaluate(() =>
    [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((h) => Number(h.tagName[1])),
  );

  let previous = 0;
  for (const level of levels) {
    if (previous !== 0) expect(level - previous).toBeLessThanOrEqual(1);
    previous = level;
  }
});

test('every interactive element can be reached and shows where focus is', async ({ page }) => {
  // "Close your eyes and navigate with the keyboard only" — ch.4's own test.
  await openMap(page);

  const reached = new Set<string>();
  for (let i = 0; i < 15; i++) {
    await page.keyboard.press('Tab');
    const focused = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const style = getComputedStyle(el);
      return {
        label: el.getAttribute('aria-label') ?? el.textContent?.trim().slice(0, 40) ?? el.tagName,
        outline: style.outlineStyle,
        width: style.outlineWidth,
      };
    });
    if (!focused) continue;
    reached.add(focused.label);
    // outline: none is banned. A focus ring that is not there is a focus ring
    // nobody can follow.
    expect(focused.outline, `no focus ring on "${focused.label}"`).not.toBe('none');
    expect(focused.width, `zero-width focus ring on "${focused.label}"`).not.toBe('0px');
  }

  // Both HUD controls, at least.
  expect(reached.size).toBeGreaterThanOrEqual(2);
});

test('the page still works at 200% zoom without scrolling sideways', async ({ page }) => {
  await openMap(page);
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '32px';
  });
  await page.waitForTimeout(400);

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
  await expect(page.getByRole('button', { name: 'Menu' })).toBeVisible();
});

test('Core Web Vitals stay inside the budget', async ({ page }) => {
  // claude.md §14: LCP < 2.5 s, CLS < 0.1. Measured on the title screen, which is
  // what a player waits for; the map is code-split and loads on a deliberate tap.
  await page.goto('/', { waitUntil: 'load' });
  await page.waitForTimeout(2_500);

  const vitals = await page.evaluate(
    () =>
      new Promise<{ lcp: number; cls: number }>((resolve) => {
        let lcp = 0;
        let cls = 0;

        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) lcp = entry.startTime;
        }).observe({ type: 'largest-contentful-paint', buffered: true });

        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            const shift = entry as PerformanceEntry & { value: number; hadRecentInput: boolean };
            // Shifts within 500 ms of an interaction are the user's doing, not ours.
            if (!shift.hadRecentInput) cls += shift.value;
          }
        }).observe({ type: 'layout-shift', buffered: true });

        setTimeout(() => resolve({ lcp, cls }), 600);
      }),
  );

  expect(vitals.lcp, `LCP ${Math.round(vitals.lcp)} ms`).toBeLessThan(2_500);
  expect(vitals.cls, `CLS ${vitals.cls.toFixed(3)}`).toBeLessThan(0.1);
});

test('nothing shifts under the player as the map arrives', async ({ page }) => {
  // CLS on a map application is the least forgivable kind: a control that moves
  // while a thumb is heading for it.
  await page.goto('/');
  await page.getByRole('button', { name: 'Begin the Awakening' }).click();
  await acceptHearth(page, HERE);
  await expect(page.locator('.es-player__core')).toBeVisible({ timeout: 20_000 });

  const cls = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        let total = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            const shift = entry as PerformanceEntry & { value: number; hadRecentInput: boolean };
            if (!shift.hadRecentInput) total += shift.value;
          }
        }).observe({ type: 'layout-shift', buffered: true });
        setTimeout(() => resolve(total), 1_500);
      }),
  );

  expect(cls, `CLS ${cls.toFixed(3)} across the map transition`).toBeLessThan(0.1);
});

/*
 * Sigil §02, the daylight clause. Direct sun is the one condition glass cannot win, and
 * this game is played in it — so the flip has to be a real switch that reaches every pane,
 * not a token nobody can turn on.
 */
test('daylight mode trades the glass for a solid plate, everywhere at once', async ({ page }) => {
  await openMap(page);

  // The HUD's own pane: always mounted, always on screen. The first `.es-glass` in the
  // document is a sheet that has not been opened yet.
  const pane = page.locator('.hud__panel');
  await expect(pane).toBeVisible({ timeout: 20_000 });
  const blurred = await pane.evaluate((el) => getComputedStyle(el).backdropFilter);
  expect(blurred).toContain('blur');

  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('switch', { name: /Daylight mode/ }).click();
  await page.keyboard.press('Escape');

  // One attribute on the root, so a pane that has not mounted yet is already covered.
  await expect(page.locator('html')).toHaveAttribute('data-daylight', '');
  await expect
    .poll(() => pane.evaluate((el) => getComputedStyle(el).backdropFilter), { timeout: 5_000 })
    .toBe('none');

  /*
   * And a surface that is *not* a GlassPane (BRDC-SIGIL-006).
   *
   * The assertion above passed for a year while daylight mode was half-broken, because
   * `.hud__panel` is an `.es-glass` and the flip was a rule scoped to that class. Eight
   * other surfaces wrote their own `backdrop-filter` — the camera control, the map
   * notices, the claim burst, the modal backdrop — and every one of them kept blurring in
   * direct sun, which is the single condition this mode exists for. The handoff asks for
   * a token flip; this is the assertion that tells the difference between the two.
   */
  const control = page.locator('.camera-control:not(.camera-control--yields)');
  await expect(control).toBeVisible();
  await expect
    .poll(() => control.evaluate((el) => getComputedStyle(el).backdropFilter), { timeout: 5_000 })
    .toBe('none');
});
