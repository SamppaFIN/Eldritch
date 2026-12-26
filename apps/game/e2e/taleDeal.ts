import type { Page } from '@playwright/test';
import { openMap, wakeUp } from './hearth.js';

/** A story set to a known point: merged into the saved tale and walker before the app reads them. */
export type Bag = Record<string, unknown>;
export async function deal(page: Page, tale: Bag, walker: Bag = {}, saved: Bag = {}): Promise<void> {
  await page.evaluate((p) => window.sessionStorage.setItem('deal', p), JSON.stringify({ tale, walker, saved }));
  await page.reload();
}

/** Season 4 under its own ruleset, a walker chosen, the first walk begun. */
export async function beginTale(page: Page, here: { latitude: number; longitude: number; accuracy: number }, calling = /The Night Watchman/): Promise<void> {
  await page.addInitScript(() => {
    window.localStorage.setItem('es3:season-ruleset', JSON.stringify({ v: 1, d: 'cards' }));
    const p = window.sessionStorage.getItem('deal');
    if (!p) return;
    window.sessionStorage.removeItem('deal');
    const { tale, walker, saved } = JSON.parse(p) as { tale: object; walker: object; saved: object };
    const at = (k: string) => JSON.parse(window.localStorage.getItem(`es3:${k}`)!) as { v: number; d: Record<string, unknown> };
    const cur = at('tale-current'), who = at('tale-adventurer');
    cur.d = { ...cur.d, ...saved, tale: { ...(cur.d['tale'] as object), ...tale } };
    who.d = { ...who.d, ...walker };
    window.localStorage.setItem('es3:tale-current', JSON.stringify(cur));
    window.localStorage.setItem('es3:tale-adventurer', JSON.stringify(who));
  });
  await openMap(page, here);
  await page.getByRole('button', { name: calling }).click();
  await wakeUp(page);
  await page.getByRole('button', { name: 'Walk', exact: true }).click();
}
