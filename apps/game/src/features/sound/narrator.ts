/**
 * Read the cards aloud (BRDC-SOUND-001): the phone's own voice (Web Speech), so a card can
 * be heard with the phone in a hand or a pocket. What is read is what the card shows:
 * its words and ways, then how it went and the rising dark.
 */
import { ATTRIBUTE_NAME, omenOf, taleCard, thenOf, waysOf } from '@es3/core';
import type { EncounterCard } from '@es3/core';
import type { TaleState } from '@es3/core';

const synth = (): SpeechSynthesis | null => (typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null);

export const canNarrate = (): boolean => synth() !== null;

/** Say it, cutting off whatever was being said. */
export function say(text: string): void {
  const s = synth();
  if (!s || !text) return;
  s.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-GB';
  u.rate = 0.95;
  const voice = s.getVoices().find((v) => v.lang.startsWith('en-GB')) ?? s.getVoices().find((v) => v.lang.startsWith('en'));
  if (voice) u.voice = voice;
  s.speak(u);
}

export function hush(): void {
  synth()?.cancel();
}

const list = (ways: readonly { label: string; attr: string }[]): string =>
  ways.map((w, i) => `${i + 1}: ${w.label}, ${ATTRIBUTE_NAME[w.attr as keyof typeof ATTRIBUTE_NAME]}.`).join(' ');

/** What the card on the table says now, as one passage; empty when there is nothing new. */
export function passage(t: TaleState | null): string {
  const p = t?.current;
  const card = p ? taleCard(p.cardId) : undefined;
  if (!p || !card) return '';
  if (p.phase === 'choose') {
    if (card.kind === 'interlude') return `${card.title}. ${card.text} ${card.options.map((o, i) => `${i + 1}: ${o.label}.`).join(' ')}`;
    const ways = card.kind === 'monster' ? waysOf(card) : card.options;
    return `${card.title}. ${card.text} ${ways.length ? `Choose a way. ${list(ways)}` : ''}`;
  }
  if (p.phase === 'rolled') return 'One success short. Reroll, or keep it.';
  if (p.phase === 'then' && p.first) {
    const then = thenOf(card, p.first.pass, p.first.beat);
    return `${p.first.message} ${then.text} What now? ${list(then.ways.map(([attr, label]) => ({ attr, label })))}`;
  }
  if (p.phase === 'result') return card.kind === 'interlude' ? p.message ?? '' : `${p.message ?? ''} The rising dark. ${omenOf(card.id)}`;
  return '';
}

/** A card opened from the map or the Journal, read as lore: what it was, how it went, what it foretells. */
export function lore(card: EncounterCard, outcome: string, line?: string): string {
  return [`${card.title}.`, card.text, `${outcome}.`, line ?? '', ...(card.kind === 'interlude' ? [] : ['The rising dark.', omenOf(card.id)]), card.truth ? `A true thing. ${card.truth}` : ''].filter(Boolean).join(' ');
}

export const speaking = (): boolean => synth()?.speaking ?? false;
