/**
 * The Journal's memory: time is depth (Infinite 2026-12-11, after the *Muisti* demo). The newest
 * card is near; the walks before it lie down the tunnel. Drag or scroll to walk back, jump by
 * day on the timeline, or ask in your own words — the view flies to the moment. Tap the card in
 * front to open it whole.
 *
 * CSS perspective, no 3D library: it runs on the older phones the game is walked with.
 */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { omenOf, taleCard } from '@es3/core';
import { artFor } from './cardArt.js';
import { openPast, type JournalEntry } from './journal.js';
import { dayLabel, dayStops, momentsOf, recall } from './timeline.js';
import './timeline.css';

/** Depth between two moments, in px. */
const GAP = 340;
/** Moments drawn ahead of the one in front. */
const AHEAD = 6;

const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export function TaleTimeline({ journal, now, start = 0, onClose }: { journal: readonly JournalEntry[]; now: number; start?: number; onClose: () => void }): ReactNode {
  const moments = useMemo(() => momentsOf(journal), [journal]);
  const stops = useMemo(() => dayStops(moments, now), [moments, now]);
  const last = Math.max(0, moments.length - 1);
  const [t, setT] = useState(start);
  const target = useRef(start);
  const [hit, setHit] = useState(-1);
  const [answer, setAnswer] = useState('Ask in your own words — the view flies to the moment.');
  const [q, setQ] = useState('');

  // Ease toward the target, frame by frame.
  useEffect(() => {
    let raf = 0;
    const step = () => {
      setT((cur) => {
        const d = target.current - cur;
        return Math.abs(d) < 0.002 ? target.current : cur + d * (reduced() ? 1 : 0.16);
      });
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  const go = (v: number) => {
    target.current = Math.max(0, Math.min(last, v));
  };

  // Drag up or down to walk through time; a wheel does the same.
  const drag = useRef<{ y: number; t0: number; moved: boolean } | null>(null);
  // A drag that moved is not a tap: the click after it must not open the card.
  const dragged = useRef(false);
  const near = Math.round(t);
  const current = moments[near];

  const ask = (text: string) => {
    const i = recall(moments, text, now);
    if (i < 0) {
      setHit(-1);
      setAnswer('Nothing comes back. Try “the Envoy”, “failed yesterday” or “Tuesday”.');
      return;
    }
    const m = moments[i]!;
    setHit(i);
    setAnswer(`Found: ${dayLabel(m.day, now)} · ${m.title} · ${m.result}`);
    go(i);
  };

  if (!moments.length) {
    return createPortal(
      <div className="memory" role="dialog" aria-label="Memory">
        <p className="memory__empty">No cards yet. Walk, and they gather here — the newest near, the old ones down the tunnel.</p>
        <button type="button" className="memory__close" onClick={onClose}>Back</button>
      </div>,
      document.body,
    );
  }

  // Over everything, not inside the Journal's sheet: a sheet that moves would carry it along.
  return createPortal(
    <div className="memory" role="dialog" aria-label="Memory: your cards through time">
      <header className="memory__head">
        <h2>Memory</h2>
        <button type="button" className="memory__close" onClick={onClose} aria-label="Close the memory">Back</button>
      </header>

      <form className="memory__ask" onSubmit={(e) => { e.preventDefault(); if (q.trim()) ask(q.trim()); }}>
        <label htmlFor="memory-q" className="sr-only">Ask the memory</label>
        <input id="memory-q" value={q} onChange={(e) => setQ(e.target.value)} maxLength={80} placeholder="Ask: what did I meet on Tuesday?" autoComplete="off" />
        <button type="submit">Find</button>
      </form>
      <p className="memory__answer" aria-live="polite">{answer}</p>

      <div
        className="memory__stage"
        aria-label="The tunnel — drag or scroll to move through time"
        onWheel={(e) => { setHit(-1); go(target.current + e.deltaY * 0.004); }}
        onPointerDown={(e) => { drag.current = { y: e.clientY, t0: target.current, moved: false }; dragged.current = false; }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const dy = e.clientY - d.y;
          if (Math.abs(dy) > 6) d.moved = dragged.current = true;
          if (d.moved) { setHit(-1); go(d.t0 - dy * 0.012); } // up walks deeper into the past
        }}
        onPointerUp={() => { if (drag.current?.moved) go(Math.round(target.current)); drag.current = null; }}
        onPointerCancel={() => { drag.current = null; }}
      >
        <div className="memory__frames" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((k) => <span key={k} style={{ '--k': k - (t % 1) } as CSSProperties} />)}
        </div>
        {moments.map((m, i) => {
          const rel = i - t;
          if (rel < -0.9 || rel > AHEAD) return null;
          const z = -rel * GAP;
          const x = (i % 2 ? 1 : -1) * Math.min(1, Math.max(0, rel)) * 34;
          const opacity = rel < 0 ? Math.max(0, 1 + rel * 1.2) : Math.max(0.15, 1 - rel * 0.16);
          const card = taleCard(m.entry.cardId);
          const front = i === near;
          return (
            <article
              key={m.entry.key}
              className="memory__card"
              data-front={front || undefined}
              data-hit={i === hit || undefined}
              data-result={m.entry.result ?? 'open'}
              style={{ transform: `translate(-50%, -50%) translate3d(${x}%, ${-rel * 10}%, ${z}px)`, opacity, zIndex: 100 - i, pointerEvents: front ? 'auto' : 'none' } as CSSProperties}
            >
              <button type="button" onClick={() => { if (!dragged.current) openPast(m.entry.key, { memoryAt: near }); }} tabIndex={front ? 0 : -1} aria-label={`${m.title}, ${m.result}. Open the card`}>
                <img src={artFor(m.entry.cardId, card?.kind ?? 'scene')} alt="" width={267} height={120} decoding="async" />
                <span className="memory__top">
                  <span className="memory__tag">{m.kind}</span>
                  <span className="memory__when">{dayLabel(m.day, now)} {new Date(m.entry.time).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</span>
                </span>
                <strong className="memory__title">{m.title}</strong>
                <span className="memory__result">{m.result}{m.entry.line ? ` · ${m.entry.line}` : ''}</span>
                {front ? <span className="memory__omen">{omenOf(m.entry.cardId)}</span> : null}
              </button>
            </article>
          );
        })}
      </div>

      <div className="memory__line">
        <div className="memory__now">
          <label htmlFor="memory-range">Timeline</label>
          <span>{current ? `${dayLabel(current.day, now)} · ${near + 1} of ${moments.length}` : ''}</span>
        </div>
        <input
          id="memory-range" type="range" min={0} max={last} step={0.01} value={t}
          aria-valuetext={current ? `${current.title}, ${dayLabel(current.day, now)}` : ''}
          onChange={(e) => { setHit(-1); go(Number(e.target.value)); }}
        />
        <div className="memory__days">
          {stops.map((s) => (
            <button key={s.index} type="button" aria-current={near >= s.index && (stops.find((x) => x.index > s.index)?.index ?? Infinity) > near} onClick={() => { setHit(-1); go(s.index); }}>
              {s.label}
            </button>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  );
}
