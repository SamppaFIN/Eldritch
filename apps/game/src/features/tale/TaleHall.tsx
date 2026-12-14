/**
 * Season 4's Hall of Fame (BRDC-HALL-004): every told story, ranked by renown. Shown when a
 * story ends and from the Chronicles. Your own legends are marked, and always there.
 */
import type { CSSProperties } from 'react';
import { RENOWN, classOf, type Chronicle, type ClassId } from '@es3/core';
import { CALLING } from './TaleOpening.js';
import { useHall } from './useHall.js';

const TOP = 10;

export function TaleHall({ chronicles, highlight }: { chronicles: readonly Chronicle[]; highlight?: string | undefined }) {
  const hall = useHall(chronicles, true);
  const shown = hall.legends.slice(0, TOP);
  const mineBelow = hall.legends.map((l, i) => ({ l, n: i + 1 })).filter(({ l, n }) => n > TOP && hall.mine.has(l.id));
  const row = (l: (typeof shown)[number], n: number) => {
    const cls = l.cls as ClassId;
    const calling = CALLING[cls];
    return (
      <li key={l.id} className="hall-row" data-mine={hall.mine.has(l.id) || undefined} data-new={l.id === highlight || undefined} style={{ '--calling': calling?.colour ?? 'var(--ark-ink)' } as CSSProperties}>
        <span className="hall-row__n">{n}</span>
        <span className="hall-row__who"><strong>{l.name}</strong>{calling ? classOf(cls).name.replace(/^The /, '') : l.cls} · {l.tales} tales, {l.acts} acts{l.beaten ? ` · ${l.beaten} last monster${l.beaten === 1 ? '' : 's'}` : ''}</span>
        <span className="hall-row__renown">{l.renown}</span>
      </li>
    );
  };
  return (
    <section className="tale-hall" aria-label="Hall of Fame">
      <h3 className="pack-head">Hall of Fame <span>{hall.status === 'shared' ? 'every walker, this season' : hall.status === 'loading' ? 'reaching the hall…' : 'your stories · the hall is out of reach'}</span></h3>
      {shown.length ? (
        <ol className="hall-list">
          {shown.map((l, i) => row(l, i + 1))}
          {mineBelow.length ? <li className="hall-gap" aria-hidden="true">…</li> : null}
          {mineBelow.map(({ l, n }) => row(l, n))}
        </ol>
      ) : <p className="tale-note">No story has been told yet this season. The first one goes at the top.</p>}
      <p className="tale-foot">Renown: an act {RENOWN.act}, a tale {RENOWN.tale}, a level grown {RENOWN.level}, a last monster beaten {RENOWN.beaten}.</p>
    </section>
  );
}
