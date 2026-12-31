/**
 * What happened since the last walk, on the prelude (BRDC-ONBOARD-008, issue #26): last
 * night's ledger, the streak, the day's first clue, a relic, a level waiting.
 */
import type { CSSProperties } from 'react';
import { KEEP_CARDS, STREAK_WEEK, canLevel, chapterOf, dayWord, gainedWithEffect, nextIsTomorrow, relicOf, streakDots, taleActNeed, xpForNext } from '@es3/core';
import { artUrl } from './cardArt.js';
import type { Adventurer, TaleState } from '@es3/core';
import type { DayRow } from './days.js';

export function TaleSince({ adventurer: a, tale, brief = false }: { adventurer: Adventurer; tale: TaleState; /** The greeting and last night were on the page before (`TaleDays`). */ brief?: boolean }) {
  const n = brief ? undefined : a.lastNight;
  const back = a.tales > 0 && !brief;
  const today = tale.id.slice(0, 10);
  const streak = a.streak?.count ?? 0;
  const lines = [
    // The epilogue's own words again, so the two never disagree (BRDC-LORE-010).
    n ? `${dayWord(n.day, today)} · ${n.line ?? `${n.acts} act${n.acts === 1 ? '' : 's'}: ${n.won ? 'you held' : 'the Shadow won'}.`} +${n.xp} XP${n.kept.length ? ` · kept ${n.kept.map(gainedWithEffect).join(', ')}` : ''}.` : '',
    a.rested?.day === today && a.rested.mind > 0 ? `The night gave back ${a.rested.mind} Mind.` : '',
    streak % STREAK_WEEK === STREAK_WEEK - 1 ? 'Walk tomorrow too: the seventh day in a row brings a relic.' : '',
    canLevel(a) ? 'A level waits: open Character to choose what grows.' : '',
    tale.firstToday ? 'First walk today: your first card gets a die more.' : '',
    ...(tale.news ?? []),
  ].filter(Boolean);
  if (!lines.length && !back) return null;
  const need = xpForNext(a);
  const relics = (a.relics ?? []).map((id) => relicOf(id)).filter((r) => r !== undefined);
  return (
    <section className="tale-since" aria-label="Since your last walk">
      {back ? (
        // Welcomed by name, and where you stand (BRDC-ONBOARD-010).
        <>
          <p className="tale-since__back">Welcome back, {a.name.replace(/^The /, '')}.</p>
          <p className="tale-since__level"><span>Level {a.levels}</span><span>{a.xp} / {need} XP</span></p>
          <div className="pack-xp" aria-hidden="true" style={{ '--share': `${Math.min(100, Math.round((a.xp / need) * 100))}%` } as CSSProperties} />
        </>
      ) : null}
      {lines.map((l) => (l.startsWith('A relic') ? <p key={l} className="char-relic"><span className="char-box__label">Relic</span> {l.replace(/^A relic: /, '')}</p> : <p key={l} className="tale-since__line">{l}</p>))}
      {relics.length && !(tale.news ?? []).some((l) => l.startsWith('A relic')) ? <p className="tale-since__line">Relics: {relics.map((r) => `${r.title} (${r.rule.replace(/\.$/, '').toLowerCase()})`).join(' · ')}</p> : null}
    </section>
  );
}

/** The road of seven: a stop for every chapter, lit up to this one. */
export function ChapterDots({ n, of }: { n: number; of: number }) {
  return <span className="tale-chapter__dots" aria-hidden="true">{Array.from({ length: of }, (_, i) => <i key={i} data-on={i < n || undefined} />)}</span>;
}

/** Days in a row, behind More: a second count of seven beside the chapters' only confused (BRDC-LORE-010). */
export function TaleStreak({ adventurer: a }: { adventurer: Adventurer }) {
  const n = a.streak?.count ?? 0;
  if (!n) return null;
  return (
    <p className="tale-since__streak">
      <span aria-hidden="true">{streakDots(n)}</span> {n} day{n === 1 ? '' : 's'} walked in a row. One day off is forgiven; every seventh brings a relic.
    </p>
  );
}

/** What a day is, in one line under the chapter (BRDC-LORE-010). */
function dayRule(n: number, of: number, again: boolean, test: boolean): string {
  if (test) return 'Test mode: every walk is a day. End the day, and the next one opens at once.';
  if (n === of) return 'The last day. Tonight it wakes.';
  if (again) return 'Same day, same chapter. The next opens tomorrow.';
  if (n > 1) return 'A new day, a new chapter, from its first act. The next opens tomorrow.';
  return 'One chapter for each day you walk. The next opens tomorrow.';
}

/** The campaign's chapter, over the prelude (BRDC-STORY-001). */
export function TaleChapter({ adventurer: a, tale, titleId, test = false }: { adventurer: Adventurer; tale: TaleState; titleId: string; test?: boolean }) {
  const c = chapterOf(a);
  return (
    <section className="tale-chapter" aria-label={`Chapter ${c.n} of ${c.of}`}>
      <img className="tale-chapter__art" src={artUrl('chapter')} alt="" width={358} height={168} decoding="async" />
      <p className="tale-chapter__n">
        Chapter {c.n} of {c.of}{c.cycle > 1 ? ` · round ${c.cycle}` : ''}
        <ChapterDots n={c.n} of={c.of} />
      </p>
      <h2 id={titleId} className="tale-chapter__title">{c.chapter.title}</h2>
      <p className="tale-chapter__day">{dayRule(c.n, c.of, !!tale.again, test)}</p>
      <p className="tale-text">{c.chapter.text}{c.since && !tale.again ? ` ${c.since}` : ''}</p>
    </section>
  );
}

/** "Lamp ×2, Old Coin": each name once, with how many (play-test v0.25.0). */
export function tally(names: readonly string[]): string {
  const count = new Map<string, number>();
  for (const n of names) count.set(n, (count.get(n) ?? 0) + 1);
  return [...count].map(([n, k]) => (k > 1 ? `${n} ×${k}` : n)).join(', ');
}

/** The night's ledger (Claude Design board 5): what the walk paid, and the level bar. */
export function NightLedger({ adventurer: a, kept = null, row, today, test = false }: { adventurer: Adventurer; today: string; /** The day's cards, counted (BRDC-STATS-002). */ row?: DayRow | undefined; /** Today's tale, when it can still go on (BRDC-FAST-007). */ kept?: TaleState | null; test?: boolean }) {
  const n = a.lastNight;
  if (!n) return null;
  const need = xpForNext(a);
  const title = (id: string) => KEEP_CARDS.find((k) => k.id === id)?.title ?? id;
  // The tale is counted by now: this is the chapter the next walk tells (BRDC-ONBOARD-010).
  const next = chapterOf(a);
  return (
    <section className="night-ledger" aria-label="What you got">
      <p className="night-ledger__head">{n.day === today ? 'What you got today' : 'What you got'}</p>
      {row?.cards ? <p><span>Cards met</span><strong>{row.cards}</strong></p> : null}
      {row?.tests ? <p><span>Tests passed</span><strong>{row.passed} of {row.tests}</strong></p> : null}
      <p><span>Experience</span><strong>+{n.xp} XP</strong></p>
      <p><span>Acts finished</span><strong>{n.acts}</strong></p>
      {n.kept.length ? <p><span>Kept tonight</span><strong className="night-ledger__gold">{tally(n.kept.map(title))}</strong></p> : null}
      <p className="night-ledger__level"><span>Level {a.levels}</span><strong className="night-ledger__gold">{a.xp} / {need} XP{a.xp >= need ? ' · a level waits' : ''}</strong></p>
      <div className="pack-xp" aria-hidden="true" style={{ '--share': `${Math.min(100, Math.round((a.xp / need) * 100))}%` } as CSSProperties} />
      {kept ? <p className="night-ledger__next"><span>Until midnight</span><strong>Act {kept.actsDone + 1} goes on from {kept.clues}/{taleActNeed(kept)} clues</strong></p> : null}
      {a.ended ? null : <p className="night-ledger__next"><span>{!test && nextIsTomorrow(a, today) ? 'Tomorrow' : 'Next walk'}</span><strong>Chapter {next.n} of {next.of} · {next.chapter.title}</strong></p>}
    </section>
  );
}
