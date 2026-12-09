/**
 * The in-game guide, opened over the map (BRDC-WIKI-001, -003).
 *
 * Two modes in one panel: an `index` — the grouped front page plus the searchable
 * Reference, in `HelpIndex` — and a single entry, hand-written (`HELP`) or derived for a
 * Work / technology / Rite (`wikiEntry`). An entry carries a back link and a "See also"
 * list, so any deep link still opens the whole book.
 *
 * Not a modal — the player may be walking, and a focus trap is the wrong shape for
 * something you glance at. ESC and the close button dismiss it; it caps its height above
 * the HUD and scrolls inside, like the cell panel.
 */
import { useEffect, useRef } from 'react';
import { GlassPanel, RitualButton } from '@es3/ui';
import { HELP } from './help.js';
import type { HelpEntry, HelpTopic } from './help.js';
import { HelpIndex } from './HelpIndex.js';
import { refTitle, wikiEntry } from './wikiPages.js';
import type { WikiContext, WikiPage, WikiRef } from './wikiPages.js';
import './help-panel.css';
import { Linked } from '../tale/TaleTerms.js';
import { useTaleOn } from '../tale/useTaleOn.js';

/** What the panel is showing: the front page, or one page. `null` is closed. */
export type HelpView = WikiRef | 'index';

export interface HelpPanelProps {
  topic: HelpView | null;
  onNavigate: (to: HelpView) => void;
  /** Topics the player has met — the grouped index shows only these (BRDC-WIKI-002). */
  seen: ReadonlySet<HelpTopic>;
  /** Live data for a derived page's status line (BRDC-WIKI-003). */
  ctx?: WikiContext;
  /** Select a cell on the map from a Work page's site list (BRDC-WIKI-004). */
  onShowCell?: (h3: string) => void;
  onClose: () => void;
}

export function HelpPanel({ topic, onNavigate, seen, ctx, onShowCell, onClose }: HelpPanelProps) {
  const cards = useTaleOn(); // the tale's Guide links its words to the glossary (issue #18)
  const panelRef = useRef<HTMLDivElement>(null);

  // Focus goes back to whatever opened the Guide when it closes (§14, BRDC-WIKI-001). Keyed
  // on open/closed, not on the page: navigating inside must not move the return point. And
  // first, so the opener is read before the panel takes focus below.
  const open = topic !== null;
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    return () => {
      if (opener?.isConnected) opener.focus();
    };
  }, [open]);

  useEffect(() => {
    if (!topic) return;
    panelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [topic, onClose]);

  if (!topic) return null;
  const hand: HelpEntry | undefined =
    topic === 'index' ? undefined : (HELP as Record<string, HelpEntry | undefined>)[topic];
  const entry: HelpEntry | WikiPage | null =
    topic === 'index' ? null : (hand ?? wikiEntry(topic as WikiRef, ctx));
  const see: readonly WikiRef[] = entry?.see ?? [];
  const status = entry && 'status' in entry ? entry.status : undefined;
  const sites = entry && 'sites' in entry ? (entry.sites ?? []) : [];

  return (
    <GlassPanel
      as="section"
      ref={panelRef}
      className="help-panel"
      aria-label={entry ? entry.title : 'Guide'}
      tabIndex={-1}
    >
      {entry ? (
        <button type="button" className="help-panel__back" onClick={() => onNavigate('index')}>
          <span aria-hidden>‹</span> Guide
        </button>
      ) : null}

      <div className="help-panel__head">
        <h2 className="help-panel__title">{entry ? entry.title : 'Guide'}</h2>
        <RitualButton
          variant="ghost"
          className="help-panel__close"
          onClick={onClose}
          aria-label="Close"
        >
          <span aria-hidden>✕</span>
        </RitualButton>
      </div>

      {entry ? (
        <>
          {status ? (
            <p className="help-panel__status" role="status">
              {status}
            </p>
          ) : null}
          {entry.body.map((para, i) => (
            <p key={i} className="help-panel__para">
              {cards ? <Linked text={para} /> : para}
            </p>
          ))}
          {onShowCell && sites.length > 0 ? (
            <div className="help-panel__see">
              <h3 className="help-panel__see-heading">Where you have it</h3>
              <ul className="help-panel__see-list">
                {sites.map((h3, i) => (
                  <li key={h3}>
                    <button
                      type="button"
                      className="help-panel__link"
                      onClick={() => onShowCell(h3)}
                    >
                      Cell {i + 1} — show on map
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {see.length > 0 ? (
            <div className="help-panel__see">
              <h3 className="help-panel__see-heading">See also</h3>
              <ul className="help-panel__see-list">
                {see.map((t) => (
                  <li key={t}>
                    <button
                      type="button"
                      className="help-panel__link"
                      onClick={() => onNavigate(t)}
                    >
                      {refTitle(t)}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </>
      ) : (
        <HelpIndex seen={seen} onNavigate={onNavigate} />
      )}
    </GlassPanel>
  );
}
