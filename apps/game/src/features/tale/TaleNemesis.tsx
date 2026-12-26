/**
 * The last monster's own page (Infinite 2026-12-11: *"Mistä näen loppuhirviön? Sille voisi
 * laittaa kanssa oman sivun, missä pikkuhiljaa paljastuu hirviön luonne, lore ja statsit"*).
 * Its picture comes out of the dark a layer at a time; each locked layer says what opens it.
 */
import type { CSSProperties } from 'react';
import { SIGNS, SIGN_STAGES, SPECIAL_TEXT, WAKES_UNKNOWN, WAKE_STAKES, chapterOf, foeOf, lessonDice, lessons, nemesis, signsSeen, toughnessFor } from '@es3/core';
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
  const { cycle } = chapterOf(adventurer);
  const dice = lessonDice(adventurer, cycle);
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

      <p className="char-label">Its signs{dice ? ` · +${dice} ${dice === 1 ? 'die' : 'dice'} against it` : ''}</p>
      <ol className="nem-signs">
        {SIGN_STAGES.map((stage, i) => {
          const s = SIGNS[n.card.id]![i]!;
          const held = lessons(adventurer, cycle).includes(i + 1);
          const seen = signsSeen(adventurer, cycle).includes(i + 1);
          return (
            <li key={stage} data-state={held ? 'held' : seen ? 'seen' : 'dark'}>
              <strong>{seen ? s.title : `Chapter ${i + 1}: ${stage}`}</strong>
              <span>{held ? s.lesson : seen ? 'You saw it, and learned nothing.' : 'Not yet.'}</span>
            </li>
          );
        })}
      </ol>
      <p className="tale-foot">Every two signs you hold out against are a die more against it.</p>

      <p className="char-label">Its numbers</p>
      {n.known >= 3 ? (
        <>
          <dl className="char-attrs nem-stats">
            <div><dt>Might</dt><dd>{n.might}</dd><dd className="char-attrs__does">Mind a blow</dd></div>
            <div><dt>Hits</dt><dd>{toughnessFor(foeOf(n.card), adventurer)}</dd><dd className="char-attrs__does">at your level</dd></div>
            <div><dt>Comes</dt><dd>{n.card.id === 'boss-deep' ? 'Rite' : 'Ch. 7'}</dd><dd className="char-attrs__does">{n.card.id === 'boss-deep' ? 'a Mythos card' : 'and never before'}</dd></div>
          </dl>
          {special ? <p className="tale-foe"><strong>Special.</strong> {SPECIAL_TEXT[special]}</p> : null}
          <p className="tale-text">{n.lore.ending}</p>
        </>
      ) : <Locked what="Might, hits, how it ends" when="when you meet it" />}

      <p className="char-label">Its end</p>
      {n.known >= 4 ? <p className="tale-text nem-epitaph">{n.lore.epitaph}</p> : <Locked what="Its end" when="when you beat it" />}

      <p className="tale-foot">Met {n.met} time{n.met === 1 ? '' : 's'} · beaten {n.beaten}. It comes only in chapter 7.</p>
    </div>
  );
}
