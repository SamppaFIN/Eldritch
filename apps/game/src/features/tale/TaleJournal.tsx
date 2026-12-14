/**
 * The Journal (Infinite 2026-12-11): every card dealt on the walks, newest first, grouped by
 * day — its picture, what it was, how it came out and what was kept. The same cards stay
 * on the map as markers (`useJournalMarks.ts`).
 */
import { useEffect, useState } from 'react';
import { KEEP_CARDS, taleCard } from '@es3/core';
import { TaleTimeline } from './TaleTimeline.js';
import { artFor } from './cardArt.js';
import { localDay } from './taleStore.js';
import { kindWord, openPast, resultWord, clearResume, peekResume, type JournalEntry } from './journal.js';


const hhmm = (t: number) => new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
const dayName = (day: string, today: string) => (day === today ? 'Today' : new Date(`${day}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }));

export function TaleJournal({ journal, now }: { journal: readonly JournalEntry[]; now: number }) {
  // The memory: the same cards as a tunnel through time (TaleTimeline).
  // Back from a card opened in the Memory: the tunnel reopens at the same moment.
  const [resumeAt] = useState(() => peekResume());
  useEffect(clearResume, []);
  const [memory, setMemory] = useState(resumeAt !== null);
  if (!journal.length) return <p className="tale-note">No cards yet. Every card you meet is written here, with how it went, and marked on your map where it came.</p>;
  const today = localDay(now);
  const days = new Map<string, JournalEntry[]>();
  for (const e of [...journal].reverse()) {
    const d = localDay(e.time);
    days.set(d, [...(days.get(d) ?? []), e]);
  }
  return (
    <div className="journal">
      <p className="pack-cap">{journal.length} card{journal.length === 1 ? '' : 's'} met · each is marked on your map where it came.</p>
      <button type="button" className="journal-memory" onClick={() => setMemory(true)}>
        <strong>Walk back in time</strong>
        <span>The newest near, the old walks down the tunnel. Ask it what you met.</span>
      </button>
      {memory ? <TaleTimeline journal={journal} now={now} start={resumeAt ?? 0} onClose={() => setMemory(false)} /> : null}
      {[...days].map(([day, list]) => (
        <section key={day} aria-label={dayName(day, today)}>
          <h3 className="pack-head">{dayName(day, today)}<span>{list.length} card{list.length === 1 ? '' : 's'}</span></h3>
          <ol className="journal-list">
            {list.map((e) => {
              const card = taleCard(e.cardId);
              const kept = e.gained && e.gained !== 'mind' ? KEEP_CARDS.find((k) => k.id === e.gained)?.title : undefined;
              return (
                <li key={e.key}>
                  <button type="button" className="journal-row" data-result={e.result ?? 'open'} onClick={() => openPast(e.key, { memoryAt: null })}>
                  <img src={artFor(e.cardId, card?.kind ?? 'scene')} alt="" width={64} height={40} loading="lazy" decoding="async" />
                  <span className="journal-row__main">
                    <span className="journal-row__top"><span>{kindWord(e.cardId)} · {hhmm(e.time)}{e.chapter ? ` · ch. ${e.chapter}` : ''}</span><strong className="journal-row__result">{resultWord(e)}</strong></span>
                    <strong className="journal-row__title">{card?.title ?? e.cardId}</strong>
                    {e.line ? <span className="journal-row__line">{e.line}</span> : null}
                    {kept ? <span className="journal-row__kept">Kept: {kept}</span> : null}
                  </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}
