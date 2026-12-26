/**
 * Season 4's two materials (BRDC-ART-009): a liquid-glass button in a metal ring, and the
 * card frame from the Claude Design board — a cone of light for a rim, a bloom in the
 * corner, and a figure drawn from the card's own formula.
 *
 * Infinite 2026-12-02: *"käyttöliittymässä käytä metallisia ja läpinäkyvä nestemäisiä nappeja"*.
 */
import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from 'react';
import { SIGIL_ACCENT, sigil, type SigilKind } from './sigil.js';

export interface LiquidProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Gold for the way forward, steel for everything else. */
  metal?: 'gold' | 'steel';
  small?: boolean;
}

export function Liquid({ metal = 'gold', small = false, className, children, ...rest }: LiquidProps) {
  return (
    <button type="button" {...rest} className={className ? `liquid ${className}` : 'liquid'} data-metal={metal} data-small={small || undefined}>
      <span className="liquid__label">{children}</span>
    </button>
  );
}

export interface TaleFrameProps {
  kind: SigilKind;
  /** Seeds the figure: the same card always draws the same one. */
  id: string;
  titleId: string;
  head: ReactNode;
  side?: ReactNode;
  /** The card's picture (cardArt.ts): drawn at the top with the head's chips over it. */
  art?: string | undefined;
  /** A line over the picture's lower right: a monster's might and hits left. */
  /** How much of the picture has come out of the dark, 0–1 (a sign of the last monster). */
  artLight?: number | undefined;
  artNote?: ReactNode;
  /** The note's colour, as the outcome went (play-test v0.25.0: "Beaten" was coral). */
  artTone?: 'good' | 'bad' | 'away' | undefined;
  children: ReactNode;
}

export function TaleFrame({ kind, id, titleId, head, side, art, artLight, artNote, artTone, children }: TaleFrameProps) {
  return (
    <section className="tale-sheet" aria-labelledby={titleId} data-kind={kind} data-art={art ? '' : undefined} style={{ '--accent': SIGIL_ACCENT[kind] } as CSSProperties}>
      <div className="tale-rim">
        <div className="tale-face">
          {art ? (
            <div className="tale-art">
              <img src={art} alt="" width={267} height={120} decoding="async" style={artLight === undefined ? undefined : { filter: `brightness(${artLight}) saturate(${artLight})` }} />
              {artNote ? <p className="tale-art__note" data-tone={artTone}>{artNote}</p> : null}
            </div>
          ) : null}
          <div className="tale-head">
            <p className="tale-kind">{head}</p>
            {side ? <p className="tale-side">{side}</p> : null}
          </div>
          {art ? null : <svg className="tale-sigil" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
            <circle cx="100" cy="100" r="92" className="tale-sigil__ring" />
            <path d={sigil(kind, id)} pathLength={1} className="tale-sigil__path" />
          </svg>}
          {children}
        </div>
      </div>
    </section>
  );
}
