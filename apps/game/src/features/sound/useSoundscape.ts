/**
 * The walk's sound around the cards (BRDC-SOUND-001): the drone while a tale runs, the act
 * and omen bells, and the narrator reading each card as it turns. Each part has its own
 * switch in the menu: Sound, Music, Read cards aloud.
 */
import { useEffect, useRef } from 'react';
import type { TaleState } from '@es3/core';
import { actCue, omenCue, unlockAudio } from './audio.js';
import { startMusic, stopMusic } from './music.js';
import { hush, passage, say } from './narrator.js';

export interface Soundscape {
  sound: boolean;
  music: boolean;
  narrator: boolean;
}

export function useSoundscape(tale: TaleState | null, { sound, music, narrator }: Soundscape): void {
  const running = !!tale;
  useEffect(() => {
    if (music && running) {
      unlockAudio();
      startMusic();
    } else stopMusic();
  }, [music, running]);
  useEffect(() => () => stopMusic(), []);

  const p = tale?.current;
  const beat = p ? `${tale?.id}:${tale?.encounters}:${p.phase}:${p.fight?.round ?? 0}` : '';
  const last = useRef('');
  useEffect(() => {
    if (!beat || beat === last.current) return;
    last.current = beat;
    if (narrator) say(passage(tale));
    if (p?.phase === 'result' || p?.phase === 'then') {
      if (p.events.slice(p.arrived ?? 0).some((e) => /^Act \d+ complete/.test(e))) actCue(sound);
      if (p.phase === 'result') omenCue(sound);
    }
  }, [beat, narrator, sound, tale, p]);

  useEffect(() => {
    if (!narrator) hush();
  }, [narrator]);
}
