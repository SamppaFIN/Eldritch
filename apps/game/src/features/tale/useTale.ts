/**
 * One walk, one tale — the hook between the trail and the card engine (BRDC-FAST-001).
 *
 * The tale's clock is the trail's own: the latest accepted fix's time and the run's
 * accepted distance. A phone in a pocket, a route played back and the demo walk all drive
 * it, and standing still never brings a card, because no fix is accepted.
 *
 * Infinite 2026-12-02: *"voisko nyt vaan alottaa tarinan"*. No "begin" button: choosing a
 * calling starts the first tale at once, and after that a tale starts by itself once you
 * have walked 20 m.
 *
 * The walker, the tale and the ending are one state, and every change is computed from
 * the one before it (`taleFlow.ts`): the map re-renders many times a second, and a step
 * computed from a stale copy would quietly undo a tap (a tale begun, then gone).
 *
 * The season comes from the Worker: its seed and Doom, winter and the Reckoning when it is
 * played by cards (BRDC-RULESET-001). Before that — the `?s4` preview — the tale walks
 * under the coming season's sky: winter, on the preview's own seed.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { acceptRoll, buy, choose, follow, leaveHome, takeWith, replayPast, retryPast, crossReference, dismiss, pressOn, rerollWithClue, raiseLevel, rest, rulesetOf, takeOffer } from '@es3/core';
import type { Adventurer, ClassId, Counter, Ending, Extras, GameRepository, LatLng, LevelChoice, Retried, Season, TaleState, TalePlace } from '@es3/core';
import { seasonOnce } from '../../data/season.js';
import { PREVIEW_SEED, QUIET_SKY, advance, create, drawNow, endWalk, freshStory, held, nightfall, retire, takeCard, turnOver, visit, waiting, type Sky, type Story } from './taleFlow.js';
import { daysFrom, type DayRow } from './days.js';
import { noteReplay, noteResult, noteRetry, replayable, retryable, type JournalEntry } from './journal.js';
import type { QueuedCard } from './pocket.js';
import { sendTale } from './seasonLink.js';
import {
  cue, loadAdventurer, loadChronicles, loadHeirloom, loadStoryFor, loadTale, localDay, outcomeCue, saveAdventurer, saveChronicles, saveHeirloom,
  saveStoryFor, saveTale, unlockAudio,
} from './taleStore.js';

export { AUTO_BEGIN_M, PREVIEW_SEED } from './taleFlow.js';

export interface UseTaleInput {
  distanceM: number;
  /**
   * The trail has restored its run. Before that its distance reads 0 and then jumps back to
   * the run's own: counted, that jump was walked twice (Infinite 2026-12-11: *"Nyt refresh
   * tuplaa askelmäärän"*).
   */
  ready?: boolean;
  /** The latest accepted fix's time, or the clock. */
  at: number;
  /**
   * The clock a tap goes by. `at` is the trail's last fix, and in the morning that is still
   * yesterday's: a tale begun by it told yesterday's chapter again (BRDC-FAST-007).
   */
  now?: (() => number) | undefined;
  point: LatLng | null;
  sound: boolean;
  vibration: boolean;
  calm?: boolean;
  /** Storage namespace: '' for the real story, `DEMO_NS` for the demo walk. */
  ns?: string;
  /** The realm, for sending clues and blows to the shared season (never from the demo). */
  repository?: GameRepository | null;
  /** The phone is in the pocket: due cards stack (`pocket.ts`). */
  pocket?: boolean;
  /** Test mode (BRDC-SIM-004): a chapter for every tale. */
  test?: boolean;
}

const NO_PLACES: readonly TalePlace[] = [];
const NO_QUEUE: readonly QueuedCard[] = [];
const NO_JOURNAL: readonly JournalEntry[] = [];
const NO_DAYS: readonly DayRow[] = [];

export interface TaleApi {
  adventurer: Adventurer | null;
  tale: TaleState | null;
  /** Between walks: today's tale, waiting to go on. */
  kept: TaleState | null;
  /** Just ended: the next walk waits for a tap. */
  held: boolean;
  ending: Ending | null;
  /** The ending is a walk the night ended: nobody else did (BRDC-FAST-008). */
  overnight: boolean;
  walkedM: number;
  /** The tale's own clock, for "how long until the next card". */
  clockMs: number;
  /** The shared season, once the Worker has answered. */
  season: Season | null;
  /** Cards stacked while the phone was in the pocket. */
  queue: readonly QueuedCard[];
  /** Every card dealt on the walk and how it came out (`journal.ts`). */
  journal: readonly JournalEntry[];
  /** The walking days behind the walker (`days.ts`). */
  days: readonly DayRow[];
  /** Turn over the oldest stacked card. */
  turnOver: () => void;
  sky: Sky;
  chronicles: Story['chronicles'];
  heirloom: string | null;
  /** Places found on the walk (`places.ts`), for the map and the pack. */
  places: readonly TalePlace[];
  create: (name: string, cls: ClassId) => void;
  /** The adventurer takes the name the walker gives them (issue #11). */
  rename: (name: string) => void;
  /** Skip the wait: the next card now (or the tale, if none is running). */
  next: () => void;
  /** The next card now, for its steps, on a promise if the purse is short (BRDC-STEPCOIN-003), from the Steps tile. */
  takeCard: () => void;
  choose: (index: number, extras: Extras) => void;
  /** A way in a card's second beat (BRDC-STORY-004). */
  follow: (index: number) => void;
  reroll: () => void;
  ability: () => void;
  accept: () => void;
  press: () => void;
  walkOn: () => void;
  /** Take another of the reward's three (BRDC-GROW-001). */
  take: (id: string) => void;
  /** Spend a level on what the walker chose (BRDC-GROW-002). */
  raise: (c: LevelChoice) => void;
  /** Take a card with you, or leave it home (BRDC-HAND-002). */
  move: (id: string, to: 'with' | 'home') => void;
  /** Buy from the step shop (BRDC-STEPCOIN-002). */
  buy: (counter: Counter, id: string) => void;
  /** Do what the place you stand at offers (BRDC-PLACE-001). */
  visit: (id: string) => void;
  end: () => void;
  closeEnding: () => void;
  /** The story is told: into the Chronicles, handing on `item` (or nothing). */
  passOn: (item?: string) => void;
  /** Try a card failed on this walk again, for clues (`retry.ts`); `null` if it cannot be. */
  retry: (key: string) => Retried | null;
  /** Play a card failed on this walk again, whole, for steps (`retry.ts`); `false` if it cannot be. */
  replay: (key: string) => boolean;
}

/** The sky over the tale: the season's when it is played by cards, the coming winter's in the preview. */
export function skyOf(season: Season | null): Sky {
  if (season && rulesetOf(season) === 'cards') {
    return { seed: season.seed, doom: season.phase === 'open' ? season.doom : 0, winter: season.overlay === 'winter', reckoning: season.phase === 'reckoning' };
  }
  return { ...QUIET_SKY, seed: PREVIEW_SEED, winter: true, doom: season?.phase === 'open' ? season.doom : 0 };
}

export function useTale({ distanceM, ready = true, at, now, point, sound, vibration, calm = false, ns = '', repository = null, pocket = false, test = false }: UseTaleInput): TaleApi {
  const [story, setStory] = useState<Story>(() => {
    const a = loadAdventurer(ns);
    const old = loadTale(distanceM, at, ns);
    const saved = old.days ? old : { ...old, days: daysFrom(old.journal ?? [], a, old.tale?.id) };
    return {
      adventurer: a ? rest(a, localDay(Date.now())) : null, saved, ending: null, idleFrom: saved.walkedM,
      chronicles: loadChronicles(ns), heirloom: loadHeirloom(ns),
    };
  });
  const [season, setSeason] = useState<Season | null>(null);
  const sky = { ...skyOf(season), test };
  const clock = () => Math.max(at, now?.() ?? at);
  const tapAt = clock();
  const here = useRef({ at: tapAt, point, sky });
  // Read when tapped, not when drawn: the screen may have been open since before midnight.
  here.current = { get at() { return clock(); }, point, sky };

  useEffect(() => {
    let live = true;
    void seasonOnce().then((s) => {
      if (!live) return;
      setSeason(s);
      // The first sight of a new cards season: the story starts from the beginning.
      if (!ns && s && rulesetOf(s) === 'cards' && loadStoryFor() !== s.n) {
        saveStoryFor(s.n);
        setStory(freshStory);
      }
    });
    return () => {
      live = false;
    };
  }, [ns]);

  useEffect(() => saveAdventurer(story.adventurer, ns), [story.adventurer, ns]);
  useEffect(() => saveTale(story.saved, ns), [story.saved, ns]);
  useEffect(() => saveChronicles(story.chronicles, ns), [story.chronicles, ns]);
  useEffect(() => saveHeirloom(story.heirloom, ns), [story.heirloom, ns]);

  const { seed, doom, winter, reckoning } = sky;
  useEffect(() => {
    if (!ready) return;
    setStory((cur) => advance(cur, { distanceM, at, point, calm, pocket, sky: { seed, doom, winter, reckoning, test } }));
  }, [ready, distanceM, at, point, calm, pocket, seed, doom, winter, reckoning, test]);

  // A new day comes to a phone left alone as well: looked at again, or lying open.
  const onTable = !!story.saved.tale?.current;
  useEffect(() => {
    if (!ready || ns) return;
    const look = () => setStory((cur) => nightfall(cur, here.current.at));
    look();
    const id = setInterval(look, 60_000);
    document.addEventListener('visibilitychange', look);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', look);
    };
  }, [ready, ns, onTable]);

  // A card stacked in the pocket: one short buzz, so the walker knows one waits.
  const stacked = story.saved.queue?.length ?? 0;
  const lastStacked = useRef(stacked);
  useEffect(() => {
    if (stacked > lastStacked.current) cue(false, vibration);
    lastStacked.current = stacked;
  }, [stacked, vibration]);

  // A card arrived, or a tale began by itself: buzz once. A tale begun by a tap stays quiet.
  const tapped = useRef(false);
  const tale = story.saved.tale;
  const beat = `${tale?.id ?? ''}:${tale?.encounters ?? 0}`;
  const lastBeat = useRef(beat);
  useEffect(() => {
    if (beat === lastBeat.current) return;
    lastBeat.current = beat;
    if (tale && !tapped.current) cue(sound, vibration);
    tapped.current = false;
  }, [beat, tale, sound, vibration]);

  // A test settled: its sound, and a knock if it cost Mind (BRDC-ART-009).
  const p = tale?.current;
  const settled = p?.phase === 'result' && p.faces ? `${tale?.id}:${tale?.encounters}:${p.pressed ? 'deeper' : 'first'}` : '';
  const lastSettled = useRef(settled);
  useEffect(() => {
    if (!settled || settled === lastSettled.current) return;
    lastSettled.current = settled;
    outcomeCue(p?.pass ? 'pass' : 'fail', sound);
    if (p?.events.some((e) => e.endsWith(' Mind') && e.startsWith('−'))) setTimeout(() => outcomeCue('hurt', sound), 450);
  }, [settled, p, sound]);

  // A tale ended: its clues and blows go to the shared season — the real story only.
  const sentFor = useRef<Ending | null>(null);
  useEffect(() => {
    const e = story.ending;
    if (!e || ns || sentFor.current === e) return;
    sentFor.current = e;
    void sendTale(repository, season, e.gathered, e.dealt);
  }, [story.ending, ns, repository, season]);

  const apply = useCallback((f: (t: TaleState, a: Adventurer) => { tale: TaleState; adventurer: Adventurer }) => {
    setStory((cur) => {
      if (!cur.adventurer || !cur.saved.tale) return cur;
      const step = f(cur.saved.tale, cur.adventurer);
      const journal = noteResult(cur.saved.journal ?? NO_JOURNAL, step.tale);
      return { ...cur, adventurer: step.adventurer, saved: { ...cur.saved, tale: step.tale, ...(journal !== cur.saved.journal ? { journal: [...journal] } : {}) } };
    });
  }, []);

  // The hand and the shop belong between cards: what is on the table was dealt to the hand you had.
  const between = (f: (a: Adventurer) => Adventurer): void =>
    setStory((cur) => (cur.adventurer && !cur.saved.tale?.current ? { ...cur, adventurer: f(cur.adventurer) } : cur));

  const end = useCallback(() => setStory((cur) => endWalk(cur, here.current.at)), []);

  return {
    adventurer: story.adventurer,
    tale,
    kept: waiting(story, tapAt, sky),
    held: !tale && held(story.saved, tapAt),
    ending: story.ending,
    overnight: !!story.overnight,
    walkedM: story.saved.walkedM,
    clockMs: story.saved.clockMs,
    season,
    sky,
    chronicles: story.chronicles,
    heirloom: story.heirloom,
    places: story.saved.places ?? NO_PLACES,
    queue: story.saved.queue ?? NO_QUEUE,
    journal: story.saved.journal ?? NO_JOURNAL,
    days: story.saved.days ?? NO_DAYS,
    turnOver: () => {
      unlockAudio();
      setStory((cur) => turnOver(cur, here.current.sky));
    },
    next: () => {
      unlockAudio();
      const { at: t, point: pt, sky: k } = here.current;
      setStory((cur) => drawNow(cur, pt, t, k));
    },
    takeCard: () => {
      unlockAudio();
      tapped.current = true;
      const { at: t, point: pt, sky: k } = here.current;
      setStory((cur) => takeCard(cur, pt, t, k));
    },
    create: (name, cls) => {
      unlockAudio();
      tapped.current = true;
      const { at: t, point: pt, sky: k } = here.current;
      setStory((cur) => create(cur, name, cls, t, pt, k));
    },
    rename: (name) => {
      const clean = name.trim().slice(0, 40);
      if (clean) setStory((cur) => (cur.adventurer ? { ...cur, adventurer: { ...cur.adventurer, name: clean } } : cur));
    },
    choose: (index, extras) => apply((t, a) => choose(t, a, index, extras, Math.random)),
    follow: (index) => apply((t, a) => follow(t, a, index, Math.random)),
    reroll: () => apply((t, a) => rerollWithClue(t, a, Math.random)),
    ability: () => apply((t, a) => crossReference(t, a, Math.random)),
    accept: () => apply((t, a) => acceptRoll(t, a, Math.random)),
    press: () => apply((t, a) => pressOn(t, a, Math.random)),
    walkOn: () => {
      // A beaten last monster wins the tale outright: it ends here, not 13 cards later (play-test v0.25.0, finding 1).
      const over = !!story.saved.tale?.bossBeaten;
      apply((t, a) => ({ tale: dismiss(t), adventurer: a }));
      if (over) end();
    },
    take: (id) => apply((t, a) => takeOffer(t, a, id)),
    raise: (c) => setStory((cur) => (cur.adventurer ? { ...cur, adventurer: raiseLevel(cur.adventurer, c) } : cur)),
    move: (id, to) => between((a) => (to === 'with' ? takeWith(a, id) : leaveHome(a, id))),
    buy: (counter, id) => between((a) => buy(a, localDay(here.current.at), counter, id)?.adventurer ?? a),
    visit: (id) => {
      unlockAudio();
      tapped.current = true;
      const { at: t, point: pt, sky: k } = here.current;
      setStory((cur) => visit(cur, id, pt, t, k));
    },
    end,
    closeEnding: () => setStory((cur) => ({ ...cur, ending: null })),
    passOn: (item) => setStory((cur) => retire(cur, item, here.current.at)),
    retry: (key) => {
      const { tale: t0, journal = NO_JOURNAL } = story.saved;
      const e = journal.find((x) => x.key === key);
      if (!e || !t0 || !story.adventurer || !retryable(e, t0)) return null;
      const r = retryPast(t0, story.adventurer, { cardId: e.cardId, way: e.way!, ...(e.diff !== undefined ? { diff: e.diff } : {}) }, Math.random);
      if (!r) return null;
      setStory((cur) =>
        cur.saved.tale !== t0 ? cur : {
          ...cur, adventurer: r.step.adventurer,
          saved: { ...cur.saved, tale: r.step.tale, journal: noteRetry(cur.saved.journal ?? NO_JOURNAL, key, r.roll.pass, r.message, r.gained) },
        },
      );
      return r;
    },
    replay: (key) => {
      const { tale: t0, journal = NO_JOURNAL } = story.saved;
      const e = journal.find((x) => x.key === key);
      if (!e || !t0 || !story.adventurer || !replayable(e, t0)) return false;
      const s = replayPast(t0, story.adventurer, { key, cardId: e.cardId, way: e.way ?? 0, ...(e.diff !== undefined ? { diff: e.diff } : {}) });
      if (!s) return false;
      tapped.current = true;
      setStory((cur) =>
        cur.saved.tale !== t0 ? cur : { ...cur, adventurer: s.adventurer, saved: { ...cur.saved, tale: s.tale, journal: noteReplay(cur.saved.journal ?? NO_JOURNAL, key) } },
      );
      return true;
    },
  };
}
