/**
 * The bar along the bottom while you walk (BRDC-FAST-001): an aurora over the glass, how
 * close the next card is, and the buttons — "Next card" first.
 *
 * Infinite 2026-12-02: *"alapaneeli on tosi väritön ja tylsä.. laita nappi, simuloi
 * seuraavaan korttiin"*. One bar for both the real walk and the demo; the demo adds pause,
 * speed and its own way out.
 */
import { useId, useState } from 'react';
import type { CSSProperties } from 'react';
import { TAKE_STEPS, endCost, handLimit, handSize, owedAfter, owedSteps, taleActNeed, untilNext, walkOf } from '@es3/core';
import type { Adventurer, TaleState } from '@es3/core';
import { Liquid } from './parts.js';
import type { DemoWalk } from './useDemoWalk.js';
import type { PackView } from './TalePack.js';
import { Icon } from './icons.js';
import { TakePromise } from './TakePromise.js';
import { LIGHT_WHY, type Light } from './ambient.js';

const km = (m: number) => (m / 1000).toLocaleString('en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const clock = (ms: number) => `${Math.floor(ms / 60_000)}:${String(Math.ceil((ms % 60_000) / 1000) % 60).padStart(2, '0')}`;

/** Three aurora curtains, drawn once: two waves each, the light hanging from them. */
const CURTAINS = [0, 1, 2]
  .map((c) => {
    let d = '';
    for (let x = 0; x <= 400; x += 5) d += `${x ? 'L' : 'M'}${x} ${(14 + c * 6 + 6 * Math.sin(0.03 * x + c * 2) + 3 * Math.sin(0.09 * x - c)).toFixed(1)}`;
    return d;
  });

export interface WalkBarProps {
  adventurer: Adventurer;
  tale: TaleState | null;
  /** Between walks: today's tale, set down and waiting (BRDC-FAST-007). */
  kept?: TaleState | null;
  /** The walk was just ended: nothing begins by itself for a while. */
  ended?: boolean;
  clockMs: number;
  walkedM: number;
  /** The *calm pace*: 80 m between cards, not 130. */
  calm: boolean;
  onNext: () => void;
  /** Between walks: the chapter that can be opened now (BRDC-FAST-008), or none yet. */
  chapter?: number | null;
  onEnd: () => void;
  /** The adventurer's own card, at one of its three views (BRDC-HUD-015). */
  onPack: (view: PackView) => void;
  /** Places found, for the Places button's count. */
  placeCount?: number;
  /** You stand at a place that has something to give today (BRDC-PLACE-002). */
  atPlace?: boolean;
  /**
   * "Next card →" skips the wait: the demo, test mode, and the tester's `?s4` preview. A real walk in a
   * cards season waits for its feet (play-test 2026-12-05, finding 6).
   */
  canSkip: boolean;
  /** Test mode is on (BRDC-SIM-004): said on the bar, so a test is never taken for a walk. */
  testing?: boolean;
  walk: DemoWalk | null;
  onAgain: () => void;
  onExit: () => void;
  /** Kiertorata: the one thing the walk asks of you now (`ambient.ts`), or nothing. */
  needs?: string | null;
  /** Ympäristö: the light where you walk, and why the screen looks so. */
  light?: Light;
  /** Cards stacked in the pocket, and turning the next one over (`pocket.ts`). */
  stacked?: number;
  onTurnOver?: () => void;
  /** Pocket mode, set by hand (it also comes on by itself when the screen is off). */
  pocket?: boolean;
  onPocket?: () => void;
  /** *Take a card* for its steps (BRDC-STEPCOIN-003), in place of the free one; absent when it is not switched on. */
  onTake?: (() => void) | undefined;
}

export function WalkBar({ adventurer: a, tale, kept = null, ended = false, clockMs, walkedM, calm, onNext, chapter = null, onEnd, onPack, placeCount = 0, atPlace = false, canSkip, testing = false, walk, onAgain, onExit, stacked = 0, onTurnOver, pocket = false, onPocket, needs = null, light = 'day', onTake }: WalkBarProps) {
  const [why, setWhy] = useState(false);
  // Asked for at this card: a card that arrives by itself meanwhile takes the question away.
  const [askedAt, setAskedAt] = useState<number | null>(null);
  const asking = !!onTake && !!tale && !tale.current && askedAt === tale.encounters;
  const owes = owedSteps(a);
  const gid = useId();
  // Ending the walk while the Shadow leads has a price, said before it is paid (BRDC-BALANCE-001).
  const cost = tale && !walk ? endCost(tale, a) : null;
  const until = tale && !tale.current && !a.ended ? untilNext(tale, clockMs, walkedM, calm) : null;
  const where = walk ? `Demo · ${km(walk.distanceM)} / ${km(walk.totalM)} km${walk.done ? ' · walked' : ''}` : testing ? 'Test mode' : tale || !(kept || ended) ? 'Walking' : 'Walk ended';

  return (
    <div className="walk-bar" role="group" aria-label={walk ? 'Demo walk' : 'Walk'}>
      <svg className="walk-bar__aurora" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={gid} x1="0" x2="1">
            <stop offset="0" stopColor="var(--mystic-cyan)" />
            <stop offset="0.5" stopColor="var(--awareness-green)" />
            <stop offset="1" stopColor="var(--s4-spell)" />
          </linearGradient>
        </defs>
        {CURTAINS.map((d, i) => (
          <path key={i} d={d} className="walk-bar__curtain" stroke={`url(#${gid})`} style={{ animationDelay: `${i * -2.2}s` } as CSSProperties} />
        ))}
      </svg>

      {needs || light !== 'day' ? (
        <div className="walk-bar__now">
          {needs ? <p className="walk-bar__needs" aria-live="polite"><span>Needs you now</span>{needs}</p> : <span />}
          {light !== 'day' ? (
            <button type="button" className="walk-bar__light" aria-expanded={why} onClick={() => setWhy(!why)}>
              {light === 'night' ? 'Night' : 'Dusk'} · why?
            </button>
          ) : null}
        </div>
      ) : null}
      {why && light !== 'day' ? <p className="walk-bar__why" role="status">{LIGHT_WHY[light]}</p> : null}

      <div className="walk-bar__line">
        <p className="walk-bar__where" aria-live="polite">
          <span className="walk-bar__dot" aria-hidden="true" />
          {where}
        </p>
        {until ? (
          <p className="walk-bar__next">
            {pocket ? 'In pocket · cards stack up' : `Next card ${until.share >= 1 ? 'any moment' : `≈ ${clock(until.ms)} · ${Math.ceil(until.m)} m`}`}
          </p>
        ) : !tale && kept ? (
          <p className="walk-bar__next">Act {kept.actsDone + 1} waits at {kept.clues}/{taleActNeed(kept)} clues</p>
        ) : !tale && ended ? null : !tale && !a.ended ? (
          <p className="walk-bar__next">{chapter ? `Walk, and Chapter ${chapter} begins.` : 'Walk, and a tale begins.'}</p>
        ) : a.ended && tale ? (
          <p className="walk-bar__next">The story is told. End the walk.</p>
        ) : null}
      </div>
      {until ? (
        <div className="walk-bar__meter" style={{ '--share': `${Math.round(until.share * 100)}%` } as CSSProperties} role="progressbar" aria-label="Next card" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(until.share * 100)} />
      ) : null}

      {stacked && tale && !tale.current ? (
        <button type="button" className="walk-bar__stack" onClick={onTurnOver}>
          <span className="walk-bar__stack-cards" aria-hidden="true">{Array.from({ length: Math.min(stacked, 4) }, (_, i) => <i key={i} />)}</span>
          <span><strong>{stacked} card{stacked === 1 ? '' : 's'} wait</strong> · turn over the next</span>
        </button>
      ) : null}
      {cost && !tale?.current ? (
        <p className="walk-bar__cost">The Shadow leads {tale!.agendas}–{tale!.actsDone}. {cost === 'story' ? 'End now, and this story ends.' : 'End now, and it costs a Horror.'}</p>
      ) : null}
      {owes && !asking ? <p className="walk-bar__owed">You owe {owes.toLocaleString('en-GB')} steps · about {walkOf(owes)}</p> : null}
      {asking ? <TakePromise adventurer={a} onPromise={() => { setAskedAt(null); onTake(); }} onCancel={() => setAskedAt(null)} /> : <div className="walk-bar__do" data-take={onTake && tale && !a.ended && !stacked ? '' : undefined}>
        {/* With cards stacked, the stack is the one card button (play-test v0.25.0). */}
        {a.ended || (tale && !canSkip && !onTake) || (tale && stacked > 0 && !tale.current) ? null : walk?.done && !tale ? (
          <Liquid small onClick={onAgain}>Walk it again</Liquid>
        ) : tale && onTake ? (
          <Liquid small onClick={() => (owedAfter(a) ? setAskedAt(tale.encounters) : onTake())} disabled={!!tale.current}>Take a card · {TAKE_STEPS} steps</Liquid>
        ) : (
          <Liquid small onClick={onNext} disabled={!!tale?.current}>{tale ? 'Next card →' : kept ? `Go on with Act ${kept.actsDone + 1}` : chapter ? `Begin Chapter ${chapter}` : 'Begin now'}</Liquid>
        )}
        {walk && !walk.done ? (
          <>
            <Liquid small metal="steel" onClick={walk.togglePause} aria-pressed={walk.paused}>{walk.paused ? 'Walk' : 'Pause'}</Liquid>
            <Liquid small metal="steel" onClick={walk.faster} aria-label={`Speed ×${walk.speed}, tap for the next`}>×{walk.speed}</Liquid>
          </>
        ) : null}
        {walk ? (
          <Liquid small metal="steel" onClick={onExit}>Exit demo</Liquid>
        ) : tale ? (
          <Liquid small metal="steel" onClick={onEnd}>{testing ? 'End the day' : 'End the walk'}</Liquid>
        ) : null}
        {onPocket ? <Liquid small metal="steel" onClick={onPocket} aria-pressed={pocket}>{pocket ? 'In pocket' : 'Pocket'}</Liquid> : null}
      </div>}
      <nav className="walk-bar__tabs" aria-label="Your card">
        <button type="button" aria-label="Character" onClick={() => onPack('character')}><Icon name="character" />Character<small>Lv {a.levels}</small></button>
        <button type="button" aria-label="Pack" onClick={() => onPack('pack')}><Icon name="pack" />Pack<small>{handSize(a)}/{handLimit(a)}</small></button>
        <button type="button" aria-label={atPlace ? 'Places: you are at one' : 'Places'} onClick={() => onPack('places')}><Icon name="places" />Places{atPlace ? <small data-here="">here</small> : <small>{placeCount}</small>}</button>
        <button type="button" aria-label="Journal" onClick={() => onPack('journal')}><Icon name="journal" />Journal</button>
      </nav>
    </div>
  );
}
