import { describe, expect, it } from 'vitest';
import { ATTR_CAP, createAdventurer, maxMind, xpForNext } from './adventurer.js';
import { MIND_UP_CAP, XP_NIGHT, canLevel, earn, levelChoices, raiseLevel } from './growth.js';
import { endTale } from './ending.js';
import { beginTale } from './tale.js';
import type { Adventurer } from './types.js';

const hero = (over: Partial<Adventurer> = {}): Adventurer => ({ ...createAdventurer('Agnes', 'dockworker', '2026-12-01'), ...over });
const tale = () => beginTale({ seed: 's4', cls: 'dockworker', day: '2026-12-09', zone: 'northern', fast: false, now: 0, distanceM: 0 });

describe('experience and the chosen level (BRDC-GROW-002)', () => {
  it('pays on the spot and counts it for the night', () => {
    const s = earn({ tale: tale(), adventurer: hero() }, 3);
    expect(s.adventurer.xp).toBe(3);
    expect(s.tale.xpEarned).toBe(3);
  });

  it('a walk always pays at least XP_NIGHT, and more when the cards paid more', () => {
    expect(endTale(tale(), hero(), () => 0.5).xp).toBe(XP_NIGHT);
    expect(endTale({ ...tale(), xpEarned: 7 }, hero(), () => 0.5).xp).toBe(8);
  });

  it('the walker chooses what grows', () => {
    const a = hero({ xp: xpForNext({ levels: 0 }) });
    expect(canLevel(a)).toBe(true);
    const up = raiseLevel(a, 'attention');
    expect(up.attrs.attention).toBe(a.attrs.attention + 1);
    expect(up.levels).toBe(1);
    expect(up.xp).toBe(0);
    expect(canLevel(up)).toBe(false);
    expect(raiseLevel(up, 'courage')).toBe(up);
  });

  it('a steadier mind widens Mind, up to its cap', () => {
    const a = hero({ xp: 999 });
    const up = raiseLevel(a, 'mind');
    expect(maxMind(up)).toBe(maxMind(a) + 1);
    expect(up.mind).toBe(a.mind + 1);
    expect(levelChoices(hero({ mindUp: MIND_UP_CAP }))).not.toContain('mind');
  });

  it('an attribute at the cap is not offered', () => {
    const a = hero({ attrs: { courage: ATTR_CAP, attention: 1, composure: 1 } });
    expect(levelChoices(a)).toEqual(['attention', 'composure', 'mind']);
  });
});
