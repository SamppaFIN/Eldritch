import { describe, expect, it } from 'vitest';
import { createAdventurer } from './adventurer.js';
import { SCENE_BEATS } from './content/beats.js';
import { TOWN_BEATS } from './content/beats-town.js';
import { NIGHT_BEATS } from './content/beats-night.js';
import { ENCOUNTERS } from './content/encounters.js';
import { OMENS } from './content/omens.js';
import { TOWN_SCENES } from './content/townscenes.js';
import { prng } from '../sim/walk.js';
import { acceptRoll, beginTale, choose, dismiss, drawEncounter, follow, taleCard } from './tale.js';
import { thenOf } from './twostage.js';

/** BRDC-LORE-011: every scene has its own second beat, and an evening never repeats an ending. */
const words = (s: string): number => s.split(/\s+/).filter(Boolean).length;
const scenes = ENCOUNTERS.filter((c) => c.kind === 'scene');
const beats = Object.entries({ ...SCENE_BEATS, ...TOWN_BEATS, ...NIGHT_BEATS });

describe('second beats from the card’s own world', () => {
  it('fifteen new scenes, and every scene has its own beats', () => {
    expect(TOWN_SCENES).toHaveLength(15);
    // The night's horrors and windows have their own as well (BRDC-LORE-012); the older ones share.
    const own = beats.map(([id]) => id);
    expect(own.filter((id) => scenes.some((c) => c.id === id)).sort()).toEqual(scenes.map((c) => c.id).sort());
    expect(new Set(own).size).toBe(own.length);
    expect(own.every((id) => ENCOUNTERS.some((c) => c.id === id && c.options.length > 0))).toBe(true);
    for (const c of TOWN_SCENES) {
      expect(OMENS[c.id], c.id).toBeTruthy();
      expect(c.options, c.id).toHaveLength(3);
    }
  });

  it('no two endings are the same, and each reads on the move', () => {
    const all = beats.flatMap(([, b]) => [b.pass, b.fail]);
    const endings = all.flatMap((t) => [t.pass, t.fail]);
    expect(new Set(endings).size).toBe(endings.length);
    for (const [id, b] of beats) for (const t of [b.pass, b.fail]) {
      expect(words(t.text), id).toBeLessThanOrEqual(45);
      expect(Math.max(words(t.pass), words(t.fail)), id).toBeLessThanOrEqual(45);
      for (const [, label] of t.ways) expect(words(label), `${id}: ${label}`).toBeLessThanOrEqual(7);
    }
  });

  it('300 evenings of eight cards: the same ending at most once in each', () => {
    let seenBeats = 0;
    for (let k = 0; k < 300; k += 1) {
      const rng = prng(k * 31 + 7);
      let a = { ...createAdventurer('', 'watchman', 'd'), tales: 3 };
      let t = beginTale({ cls: 'watchman', seed: `e${k}`, day: 'd', zone: 'northern', fast: true, now: 0, distanceM: 0, chapter: 2 });
      const shown: string[] = [];
      for (let i = 0; i < 8; i += 1) {
        a = { ...a, mind: 6, horror: 0 };
        let s = drawEncounter(t, a, `${k}:${i}`, i, i * 300, 0, rng);
        for (let guard = 0; s.tale.current?.phase !== 'result' && guard < 12; guard += 1) {
          const p = s.tale.current!;
          if (p.phase === 'then') {
            shown.push(thenOf(taleCard(p.cardId)!, p.first!.pass, p.first!.beat).text);
            s = follow(s.tale, s.adventurer, 0, rng);
            shown.push(s.tale.current!.message!);
          } else s = p.phase === 'rolled' ? acceptRoll(s.tale, s.adventurer, rng) : choose(s.tale, s.adventurer, 0, {}, rng);
        }
        t = dismiss(s.tale);
        a = s.adventurer;
      }
      seenBeats += shown.length;
      expect(new Set(shown).size, `evening ${k}`).toBe(shown.length);
    }
    expect(seenBeats).toBeGreaterThan(300 * 8);
  });
});
