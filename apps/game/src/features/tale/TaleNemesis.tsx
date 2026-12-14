/**
 * The last monster's own page (Infinite 2026-12-11: *"Mistä näen loppuhirviön? Sille voisi
 * laittaa kanssa oman sivun, missä pikkuhiljaa paljastuu hirviön luonne, lore ja statsit"*).
 * Its picture comes out of the dark a layer at a time; each locked layer says what opens it.
 */
import type { CSSProperties } from 'react';
import { SPECIAL_TEXT, WAKES_UNKNOWN, WAKE_STAKES, foeOf, nemesis, toughnessFor } from '@es3/core';
import type { Adventurer } from '@es3/core';
import { artFor } from './cardArt.js';

const LIGHT = ['0.12', '0.3', '0.55', '0.85', '1'] as const;

function Locked({ what, when }: { what: string; when: string }) {
  return <p className="nem-locked"><span aria-hidden="true">🔒</span> <strong>{what}</strong> · {when}</p>;
}

/** A small teaser for Character and the Journal: picture, name or rumour, a link. */
export function NemesisTeaser({ adventurer, onOpen }: { adventurer: Adventurer; onOpen: () => void }) {
  const n = nemesis(adventurer);
  return (
    <button type="button" className="nem-teaser" onClick={onOpen} style={{ '--light': LIGHT[n.known] } as CSSProperties}>
      <img src={artFor(n.card.id, 'monster')} alt="" width={96} height={44} />
      <span><span className="char-box__label">The last monster</span><strong>{n.known ? n.card.title : 'Something waits'}</strong><span className="nem-teaser__more">{n.next ?? 'Known in full'} ›</span></span>
    </button>
  );
}

export function TaleNemesis({ adventurer }: { adventurer: Adventurer }) {
  const n = nemesis(adventurer);
  const special = foeOf(n.card).special;
  return (
    <div className="nem" style={{ '--light': LIGHT[n.known] } as CSSProperties}>
      <div className="nem-art"><img src={artFor(n.card.id, 'monster')} alt="" width={552} height={200} /></div>
      <p className="char-box__label">The last monster · {['a rumour', 'its name', 'its nature', 'its numbers', 'known in full'][n.known]}</p>
      <h3 className="nem-name">{n.known ? n.card.title : 'Something waits'}</h3>
      {n.known ? <p className="nem-epithet">{n.lore.epithet}</p> : null}
      <p className="tale-text nem-whisper">{n.lore.whisper}</p>

      <p className="char-label">Its nature</p>
      {n.known >= 2 ? <p className="tale-text">{n.lore.nature}</p> : <Locked what="Its nature" when="chapter 4, or when you meet it" />}

      <p className="char-label">If it wakes</p>
      <p className="tale-text">{n.known >= 2 ? n.lore.wakes : WAKES_UNKNOWN}</p>
      <p className="tale-foot">{WAKE_STAKES}</p>

      <p className="char-label">Its numbers</p>
      {n.known >= 3 ? (
        <>
          <dl className="char-attrs nem-stats">
            <div><dt>Might</dt><dd>{n.might}</dd><dd className="char-attrs__does">Mind a blow</dd></div>
            <div><dt>Hits</dt><dd>{toughnessFor(foeOf(n.card), adventurer)}</dd><dd className="char-attrs__does">at your level</dd></div>
            <div><dt>Comes</dt><dd>{n.card.id === 'boss-deep' ? 'Rite' : 'Act 2'}</dd><dd className="char-attrs__does">{n.card.id === 'boss-deep' ? 'a Mythos card' : 'in ch. 7 after act 1'}</dd></div>
          </dl>
          {special ? <p className="tale-foe"><strong>Special.</strong> {SPECIAL_TEXT[special]}</p> : null}
          <p className="tale-text">{n.lore.ending}</p>
        </>
      ) : <Locked what="Might, hits, how it ends" when="when you meet it" />}

      <p className="char-label">Its end</p>
      {n.known >= 4 ? <p className="tale-text nem-epitaph">{n.lore.epitaph}</p> : <Locked what="Its end" when="when you beat it" />}

      <p className="tale-foot">Met {n.met} time{n.met === 1 ? '' : 's'} · beaten {n.beaten}. It wakes after the second act of a tale — in the seventh chapter, after the first.</p>
    </div>
  );
}
