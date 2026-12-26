/**
 * The cards met, left on the map (Infinite 2026-12-11: *"haluan että kartalle jää merkki
 * kohtaamisesta. Eli nuo kuvat myös"*): a round marker with the card's own picture where it
 * came, ringed by how it went. A tap opens the whole card (`TalePastCard`), where a test
 * failed on this walk can be tried again for clues.
 */
import { useEffect } from 'react';
import { Marker } from 'maplibre-gl';
import { openPast } from './journal.js';
import type { Map as MapLibreMap } from 'maplibre-gl';
import { cellCentre } from '@es3/core';
import type { LatLng } from '@es3/core';

export interface JournalMark {
  key: string;
  at: LatLng;
  art: string;
  title: string;
  /** "Passed", "Beaten", … or "Unresolved". */
  result: string;
  tone: 'good' | 'bad' | 'away' | 'open';
  /** "Today 19:42", "Tuesday 8 December 20:05". */
  when: string;
}

/** A place found on the walks, or the one the walker asked the map to show (BRDC-PLACE-001). */
export interface PlaceMark {
  h3: string;
  name: string;
  goal: boolean;
}

/** All that the tale leaves on the map. */
export interface TaleMarks {
  cards: readonly JournalMark[];
  places: readonly PlaceMark[];
}
export const NO_MARKS: TaleMarks = { cards: [], places: [] };

/** The newest this many stay on the map; older ones are in the Journal. */
export const MARKS_MAX = 80;

/** A gold star and a name in the middle of the hex; the goal is larger and lit. */
function usePlaceMarks(map: MapLibreMap | null, ready: boolean, places: readonly PlaceMark[] | undefined): void {
  useEffect(() => {
    if (!map || !ready || !places?.length) return;
    const made = places.map((p) => {
      const el = document.createElement('div');
      el.className = 'place-mark';
      if (p.goal) el.dataset.goal = 'true';
      el.textContent = p.name;
      const at = cellCentre(p.h3);
      return new Marker({ element: el, anchor: 'top' }).setLngLat([at.lng, at.lat]).addTo(map);
    });
    return () => made.forEach((mk) => mk.remove());
  }, [map, ready, places]);
}

export function useTaleMarks(map: MapLibreMap | null, ready: boolean, marks: TaleMarks | undefined): void {
  useJournalMarks(map, ready, marks?.cards);
  usePlaceMarks(map, ready, marks?.places);
}

function useJournalMarks(map: MapLibreMap | null, ready: boolean, marks: readonly JournalMark[] | undefined): void {
  useEffect(() => {
    if (!map || !ready || !marks?.length) return;
    const made = marks.slice(-MARKS_MAX).map((m) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'journal-mark';
      el.dataset.tone = m.tone;
      el.setAttribute('aria-label', `${m.title}: ${m.result}, ${m.when}`);
      const img = document.createElement('img');
      img.src = m.art;
      img.alt = '';
      img.decoding = 'async';
      el.append(img);
      el.addEventListener('click', (ev) => {
        ev.stopPropagation();
        openPast(m.key);
      });
      return new Marker({ element: el }).setLngLat([m.at.lng, m.at.lat]).addTo(map);
    });
    return () => made.forEach((mk) => mk.remove());
  }, [map, ready, marks]);
}
