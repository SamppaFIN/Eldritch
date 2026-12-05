/**
 * The card game's part in the shared season (BRDC-MYSTERY-001, BRDC-DOOM-004): the clues a
 * tale found go to the town's mysteries, and what it dealt the Ancient One to the Reckoning.
 *
 * Only a season played by cards, and only the real story — never the demo. The Worker keeps
 * each realm's highest clue count, so the season's running total is what is sent; damage
 * waits in the realm's Reckoning ledger until the Worker takes it, so a tale told off-line
 * still lands at the next one.
 */
import { MAX_DAMAGE_PER_CALL, load, rulesetOf, saveNow } from '@es3/core';
import type { GameRepository, Season } from '@es3/core';
import { postClues, postStrike } from '../../data/season.js';

const KEY = 'tale-season';

interface Book {
  n: number;
  clues: number;
}

/** The season's clues so far, this one's added. */
export function addClues(book: Book | null, n: number, gathered: number): Book {
  return { n, clues: (book && book.n === n ? book.clues : 0) + Math.max(0, gathered) };
}

export async function sendTale(repository: GameRepository | null, season: Season | null, gathered: number, dealt: number): Promise<void> {
  if (!repository || !season || rulesetOf(season) !== 'cards') return;
  if (season.phase !== 'open' && season.phase !== 'reckoning') return;
  const realm = (await repository.getProfile()).id;
  const book = addClues(load<Book | null>(KEY, null), season.n, gathered);
  saveNow(KEY, book);
  if (book.clues > 0) await postClues(realm, book.clues);
  if (season.phase !== 'reckoning') return;
  if (dealt > 0) await repository.reckoning.land(dealt);
  const send = Math.min((await repository.reckoning.ledger()).unsent, MAX_DAMAGE_PER_CALL);
  if (send > 0 && (await postStrike(realm, send))) await repository.reckoning.sent(send);
}
