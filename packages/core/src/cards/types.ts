/**
 * Season 4's card game, the types (BRDC-HAND-001, `files/SEASON4-RULES.md`).
 *
 * One walk is one tale. Cards are data, never functions — the same rule `MythosEffect`
 * follows — so the content in `content/` can be read, tested and later shared as JSON.
 */

export type Attribute = 'courage' | 'attention' | 'composure';
export const ATTRIBUTES: readonly Attribute[] = ['courage', 'attention', 'composure'];
export const ATTRIBUTE_NAME: Readonly<Record<Attribute, string>> = {
  courage: 'Courage',
  attention: 'Attention',
  composure: 'Composure',
};

/** Where on Earth the walk is (BRDC-ROUTESEED-001): it weights the deck, never replaces it. */
export type ToneZone = 'arctic' | 'northern' | 'temperate' | 'tropical' | 'southern';
export type Zone = ToneZone | 'any';

export type TaleEncounterKind = 'scene' | 'monster' | 'horror' | 'find' | 'gate' | 'interlude';

/** What a card's third way takes and gives (`deals.ts`). */
export type TradeId = 'dig' | 'dare' | 'rest' | 'hush';

export interface TaleOption {
  attr: Attribute;
  label: string;
  /** This way is a trade, whatever its place on the card. */
  trade?: TradeId;
}

export interface EncounterCard {
  id: string;
  kind: TaleEncounterKind;
  zone: Zone;
  title: string;
  text: string;
  /** The sure way, the bold way, the trade (`deals.ts`). A find has none. */
  options: readonly TaleOption[];
  /** Successes the first option needs before the season's ramp. */
  diff: 1 | 2;
  pass: string;
  fail: string;
  footnote?: string;
  /** A real, sourced fact, shown on the result side (`docs/backlog/cards-lore.md`). */
  truth?: string;
  /** A find that mends instead of rewarding: Mind back, or one horror card returned (BRDC-ANCHOR-001). */
  boon?: { mind?: number; horror?: number; mythos?: number; clue?: number };
  /** The kept card a find gives — what its text promises (play-test 2026-12-09, finding 3). */
  gives?: string;
  /** A monster's fighting numbers (`ways.ts`); a monster without them uses `DEFAULT_FOE`. */
  foe?: Foe;
}

/** What a monster does besides hitting (Infinite 2026-12-05, "PIENEMMÄT HIRVIÖT"). */
export type FoeSpecial =
  | 'calls-help' | 'eats-item' | 'mist' | 'reads-on' | 'wakes' | 'shifts' | 'deep' | 'dream'
  | 'grows' | 'brittle' | 'shy' | 'toll' | 'magnet' | 'deaf' | 'mends' | 'passes' | 'mirrors' | 'patient'
  | 'thief' | 'polite' | 'burns'; // foefx.ts

export interface Foe {
  /** Mind a blow of it costs. */
  might: number;
  /** Hits to beat it. */
  toughness: number;
  /** Small ones come first; bigger ones once acts are done. */
  tier: 1 | 2 | 3;
  special?: FoeSpecial;
}

/** Something small an interlude gives or takes (BRDC-EVENT-003). */
export interface Small { mind?: number; clue?: number; steps?: number; shadow?: number; mythos?: number; /** The Follower goes. */ shake?: true }
export interface Interlude {
  id: string;
  title: string;
  text: string;
  answers: readonly [InterludeAnswer, InterludeAnswer];
}
export interface InterludeAnswer {
  label: string;
  said: string;
  gives: Small;
  /** What it brings on a later walk. */
  later?: { text: string; gives: Small };
}

export interface PreludeCard {
  id: string;
  zone: ToneZone;
  title: string;
  text: string;
  footnote?: string;
  truth?: string;
}

/** Cards the adventurer keeps between walks. */
export type KeepKind = 'item' | 'skill' | 'spell';
export interface KeepCard {
  id: string;
  kind: KeepKind;
  title: string;
  text: string;
  /** Items: the attribute their die goes to… */
  attr?: Attribute;
  /** …or the kind of card it helps against, whatever the attribute (a spell: one die more there). */
  vs?: TaleEncounterKind;
  truth?: string;
}

export interface MadnessCard {
  id: string;
  title: string;
  text: string;
  goal: string;
}

export interface EpilogueCard {
  id: string;
  /** Shown when at least one act was completed. */
  won: boolean;
  title: string;
  text: string;
}

import type { ClassId } from './classes.js';

export interface Adventurer {
  name: string;
  cls: ClassId;
  attrs: Record<Attribute, number>;
  mind: number;
  /** Face-down horror cards; three turn over together. */
  horror: number;
  insanity: number;
  madness: string[];
  /** Permanent extra dice, from items. */
  items: string[];
  /** One-shot +1 die each. */
  skills: string[];
  /** +2 dice, once per walk, the price revealed when cast. */
  spells: string[];
  /** Cards of any kind left at home: held, but not working (`hand.ts`, BRDC-HAND-002). */
  home?: string[];
  xp: number;
  levels: number;
  /** Steps banked for mythos cards (BRDC-STEPCOIN-001). */
  steps: number;
  /** The local calendar day the night's rest was last taken, `YYYY-MM-DD`. */
  restDay: string;
  tales: number;
  /** Chapter 7 walks that ended before the last monster came: told again (play-test v0.25.0). */
  retold?: number;
  /** The walking day a chapter was last opened on, and how many were told before it: one chapter a day (BRDC-LORE-010). */
  chapterOn?: { day: string; told: number };
  /** What the last night's rest gave back, for the prelude (BRDC-LORE-010). */
  rested?: { day: string; mind: number };
  /** Insanity reached its end: the story goes to the Chronicles. */
  ended: boolean;
  /** Anchor site → the local day its card was last drawn: once a day each (BRDC-ANCHOR-001). */
  anchors: Record<string, string>;
  /** Mythos cards held for free: a route walked on earlier days remembers you (BRDC-FAST-001). */
  mythos?: number;
  /** The local day the story began, for the Chronicles. */
  born?: string;
  /** Acts finished across every tale, for the Chronicles. */
  acts?: number;
  /** The item passed down from the last adventurer (SEASON4-RULES §4). */
  heirloom?: string;
  /** The rules this adventurer was made under (`TALE_GEN`); an older one must be chosen again. */
  gen?: number;
  /** Levels spent on a steadier mind (`growth.ts`): +1 max Mind each. */
  mindUp?: number;
  /** The step shop today: what was bought, and whether a found shop's back shelf is open (`shop.ts`). */
  shop?: { day: string; bought: readonly string[]; back?: boolean };
  /** Relics held (`relics.ts`): they change a rule and take no pack slot. */
  relics?: string[];
  /** Talents learned at levels 2, 4, 6 (`talents.ts`). */
  talents?: string[];
  /** Walking days in a row, one day off forgiven (`rhythm.ts`). */
  streak?: { count: number; last: string };
  /** The last monsters met and beaten (`nemesis.ts`). */
  bestiary?: Record<string, { met: number; beaten: number }>;
  /** Cards dealt from the deck in this story, the newest last (`memory.ts`). */
  met?: string[];
  /** Interludes met since they last all came round, and answers that may still come back (`interludes.ts`). */
  laughs?: string[];
  owed?: { id: string; way: number; on: number }[];
  /** Signs of this round's last monster, by chapter: seen, and won (`signs.ts`). */
  signs?: { cycle: number; seen: readonly number[]; held: readonly number[] };
  /** The last night's card, for the next prelude (BRDC-ONBOARD-008). */
  lastNight?: { day: string; xp: number; acts: number; kept: string[]; won: boolean; /** The epilogue's own verdict, said again word for word (BRDC-LORE-010). */ line?: string };
}

/** An adventurer whose story is over: one line in the Chronicles (SEASON4-RULES §4). */
export interface Chronicle {
  name: string;
  cls: ClassId;
  born: string;
  ended: string;
  tales: number;
  acts: number;
  levels: number;
  madness: string[];
  /** Last monsters beaten (BRDC-HALL-004); absent on lines written before it was kept. */
  beaten?: number;
  /** The item handed to the next adventurer, once chosen. */
  passed?: string;
}

export type PendingPhase = 'choose' | 'rolled' | 'then' | 'result';

/** The first roll of a two-stage card (BRDC-STORY-004), kept for its second beat and its outcome. */
export interface FirstBeat {
  pass: boolean;
  faces: number[];
  need: number;
  successes: number;
  optionIndex: number;
  message: string;
  /** Which of its kind's four beats follows, for a card without its own (`twostage.ts`). */
  beat?: number;
}

export interface PendingEncounter {
  cardId: string;
  phase: PendingPhase;
  /** Difficulty of the card's own option this time (the ramp may raise it). */
  diff: number;
  /** Drawn in a snowstorm: one way is shelter, the bold one needs one more (BRDC-WINTER-002). */
  storm?: boolean;
  optionIndex?: number;
  faces?: number[];
  need?: number;
  successes?: number;
  pass?: boolean;
  /** Whether this result came from pressing on (*Deeper?*). */
  pressed?: boolean;
  message?: string;
  /** What arrived with the result: a kept card id, or the follower's news. */
  gained?: string;
  /** The Librarian may cross-reference this failed roll. */
  canAbility?: boolean;
  events: string[];
  /** How many of `events` came with the card's arrival: the result shows only what came after. */
  arrived?: number;
  /** A two-stage card's first roll (`twostage.ts`): set from the second beat on. */
  first?: FirstBeat;
  /** An old answer that came back with this card, in its own words (`interludes.ts`). */
  back?: string;
  /** The earlier card of this story that this one answers (`thread.ts`). */
  thread?: string;
  /** The way taken in the second beat. */
  thenIndex?: number;
  /** A card played again from the Journal (`retry.ts`): the entry it settles. */
  replayOf?: string;
  /** A fight in progress (`combat.ts`): hits dealt, the round, a held guard. */
  fight?: { wounds: number; toughness: number; round: number; braced?: boolean; called?: boolean };
}

/** A reward is one of three (BRDC-GROW-001): the dealt card and two others to swap for. */
export interface TaleOffer {
  gained: string;
  others: string[];
  /** A spell that came with the dealt card (the old book). */
  extra?: string;
  /** The dealt card, or the spell with it, went home: no room with you (BRDC-HAND-002). */
  home?: boolean;
  extraHome?: boolean;
  /** Mind the dealt "+1 Mind" really gave back. */
  healed?: number;
}

export interface TaleState {
  id: string;
  cls: ClassId;
  /** The class's once-a-walk ability has been used. */
  abilityUsed: boolean;
  /** The Night Watchman's first blow has been turned. */
  wardUsed: boolean;
  /** Spells cast this walk; most can cast one, Professor Voss two. */
  spellsCast?: number;
  /** Kept cards whose once-a-walk effect is used (`itemfx.ts`). */
  spent?: string[];
  seed: string;
  zone: ToneZone;
  fast: boolean;
  startedAt: number;
  startDistanceM: number;
  prelude: string;
  shadow: number;
  agendas: number;
  clues: number;
  actsDone: number;
  encounters: number;
  streak: number;
  follower: boolean;
  /** The tale's last monster is beaten (`bosses.ts`): the tale is won outright. */
  bossBeaten?: string;
  wounds: Partial<Record<Attribute, number>>;
  spellUsed: boolean;
  horrorThisTale: number;
  /** What the day's earlier walks in this tale already paid for (`resume.ts`): its night, the act reward, the Shadow's Horror, a clean tale. */
  settled?: { acts: number; lost?: boolean; clean?: boolean };
  lastAt: number;
  lastDistanceM: number;
  seen: string[];
  /** This walk has had its interlude (`interludes.ts`). */
  light?: boolean;
  /** Shared second beats already shown on this walk (BRDC-LORE-011). */
  beats?: string[];
  current: PendingEncounter | null;
  /** The last reward's choice, open until the next card (`offer.ts`). */
  offer?: TaleOffer;
  /** Experience paid this tale, for the night's card (`growth.ts`). */
  xpEarned?: number;
  /** Cards kept this tale, as last chosen (`offer.ts`). */
  kept?: string[];
  /** Relics carried into this tale (`relics.ts`). */
  relics?: string[];
  /** The first walk of the day: it began with a clue (`rhythm.ts`). */
  firstToday?: boolean;
  /** A second walk on the same day: it goes on with the day's chapter (`story.ts` openChapter). */
  again?: boolean;
  /** The campaign's chapter, 1–7, and its round: the seventh wakes the last monster after one act, a later round turns the Shadow sooner. */
  chapter?: number;
  cycle?: number;
  /** This round's last monster (`nemesis.ts`): the one that comes, wherever it comes. */
  nemesis?: string;
  /** Talents' bent rules already used this walk (`talents.ts`, once a walk each). */
  talentsUsed?: string[];
  /** News for the prelude (a relic from the streak). */
  news?: string[];
  /** Dice the aurora gives (or takes from) a spell today (BRDC-WINTER-001). */
  aurora?: number;
  /** The Ancient One is awake: won monsters and finished acts hurt it (BRDC-DOOM-004). */
  reckoning?: boolean;
  /** Clues found this tale, for the town's mysteries (BRDC-MYSTERY-001). */
  gathered?: number;
  /** Damage this tale dealt the Ancient One. */
  dealt?: number;
}
