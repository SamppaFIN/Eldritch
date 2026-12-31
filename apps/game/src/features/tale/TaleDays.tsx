/**
 * Between the days (BRDC-STATS-002): before a new day's chapter, what the last one came to and
 * what the whole story has. The greeting and the level stand here on that morning, so the
 * prelude after it starts at the chapter.
 */
import type { CSSProperties } from 'react';
import { KEEP_CARDS, chapterOf, dayWord, xpForNext } from '@es3/core';
import type { Adventurer, TaleState } from '@es3/core';
import { dayLines, dayOf, type DayRow } from './days.js';
import { Liquid, TaleFrame } from './parts.js';
import { tally } from './TaleSince.js';

export interface TaleDaysProps {
  adventurer: Adventurer;
  tale: TaleState;
  days: readonly DayRow[];
  onGo: () => void;
  /** Straight from the day's last page: no welcome back, and its verdict was read just now. */
  straight?: boolean;
}

const nameOf = (id: string): string => KEEP_CARDS.find((k) => k.id === id)?.title ?? id;

export function TaleDays({ adventurer: a, tale, days, onGo, straight = false }: TaleDaysProps) {
  const last = days[days.length - 1]!;
  const when = dayWord(dayOf(last), tale.id.slice(0, 10)).replace(/^On /, '');
  const night = a.lastNight?.day === dayOf(last) ? a.lastNight : undefined;
  const need = xpForNext(a);
  return (
    <TaleFrame kind="prelude" id={`days:${tale.id}`} titleId="tale-days-title" head="Between the days" side={`Level ${a.levels}`}>
      <h2 id="tale-days-title" className="tale-title">{days.length === 1 ? 'One day' : `${days.length} days`} behind you</h2>
      {straight ? null : <p className="tale-text">Welcome back, {a.name.replace(/^The /, '')}.{night?.line ? ` ${when}: ${night.line}` : ''}</p>}
      <table className="day-table">
        <thead>
          <tr><td /><th scope="col">{when}</th><th scope="col">In all</th></tr>
        </thead>
        <tbody>
          {dayLines(days, a).map((l) => <tr key={l.label}><th scope="row">{l.label}</th><td>{l.day}</td><td>{l.all}</td></tr>)}
        </tbody>
      </table>
      {last.kept.length ? <p className="day-kept"><span>You got</span> {tally(last.kept.map(nameOf))}</p> : null}
      <p className="tale-since__level"><span>{a.xp >= need ? 'A level waits' : `To level ${a.levels + 1}`}</span><span>{a.xp} / {need} XP</span></p>
      <div className="pack-xp" aria-hidden="true" style={{ '--share': `${Math.min(100, Math.round((a.xp / need) * 100))}%` } as CSSProperties} />
      <div className="tale-actions tale-actions--stick">
        <Liquid onClick={onGo}>On to Chapter {chapterOf(a).n}</Liquid>
      </div>
    </TaleFrame>
  );
}
