/**
 * The play-tester's notebook: every screen a player sees, as a picture and as words.
 *
 * Each `look()` saves a 360 px screenshot and writes down what is on it — the open sheet's
 * kind, title and text, the HUD, every button a thumb could press, words to read, touch
 * targets under 44 px, sideways scrolling — so the play-tester judges what a person would
 * see, not what the code means. `tap()` counts thumbs. `close()` writes `journal.json`
 * and a readable `journal.md` next to the pictures.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Locator, Page } from '@playwright/test';

export interface Look {
  step: number;
  /** Milliseconds since the scenario began. */
  ms: number;
  label: string;
  shot: string;
  kind: string | null;
  title: string | null;
  /** The open sheet's text; the HUD and the bar are kept apart. */
  text: string;
  words: number;
  hud: string;
  bar: string;
  buttons: string[];
  /** Taps since the last look. */
  taps: number;
  small: string[];
  sideways: boolean;
}

export interface Note {
  ms: number;
  text: string;
}

export const OUT = process.env['PLAYTEST_OUT'] ?? join('playtest-results', new Date().toISOString().replace(/[:.]/g, '-'));

const words = (s: string): number => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

export class Journal {
  readonly looks: Look[] = [];
  readonly notes: Note[] = [];
  private taps = 0;
  private readonly t0 = Date.now();
  private readonly dir: string;

  constructor(
    private readonly page: Page,
    readonly scenario: string,
  ) {
    this.dir = join(OUT, scenario);
    mkdirSync(this.dir, { recursive: true });
  }

  /** A thumb on a button: counted, then pressed. */
  async tap(target: Locator, why = ''): Promise<void> {
    this.taps += 1;
    if (why) this.note(`tap: ${why}`);
    await target.click();
  }

  note(text: string): void {
    this.notes.push({ ms: Date.now() - this.t0, text });
  }

  /** What the player sees right now. */
  async look(label: string): Promise<Look> {
    const step = this.looks.length + 1;
    const shot = `${String(step).padStart(2, '0')}-${label}.png`;
    await this.page.waitForTimeout(350); // let a card's entrance settle
    await this.page.screenshot({ path: join(this.dir, shot) });
    const seen = await this.page.evaluate(() => {
      const visible = (el: Element) => {
        const r = (el as HTMLElement).getBoundingClientRect();
        return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
      };
      const sheets = [...document.querySelectorAll('.tale-sheet, [role="dialog"]')].filter(visible);
      const sheet = sheets[sheets.length - 1] as HTMLElement | undefined;
      const text = (sel: string) => [...document.querySelectorAll(sel)].filter(visible).map((e) => (e as HTMLElement).innerText.trim()).join('\n');
      const buttons = [...document.querySelectorAll('button, [role="button"], a[href]')].filter(visible) as HTMLElement[];
      const name = (b: HTMLElement) => (b.getAttribute('aria-label') ?? b.innerText).replace(/\s+/g, ' ').trim();
      const ownText = sheet ? [...sheet.querySelectorAll('h2, p, li, dl')].map((e) => (e as HTMLElement).innerText.trim()).join('\n') : '';
      return {
        kind: sheet?.getAttribute('data-kind') ?? (sheet?.getAttribute('role') === 'dialog' ? 'dialog' : null),
        title: sheet?.querySelector('h1, h2')?.textContent?.trim() ?? null,
        text: ownText,
        hud: text('.tale-hud'),
        bar: text('.walk-bar'),
        buttons: buttons.map(name).filter(Boolean),
        small: buttons
          .filter((b) => {
            const r = b.getBoundingClientRect();
            return r.height < 44 || r.width < 44;
          })
          .map((b) => `${name(b)} (${Math.round(b.getBoundingClientRect().width)}×${Math.round(b.getBoundingClientRect().height)})`),
        sideways: document.documentElement.scrollWidth > window.innerWidth + 1,
      };
    });
    const look: Look = { step, ms: Date.now() - this.t0, label, shot, ...seen, words: words(seen.text), taps: this.taps };
    this.taps = 0;
    this.looks.push(look);
    return look;
  }

  /** The notebook, written out. */
  close(summary: Record<string, unknown> = {}): void {
    writeFileSync(join(this.dir, 'journal.json'), JSON.stringify({ scenario: this.scenario, summary, looks: this.looks, notes: this.notes }, null, 2));
    const md = [
      `# ${this.scenario}`,
      '',
      '```json',
      JSON.stringify(summary, null, 2),
      '```',
      '',
      ...this.looks.flatMap((l) => [
        `## ${l.step}. ${l.label} — ${(l.ms / 1000).toFixed(1)} s, ${l.taps} tap${l.taps === 1 ? '' : 's'} since the last screen`,
        '',
        `![${l.label}](${l.shot})`,
        '',
        `- Sheet: ${l.kind ?? '—'}${l.title ? ` · “${l.title}”` : ''} · ${l.words} words`,
        `- HUD: ${l.hud.replace(/\n+/g, ' · ') || '—'}`,
        `- Bar: ${l.bar.replace(/\n+/g, ' · ') || '—'}`,
        `- Buttons: ${l.buttons.join(' | ') || '—'}`,
        ...(l.small.length ? [`- Under 44 px: ${l.small.join(', ')}`] : []),
        ...(l.sideways ? ['- **Scrolls sideways**'] : []),
        '',
        l.text ? l.text.split('\n').map((s) => `> ${s}`).join('\n') : '> (no sheet open)',
        '',
      ]),
      '## Notes',
      '',
      ...this.notes.map((n) => `- ${(n.ms / 1000).toFixed(1)} s — ${n.text}`),
      '',
    ].join('\n');
    writeFileSync(join(this.dir, 'journal.md'), md);
  }
}
