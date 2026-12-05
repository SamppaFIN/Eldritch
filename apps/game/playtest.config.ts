import { defineConfig, devices } from '@playwright/test';
import base from './playwright.config.js';

/**
 * Play sessions for the play-tester (`.claude/agents/pelitestaaja.md`): one phone at 360 px,
 * one session at a time, on the e2e build (its Worker points at nothing, so no real realm
 * is ever touched). `pnpm playtest` from the repo root.
 */
export default defineConfig({
  ...base,
  testDir: './playtest',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 12 * 60_000,
  reporter: 'list',
  projects: [{ name: 'phone-360', use: { ...devices['Pixel 5'], viewport: { width: 360, height: 780 } } }],
});
