/**
 * Play sessions for the play-tester (`.claude/agents/pelitestaaja.md`): not tests that pass
 * or fail on rules, but a player's evening written down screen by screen.
 *
 * - `ensimmainen-ilta` — a new player, the demo walk around the lake: a calling, the
 *   prelude, every card to the end of the lap, the pack once, the epilogue.
 * - `oikea-kavely` — a real walk played back from GPS fixes: the bar between cards.
 * - `tarina-paattyy` — a story at its end: the Chronicles, the heirloom, the next walker.
 *
 * `PLAYTEST_CALLING` (e.g. `Medium`) picks the calling, `PLAYTEST_STYLE` the player:
 * `careful` (most dice, help when offered), `bold` (the harder way), `random` (default).
 * Output: `playtest-results/<time>/<scenario>/` — pictures, `journal.md`, `journal.json`.
 */
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { openMap } from '../e2e/hearth.js';
import { playRoute } from '../e2e/playback.js';
import { Journal } from './journal.js';

const HERE = { latitude: 61.47290805, longitude: 23.72588249, accuracy: 8 };
const STYLE = (process.env['PLAYTEST_STYLE'] ?? 'random') as 'careful' | 'bold' | 'random';
const CALLING = process.env['PLAYTEST_CALLING'] ?? '';
test.use({ permissions: ['geolocation'], geolocation: HERE });

const preview = (page: Page) => page.addInitScript(() => window.localStorage.setItem('es3:preview-s4', JSON.stringify({ v: 1, d: true })));
const visible = (l: ReturnType<Page['locator']>) => l.isVisible().catch(() => false);
/** Visible within `ms`, or not at all. */
const appears = (l: ReturnType<Page['locator']>, ms: number) => l.waitFor({ state: 'visible', timeout: ms }).then(() => true, () => false);
const pick = <T,>(xs: readonly T[]): T => xs[Math.floor(Math.random() * xs.length)]!;

/** The opening: a calling, by name or at random. */
async function chooseCalling(page: Page, j: Journal): Promise<string> {
  await expect(page.getByRole('heading', { name: 'Who walks tonight?' })).toBeVisible({ timeout: 30_000 });
  await j.look('opening');
  const callings = page.locator('.tale-calling');
  const names = await callings.evaluateAll((bs) => bs.map((b) => b.getAttribute('aria-label') ?? ''));
  const i = CALLING ? Math.max(0, names.findIndex((n) => n.includes(CALLING))) : Math.floor(Math.random() * names.length);
  await j.tap(callings.nth(i), `calling: ${names[i]}`);
  return names[i] ?? '';
}

interface Played {
  title: string;
  kind: string;
  choice: string;
  outcome: string;
  extras: string[];
  deeper: boolean;
}

/** One card, played the way this player plays. */
async function playCard(page: Page, j: Journal, n: number): Promise<Played> {
  const sheet = page.locator('.tale-sheet').last();
  const seen = await j.look(`card-${n}`);
  const played: Played = { title: seen.title ?? '', kind: seen.kind ?? '', choice: '', outcome: '', extras: [], deeper: false };
  const options = sheet.locator('.tale-option:not([disabled])');
  const walkOn0 = page.getByRole('button', { name: 'Walk on' });
  // A monster is a fight of up to three rounds: choose again until the card ends (v0.15.0).
  for (let round = 0; round < 4 && !(await visible(walkOn0)); round += 1) {
  const count = await options.count();
  if (!count) break;
  {
    for (const extra of await sheet.locator('.tale-hand__spend button').all()) {
      const name = (await extra.innerText()).trim();
      // Careful spends a skill when it has one; bold trusts its own dice; random dabbles.
      const want = STYLE === 'careful' ? !/Mythos|Give up/.test(name) && played.extras.length === 0 : STYLE === 'random' && Math.random() < 0.3;
      if (want) {
        await j.tap(extra, `add: ${name}`);
        played.extras.push(name);
      }
    }
    const odds = await options.locator('.tale-option__odds').allInnerTexts();
    const dice = odds.map((o) => Number.parseInt(o, 10) || 0);
    const i = STYLE === 'careful' ? dice.indexOf(Math.max(...dice)) : STYLE === 'bold' ? count - 1 : Math.floor(Math.random() * count);
    played.choice = (await options.nth(i).locator('.tale-option__label').innerText()).trim();
    await j.tap(options.nth(i), `option ${i + 1}: ${played.choice} (${odds[i]})`);
    const keep = page.getByRole('button', { name: 'Keep it' });
    if (await appears(keep, 1_500)) {
      await j.look(`card-${n}-roll`);
      const help = page.locator('.tale-sheet .tale-actions button').filter({ hasNotText: 'Keep it' }).first();
      if (STYLE !== 'bold' && (await visible(help))) await j.tap(help, 'help with the roll');
      if (await visible(keep)) await j.tap(keep, 'keep the roll');
    }
  }
  }
  const walkOn = page.getByRole('button', { name: 'Walk on' });
  await expect(walkOn).toBeVisible({ timeout: 10_000 });
  const result = await j.look(`card-${n}-result`);
  played.outcome = result.text.split('\n').filter((l) => /^[+−]|clue|Mind|Shadow|Act|Horror|wound/i.test(l)).join(' · ');
  const deeper = page.getByRole('button', { name: 'Deeper?' });
  if (STYLE !== 'careful' && (await visible(deeper)) && (STYLE === 'bold' || Math.random() < 0.4)) {
    await j.tap(deeper, 'deeper');
    played.deeper = true;
    await j.look(`card-${n}-deeper`);
  }
  await j.tap(walkOn, 'walk on');
  return played;
}

test('ensimmainen-ilta: a new player walks the demo lap to its end', async ({ page }) => {
  test.setTimeout(12 * 60_000);
  const j = new Journal(page, 'ensimmainen-ilta');
  await preview(page);
  await openMap(page, HERE);
  await j.tap(page.getByRole('button', { name: /demo walk/ }), 'try the demo walk');
  const calling = await chooseCalling(page, j);
  await expect(page.locator('.tale-sheet[data-kind="prelude"]')).toBeVisible();
  await j.look('prelude');
  for (const next = page.getByRole('button', { name: 'Next', exact: true }); await visible(next); ) await j.tap(next, 'welcome, next page');
  await j.tap(page.getByRole('button', { name: 'I am awake' }), 'welcome');
  await j.tap(page.getByRole('button', { name: 'Walk', exact: true }), 'walk');
  await j.tap(page.getByRole('button', { name: /Speed ×8/ }), 'faster');
  await j.look('walking');

  const cards: Played[] = [];
  let firstCardMs: number | null = null;
  const started = Date.now();
  const epilogue = page.locator('.tale-sheet[data-kind="epilogue"]');
  while (Date.now() - started < 9 * 60_000) {
    const card = page.locator('.tale-sheet .tale-option, .tale-sheet button:has-text("Walk on")').first();
    await expect(card.or(epilogue)).toBeVisible({ timeout: 120_000 });
    if (await visible(epilogue)) break;
    firstCardMs ??= Date.now() - started;
    cards.push(await playCard(page, j, cards.length + 1));
    if (cards.length === 2) {
      await j.tap(page.getByRole('button', { name: 'Pack', exact: true }), 'open the pack');
      await j.look('pack');
      await j.tap(page.getByRole('button', { name: 'Back to the walk' }), 'close the pack');
    }
    if (cards.length % 3 === 0) await j.look(`between-${cards.length}`);
  }
  await expect(epilogue).toBeVisible();
  await j.look('epilogue');
  await j.tap(epilogue.getByRole('button').last(), 'close the epilogue');
  await j.look('after');
  j.close({
    calling, style: STYLE, cards: cards.length, firstCardSeconds: firstCardMs && Math.round(firstCardMs / 1000),
    played: cards, sameTitleTwice: cards.length - new Set(cards.map((c) => c.title)).size,
    wordsPerCard: j.looks.filter((l) => /^card-\d+$/.test(l.label)).map((l) => l.words),
    tapsTotal: j.looks.reduce((s, l) => s + l.taps, 0),
  });
});

/** A straight walk north: fixes 10 s and 12 m apart (4.3 km/h). */
function gpxNorth(n: number): string {
  const t0 = Date.UTC(2026, 11, 1, 18);
  const body = Array.from({ length: n }, (_, i) => {
    const lat = HERE.latitude + (i * 12) / 111_320;
    return `<trkpt lat="${lat}" lon="${HERE.longitude}"><time>${new Date(t0 + i * 10_000).toISOString()}</time></trkpt>`;
  }).join('');
  return `<?xml version="1.0"?><gpx version="1.1" creator="playtest"><trk><trkseg>${body}</trkseg></trk></gpx>`;
}

test('oikea-kavely: a real walk, and what the bar says between cards', async ({ page }) => {
  test.setTimeout(6 * 60_000);
  const j = new Journal(page, 'oikea-kavely');
  await preview(page);
  await openMap(page, HERE);
  const calling = await chooseCalling(page, j);
  await j.look('prelude');
  for (const next = page.getByRole('button', { name: 'Next', exact: true }); await visible(next); ) await j.tap(next, 'welcome, next page');
  await j.tap(page.getByRole('button', { name: 'I am awake' }), 'welcome');
  await j.tap(page.getByRole('button', { name: 'Walk', exact: true }), 'walk');
  await j.look('standing-still');
  // Not awaited: the walk goes on while cards are read, as it does in a pocket.
  const walking = playRoute(page, { text: gpxNorth(60), name: 'north.gpx' }, 15);
  await page.waitForTimeout(3_000);
  await j.look('walking');
  // A player taps the ground they stand on: what opens?
  await j.tap(page.locator('.maplibregl-canvas'), 'tap the hex underfoot');
  await j.look('tap-hex');
  const cards: Played[] = [];
  await walking;
  // Cards that came on the walk, read one by one; the bar between them is what a walker sees.
  const open = page.locator('.tale-sheet .tale-option, .tale-sheet button:has-text("Walk on")').first();
  while (cards.length < 8 && (await appears(open, 20_000))) {
    cards.push(await playCard(page, j, cards.length + 1));
    await j.look(`bar-after-${cards.length}`);
  }
  await j.tap(page.getByRole('button', { name: 'End the walk' }), 'end the walk');
  await j.look('epilogue');
  j.close({ calling, style: STYLE, cards: cards.length, played: cards });
});

test('tarina-paattyy: a story at its end, and the next walker', async ({ page }) => {
  test.setTimeout(3 * 60_000);
  const j = new Journal(page, 'tarina-paattyy');
  await page.addInitScript(() => {
    const told = {
      name: 'Mara', cls: 'dockworker', attrs: { courage: 4, attention: 2, composure: 1 }, mind: 2, horror: 2, insanity: 5,
      madness: ['saved-chair'], items: ['crowbar', 'ice-pick'], skills: [], spells: [], xp: 4, levels: 2, steps: 900,
      restDay: '2026-12-04', tales: 14, ended: true, anchors: {}, born: '2026-12-01', acts: 11, gen: 2,
    };
    window.localStorage.setItem('es3:preview-s4', JSON.stringify({ v: 1, d: true }));
    window.localStorage.setItem('es3:tale-adventurer', JSON.stringify({ v: 1, d: told }));
  });
  await openMap(page, HERE);
  const end = page.locator('.tale-sheet[data-kind="madness"]');
  await expect(end).toBeVisible({ timeout: 30_000 });
  await j.look('story-told');
  const items = end.locator('.pack-heirlooms button');
  const passed = pick(await items.all());
  await j.tap(passed, `hand on: ${(await passed.innerText()).split('—')[0]?.trim()}`);
  const calling = await chooseCalling(page, j);
  await j.look('prelude');
  for (const next = page.getByRole('button', { name: 'Next', exact: true }); await visible(next); ) await j.tap(next, 'welcome, next page');
  await j.tap(page.getByRole('button', { name: 'I am awake' }), 'welcome');
  await j.tap(page.getByRole('button', { name: 'Walk', exact: true }), 'walk');
  await j.tap(page.getByRole('button', { name: 'Pack', exact: true }), 'open the pack');
  await j.look('pack');
  j.close({ calling, style: STYLE });
});
