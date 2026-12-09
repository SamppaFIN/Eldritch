/**
 * What happened since the last walk, on the prelude (BRDC-ONBOARD-008, issue #26): last
 * night's ledger, the streak, the day's first clue, a relic, a level waiting.
 */
import { canLevel, chapterOf, gainedWithEffect, relicOf, streakDots } from '@es3/core';
import type { Adventurer, TaleState } from '@es3/core';

export function TaleSince({ adventurer: a, tale }: { adventurer: Adventurer; tale: TaleState }) {
  const n = a.lastNight;
  const lines = [
    n ? `Last walk (${n.day}): ${n.won ? 'you held' : 'the Shadow won'} · +${n.xp} XP · ${n.acts} act${n.acts === 1 ? '' : 's'}${n.kept.length ? ` · kept ${n.kept.map(gainedWithEffect).join(', ')}` : ''}.` : '',
    canLevel(a) ? 'A level waits: open Character to choose what grows.' : '',
    tale.firstToday ? 'First walk today: you start with a clue.' : '',
    ...(tale.news ?? []),
  ].filter(Boolean);
  const streak = a.streak?.count ?? 0;
  if (!lines.length && streak < 2) return null;
  const relics = (a.relics ?? []).map((id) => relicOf(id)).filter((r) => r !== undefined);
  return (
    <section className="tale-since" aria-label="Since your last walk">
      {streak ? (
        <p className="tale-since__streak">
          <span aria-hidden="true">{streakDots(streak)}</span> {streak} walking day{streak === 1 ? '' : 's'} in a row · the seventh brings a relic
        </p>
      ) : null}
      {lines.map((l) => <p key={l} className="tale-since__line">{l}</p>)}
      {relics.length ? <p className="tale-since__line">Relics: {relics.map((r) => `${r.title} (${r.rule.replace(/\.$/, '').toLowerCase()})`).join(' · ')}</p> : null}
    </section>
  );
}

/** The campaign's chapter, over the prelude (BRDC-STORY-001). */
export function TaleChapter({ adventurer: a }: { adventurer: Adventurer }) {
  const c = chapterOf(a);
  return (
    <section className="tale-chapter" aria-label={`Chapter ${c.n} of ${c.of}`}>
      <p className="tale-chapter__n">Chapter {c.n} of {c.of}{c.cycle > 1 ? ` · round ${c.cycle}` : ''}</p>
      <h3 className="tale-chapter__title">{c.chapter.title}</h3>
      <p className="tale-text">{c.chapter.text}{c.since ? ` ${c.since}` : ''}</p>
    </section>
  );
}
