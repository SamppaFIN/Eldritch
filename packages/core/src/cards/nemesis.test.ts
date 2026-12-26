import { describe, expect, it } from 'vitest';
import { createAdventurer } from './adventurer.js';
import { BOSSES, bossFor } from './bosses.js';
import { NEMESIS_LORE, nemesis, nemesisOf, noteNemesis } from './nemesis.js';
import { beginTale } from './tale.js';
import type { Adventurer } from './types.js';

const hero = (over: Partial<Adventurer> = {}): Adventurer => ({ ...createAdventurer('Agnes', 'dockworker', '2026-12-01'), ...over });

describe('the last monster, learned a layer at a time (Infinite 2026-12-11)', () => {
  it('every last monster has its lore', () => {
    for (const b of BOSSES) expect(NEMESIS_LORE[b.id]?.epitaph.length).toBeGreaterThan(20);
  });
  it('one nemesis a round, the same all seven chapters, and it is the one that comes', () => {
    const a = hero();
    expect(nemesisOf({ ...a, tales: 6 }).id).toBe(nemesisOf(a).id);
    const t = beginTale({ seed: 's', cls: 'dockworker', day: '2026-12-11', zone: 'northern', fast: false, now: 0, distanceM: 0, nemesis: nemesisOf(a).id });
    expect(bossFor({ ...t, chapter: 7, actsDone: 1 }, 'lake')?.id).toBe(nemesisOf(a).id);
  });
  it('a rumour, then its name, its nature, its numbers, its end', () => {
    const a = hero();
    expect(nemesis(a).known).toBe(0);
    expect(nemesis({ ...a, tales: 1 }).known).toBe(1);
    expect(nemesis({ ...a, tales: 3 }).known).toBe(2);
    const id = nemesisOf(a).id;
    const met = noteNemesis(a, id, false);
    expect(nemesis(met).known).toBe(3);
    expect(nemesis(noteNemesis(met, id, true)).known).toBe(4);
    expect(nemesis(noteNemesis(met, id, true)).next).toBeNull();
  });
});

describe('the finale (BRDC-STORY-002)', () => {
  it('a last monster takes the same hits at every level, so growing never makes it harder', async () => {
    const { BOSS_HITS, toughnessFor, foeOf } = await import('./ways.js');
    const foe = foeOf(BOSSES[0]!);
    expect(toughnessFor(foe, { levels: 1 })).toBe(BOSS_HITS);
    expect(toughnessFor(foe, { levels: 4 })).toBe(BOSS_HITS);
    expect(toughnessFor(foe, { levels: 9 })).toBe(BOSS_HITS);
  });
  it('the seventh chapter ends with its own epilogue and the next round', async () => {
    const { endTale, FINALE_WON, FINALE_LOST } = await import('./ending.js');
    const t = beginTale({ seed: 's', cls: 'dockworker', day: '2026-12-11', zone: 'northern', fast: false, now: 0, distanceM: 0, chapter: 7 });
    const met = { ...t, seen: ['boss-deep'] };
    expect(endTale(met, hero(), () => 0.5).epilogue).toBe(FINALE_LOST);
    const won = endTale({ ...met, bossBeaten: 'The Lord of the Deep', actsDone: 2 }, hero(), () => 0.5);
    expect(won.epilogue).toBe(FINALE_WON);
    expect(won.events.some((e) => e.startsWith('The campaign is told'))).toBe(true);
  });
  it('a chapter 7 walk that ends before the last monster comes is no finale: chapter 7 is told again (play-test v0.25.0)', async () => {
    const { endTale, FINALE_WON, FINALE_LOST } = await import('./ending.js');
    const { chapterOf } = await import('./story.js');
    const t = beginTale({ seed: 's', cls: 'dockworker', day: '2026-12-11', zone: 'northern', fast: false, now: 0, distanceM: 0, chapter: 7 });
    const a = hero({ tales: 6 });
    expect(chapterOf(a).n).toBe(7);
    const e = endTale(t, a, () => 0.5);
    expect([FINALE_WON, FINALE_LOST]).not.toContain(e.epilogue);
    expect(e.events.some((x) => x.startsWith('The last monster did not come'))).toBe(true);
    expect(chapterOf(e.adventurer).n).toBe(7);
    expect(chapterOf(e.adventurer).cycle).toBe(1);
  });
});
