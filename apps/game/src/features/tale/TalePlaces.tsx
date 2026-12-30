/**
 * Places with something to do (BRDC-PLACE-001): the step counter, then every place worth
 * walking to, nearest first — what it gives, how far and which way, and a button when you
 * stand there. The rest show themselves on the map.
 */
import { useState } from 'react';
import { TOWN_M, backOpen, placeRows, shelf } from '@es3/core';
import type { Adventurer, AnchorSite, LatLng, PlaceRow, TalePlace } from '@es3/core';
import { Icon } from './icons.js';

/** Rows shown before "All places". */
const FIRST = 6;
const far = (m: number): string => (m < 1000 ? `${Math.max(10, Math.round(m / 10) * 10)} m` : `${(m / 1000).toFixed(1)} km`);

export interface TalePlacesProps {
  adventurer: Adventurer;
  places: readonly TalePlace[];
  sites: readonly AnchorSite[];
  point: LatLng | null;
  day: string;
  /** Do what the place offers; absent while a card is open or no walk runs. */
  onVisit?: ((row: PlaceRow) => void) | undefined;
  onShop: (counter: 'street' | 'back') => void;
  onShow?: ((row: PlaceRow) => void) | undefined;
  /** Why nothing can be done now, when `onVisit` is absent. */
  why?: string;
}

function Row({ r, onVisit, onShow, why }: { r: PlaceRow } & Pick<TalePlacesProps, 'onVisit' | 'onShow' | 'why'>) {
  const shop = r.kind === 'shop';
  const open = r.here && (!r.done || shop);
  return (
    <li className="place-row" data-here={r.here || undefined} data-done={(r.done && !shop) || undefined}>
      <span className="place-row__what">
        <strong>{r.name}</strong>
        <span>{r.gives}</span>
        <span className="place-row__when">{r.here ? 'you are here' : r.m === null ? 'waiting for your position' : `${far(r.m)} ${r.way}`}{r.done && !shop ? ' · again tomorrow' : ''}</span>
      </span>
      {open ? <button type="button" className="place-row__act" disabled={!onVisit} title={onVisit ? undefined : why} onClick={() => onVisit?.(r)}>{r.act}</button>
        : onShow ? <button type="button" className="place-row__map" aria-label={`Show on the map: ${r.name}`} onClick={() => onShow(r)}><Icon name="places" size={18} />Map</button> : null}
    </li>
  );
}

export function TalePlaces({ adventurer: a, places, sites, point, day, onVisit, onShop, onShow, why }: TalePlacesProps) {
  const [all, setAll] = useState(false);
  const rows = placeRows(places, sites, a, point, day);
  const shown = all ? rows : rows.slice(0, FIRST);
  // Standing at one beats walking to another.
  const goal = rows.find((r) => !r.done && r.here) ?? rows.find((r) => !r.done && r.m !== null);
  const cheapest = Math.min(...shelf(a, day, 'street').map((g) => g.price));
  return (
    <>
      <button type="button" className="place-shop" onClick={() => onShop('street')}>
        <Icon name="walk" size={26} />
        <span><strong>The step counter</strong>Four goods for steps, new every day. {a.steps >= cheapest ? `You have ${a.steps.toLocaleString('en-GB')}.` : `The cheapest is ${cheapest.toLocaleString('en-GB')}; you ${a.steps < 0 ? 'owe' : 'have'} ${Math.abs(a.steps).toLocaleString('en-GB')}.`}</span>
        <span aria-hidden="true">›</span>
      </button>
      {backOpen(a, day) ? <button type="button" className="place-shop" onClick={() => onShop('back')}><Icon name="item" size={26} /><span><strong>The back shelf</strong>Open to you until midnight.</span><span aria-hidden="true">›</span></button> : null}
      <h3 className="pack-head">Places to walk to <span>{rows.length ? 'nearest first' : ''}</span></h3>
      {!places.length ? (
        <p className="tale-note">{goal ? <>Start with <strong>{goal.name}</strong>, {goal.here ? 'right here' : `${far(goal.m!)} ${goal.way}`}: {goal.gives}. </> : `No known place within ${TOWN_M / 1000} km. Walk any street you have not walked: `}{goal ? 'New ones turn up as you walk: about one card in five marks a place.' : 'about one card in five marks a place there.'}</p>
      ) : null}
      {why && rows.some((r) => r.here && !r.done) ? <p className="tale-foot">{why}</p> : null}
      <ul className="place-rows">
        {shown.map((r) => <Row key={r.id} r={r} onVisit={onVisit} onShow={onShow} {...(why ? { why } : {})} />)}
      </ul>
      {rows.length > FIRST ? <button type="button" className="tale-link" onClick={() => setAll(!all)}>{all ? 'Nearest only' : `All ${rows.length} places`}</button> : null}
    </>
  );
}
