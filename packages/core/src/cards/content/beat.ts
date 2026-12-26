/** A card's own second beats, written compactly (BRDC-LORE-011). */
import type { Opt } from './build.js';
import type { Then } from './thens.js';

/** What comes after a won first roll, and after a lost one. */
export interface Beats { pass: Then; fail: Then }

/** The moment, the steady way, the bold way, how it ends well, how it ends badly. */
export const b = (text: string, steady: Opt, bold: Opt, pass: string, fail: string): Then => ({ text, ways: [steady, bold], pass, fail });
