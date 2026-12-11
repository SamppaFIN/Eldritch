/**
 * The cards met, left on the map (Infinite 2026-12-11: *"haluan että kartalle jää merkki
 * kohtaamisesta. Eli nuo kuvat myös"*): a round marker with the card's own picture where it
 * came, ringed by how it went. A tap opens a small note with what it was and how it ended.
 */
import { useEffect } from 'react';
import { Marker, Popup } from 'maplibre-gl';
import type { Map as MapLibreMap } from 'maplibre-gl';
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

/** The newest this many stay on the map; older ones are in the Journal. */
export const MARKS_MAX = 80;

export function useJournalMarks(map: MapLibreMap | null, ready: boolean, marks: readonly JournalMark[] | undefined): void {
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
      const note = document.createElement('div');
      const title = document.createElement('strong');
      title.textContent = m.title;
      const line = document.createElement('span');
      line.textContent = `${m.result} · ${m.when}`;
      note.className = 'journal-pop';
      note.append(title, line);
      const popup = new Popup({ offset: 18, closeButton: false, className: 'journal-popup' }).setDOMContent(note);
      return new Marker({ element: el }).setLngLat([m.at.lng, m.at.lat]).setPopup(popup).addTo(map);
    });
    return () => made.forEach((mk) => mk.remove());
  }, [map, ready, marks]);
}
