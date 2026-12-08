import { describe, expect, it } from 'vitest';
import { TERMS } from './terms.js';
import type { TermId } from './terms.js';

describe('the glossary (issues #14, #18)', () => {
  it('every cross-reference leads to a term that exists, never to itself', () => {
    for (const [id, t] of Object.entries(TERMS)) {
      for (const s of t.see) {
        expect(TERMS[s as TermId], `${id} → ${s}`).toBeDefined();
        expect(s).not.toBe(id);
      }
    }
  });

  it('explains every HUD tile', () => {
    for (const id of ['mind', 'shadow', 'act', 'steps', 'horror', 'insanity'] as const) expect(TERMS[id].text.length).toBeGreaterThan(40);
  });
});
