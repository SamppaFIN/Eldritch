/**
 * What happened since the last walk, on the prelude (BRDC-ONBOARD-008, issue #26): last
 * night's ledger, the streak, the day's first clue, a relic, a level waiting.
 */
import type { CSSProperties } from 'react';
import { KEEP_CARDS, canLevel, chapterOf, gainedWithEffect, relicOf, streakDots, xpForNext } from '@es3/core';
import { artUrl } from './cardArt.js';
import type { Adventurer, TaleState } from '@es3/core';

export function TaleSince({ adventurer: a, tale }: { adventurer: Adventurer; tale: TaleState }) {
  const n = a.lastNight;
  const back = a.tales > 0;
  const lines = [
    n ? `Last walk (${n.day}): ${n.won ? 'you held' : 'the Shadow won'} · +${n.xp} XP · ${n.acts} act${n.acts === 1 ? '' : 's'}${n.kept.length ? ` · kept ${n.kept.map(gainedWithEffect).join(', ')}` : ''}.` : '',
    canLevel(a) ? 'A level waits: open Character to choose what grows.' : '',
    tale.firstToday ? 'First walk today: your first card gets a die more.' : '',
    ...(tale.news ?? []),
  ].filter(Boolean);
  const streak = a.streak?.count ?? 0;
  if (!lines.length && streak < 2 && !back) return null;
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
      {streak > 1 ? (
        <p className="tale-since__streak">
          <span aria-hidden="true">{streakDots(streak)}</span> {streak} walking day{streak === 1 ? '' : 's'} in a row · the seventh brings a relic
        </p>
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

/** The campaign's chapter, over the prelude (BRDC-STORY-001). */
export function TaleChapter({ adventurer: a, titleId }: { adventurer: Adventurer; titleId: string }) {
  const c = chapterOf(a);
  return (
    <section className="tale-chapter" aria-label={`Chapter ${c.n} of ${c.of}`}>
      <img className="tale-chapter__art" src={artUrl('chapter')} alt="" width={358} height={168} decoding="async" />
      <p className="tale-chapter__n">
        Chapter {c.n} of {c.of}{c.cycle > 1 ? ` · round ${c.cycle}` : ''}
        <ChapterDots n={c.n} of={c.of} />
      </p>
      <h2 id={titleId} className="tale-chapter__title">{c.chapter.title}</h2>
      <p className="tale-text">{c.chapter.text}{c.since ? ` ${c.since}` : ''}</p>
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
export function NightLedger({ adventurer: a }: { adventurer: Adventurer }) {
  const n = a.lastNight;
  if (!n) return null;
  const need = xpForNext(a);
  const title = (id: string) => KEEP_CARDS.find((k) => k.id === id)?.title ?? id;
  // The tale is counted by now: this is the chapter the next walk tells (BRDC-ONBOARD-010).
  const next = chapterOf(a);
  return (
    <section className="night-ledger" aria-label="What you got today">
      <p className="night-ledger__head">What you got today</p>
      <p><span>Experience</span><strong>+{n.xp} XP</strong></p>
      <p><span>Acts finished</span><strong>{n.acts}</strong></p>
      {n.kept.length ? <p><span>Kept tonight</span><strong className="night-ledger__gold">{tally(n.kept.map(title))}</strong></p> : null}
      <p className="night-ledger__level"><span>Level {a.levels}</span><strong className="night-ledger__gold">{a.xp} / {need} XP{a.xp >= need ? ' · a level waits' : ''}</strong></p>
      <div className="pack-xp" aria-hidden="true" style={{ '--share': `${Math.min(100, Math.round((a.xp / need) * 100))}%` } as CSSProperties} />
      {a.ended ? null : <p className="night-ledger__next"><span>Next walk</span><strong>Chapter {next.n} of {next.of} · {next.chapter.title}</strong></p>}
    </section>
  );
}
