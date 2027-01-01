/**
 * The Guide's pages for Season 4's card game (BRDC-ONBOARD-007, play-test 2026-12-05
 * finding 1: *"Guide on 4X-ohje … Mind, Shadow, Act, clue, Horror, Insanity, Mythos ja
 * Deeper ei selitetä missään"*).
 *
 * While the tale is on, the Guide's front page shows these and nothing of the paused realm.
 * The numbers are read from the rules, so a balance change never leaves a page lying.
 */
import {
  ATTRIBUTES, ATTRIBUTE_NAME, ACT_NEEDS, GENTLE_CHAPTERS, HORROR_FLIP, HORROR_PER_TALE, INSANITY_END, HAND_MAX, MIND_BASE, OVERNIGHT_MIND, PACE_M, PACE_M_CALM, SHADOW_TURNS,
  SHOP_PRICES, STREAK_WEEK, XP_ACT, XP_BOSS, XP_FIRST, XP_NIGHT, XP_STEP, XP_TEST, TAKE_STEPS, mythosCost,
} from '@es3/core';
import type { HelpEntry } from './help.js';

export type TaleTopic = 'tale-how' | 'tale-dice' | 'tale-race' | 'tale-mind' | 'tale-pack' | 'tale-fight' | 'tale-places' | 'tale-who' | 'tale-grow';
export const TALE_TOPICS: readonly TaleTopic[] = ['tale-how', 'tale-dice', 'tale-fight', 'tale-race', 'tale-mind', 'tale-pack', 'tale-grow', 'tale-places', 'tale-who'];

const acts = ACT_NEEDS.join(', then ');

export const TALE_HELP: Readonly<Record<TaleTopic, HelpEntry>> = {
  'tale-how': {
    title: 'How the Tale Plays',
    body: [
      `Walk. Every ${PACE_M} m or so a card comes (${PACE_M_CALM} m at the calm pace). Read it, pick one of its ways through, and roll the dice it shows.`,
      'A 5 or 6 on a die is a success. "4 dice · need 2" means you roll four dice and want two successes among them.',
      'Win, and you gather clues. Clues finish Acts — the story moving your way. Every card drawn and every test failed feeds the Shadow instead; when it fills, it turns against you.',
      'The map shows the ground you have walked and the ring around it. Its marks — trees, water, roofs, open grass — are the kind of ground, and the ground underfoot shapes which cards come.',
      'Stop whenever you like: End the walk. The last card weighs your Acts against the Shadow\'s turns and says who held tonight. Tomorrow a new tale begins with the same adventurer.',
    ],
    see: ['tale-dice', 'tale-race', 'tale-mind'],
  },
  'tale-dice': {
    title: 'Dice, and What Helps',
    body: [
      `You roll your attribute for that way plus one die — ${ATTRIBUTES.map((k) => ATTRIBUTE_NAME[k]).join(', ')} — and whatever you bring. Each way shows what it pays and its chance in a word; tap Details for its dice and the successes it needs.`,
      'The first way is the sure one. The second needs one more success and pays more, and a miss moves the Shadow at once. The third is a trade: it takes something first, a Mind or a quiet minute, and gives something that is not a clue. A way you cannot make yet is greyed out. In a snowstorm one way is shelter and needs one success; the bold way needs one more.',
      'Skills add one die and are spent. A spell adds two dice once a walk, and one time in three it costs a Mind. A Mythos card adds two dice and feeds the Shadow by one. Items add a die against their own kind of card.',
      'A monster is a fight, up to three rounds. Attack: every 5 or 6 is a hit, and its card says how many hits beat it. Hold your ground: its blow misses and your next attack has a die more. Flee: away with nothing, or it follows you. Whatever is still standing strikes back.',
      'Short by exactly one? Spend a clue to roll the first failed die again — or keep the clue and take the miss. Fail twice running and the next test gets a die back: a second wind.',
    ],
    see: ['tale-how', 'tale-pack'],
  },
  'tale-race': {
    title: 'The Shadow and the Acts',
    body: [
      `Two tracks race each other. The Act needs ${acts} clues. Finish one and you take a card for your pack, a Mind back and some experience.`,
      `The Shadow gains one with every card and every failed test — except a monster you fail, which follows you instead. At ${SHADOW_TURNS} it turns a page: you lose a Mind and something follows you. If it has turned more often than you have finished acts when the walk ends, the evening is the Shadow\'s, and it costs a Horror.`,
      'A Follower bites at the next card. Walk well ahead before then to outwalk it, or face it with a Courage test on any card that is not a monster.',
      'In chapters 1 to 6 the campaign\'s last monster only shows itself: a sound, a trace, a shadow, a hand, a face, a name. Hold out against a sign and you learn how it is fought. In chapter 7 it comes itself.',
      'Every scene, horror and window has a second beat. Win the first roll and you may press on: the steady way needs 1 success for +1 clue, the bold way 2 for +2 and maybe a find; a miss raises the Shadow, and you keep what you won. Lose it and the harm waits: put it right and it never lands (the bold way finds a clue too); miss again and it does.',
      'Each card ends with the rising dark: one line of what is coming for the town.',
    ],
    see: ['tale-how', 'tale-mind'],
  },
  'tale-mind': {
    title: 'Mind, Horror and Insanity',
    body: [
      `Mind is what you have left tonight; it starts between ${MIND_BASE} and ${MIND_BASE + 3}, by calling.`,
      `When Mind reaches zero it breaks: a Horror card goes face down and Mind comes back to a third. It breaks at most ${HORROR_PER_TALE} times in one walk, and only once in each of your first ${GENTLE_CHAPTERS} chapters.`,
      `An evening the Shadow wins leaves a Horror card too. At ${HORROR_FLIP} Horror the cards turn over and one stays as madness: Insanity rises by one and the madness gives you a goal to live with. A night\'s rest gives back ${OVERNIGHT_MIND} Mind. Horror heals only at a shrine, or a card washed away after a clean tale; Insanity never heals.`,
      `This is a hard story and many walkers do not see its end; the card warns you when one miss could be the last. At ${INSANITY_END} Insanity the story is told. The adventurer goes into the Chronicles, hands one thing on, and someone new walks from where they stood.`,
    ],
    see: ['tale-race', 'tale-pack'],
  },
  'tale-fight': {
    title: 'Monsters and the Last Three',
    body: [
      'A monster is a fight of up to three rounds. Attack: every 5 or 6 is a hit, and the card says how many hits beat it. Hold your ground: its blow misses and your next attack has a die more. Flee: away with nothing, or it follows you.',
      'Whatever is still standing strikes back for its might in Mind. Beat it and it pays clues by its toughness, sometimes a find.',
      'Some have a trick: the cultist calls for help, the ghoul eats something you carry, the fog is only fog, the librarian hands you a Mythos card if you lose, the guard wakes the Shadow.',
      'A last monster comes only in chapter 7: the Envoy of the Shadow King, the Master of the Dream-Weave, or the Lord of the Deep, who dies only by a Mythos card. Every two of its signs you held out against give a die against it. Beat it and the tale is yours.',
    ],
    see: ['tale-dice', 'tale-race'],
  },
  'tale-places': {
    title: 'Places on Your Map',
    body: [
      'Phone in the pocket? Tap Pocket on the walk bar (it also comes on by itself when the screen is off): cards that fall due stack up instead of opening, with a short buzz. Turn them over later, one by one, each as it would have been where it fell due.',
      'The Journal keeps every card you met, how it went and what you kept, by day. The map keeps a marker with the card’s picture where it came: tap it for its story.',
      'Some cards mark a place where you stand: a shop with a back shelf, a Mythos point, a place that remembers, a window that opens, something curious.',
      'Walk back to it another day and open Places: it gives its own card, once a day. The Places button says when you stand at one. By itself a place speaks up once a week, so your walks do not all begin the same way. The compass points to the nearest Mythos point, and the map of the windows finds portals.',
    ],
    see: ['tale-pack', 'tale-how'],
  },
  'tale-who': {
    title: 'Investigators and Callings',
    body: [
      'Four investigators: Dr. Elena Marsh mends herself every fourth card and sees a ring further; Captain Jack Rourke has a die more against monsters and can give up an item so a blow misses; Professor Ingrid Voss carries three spells and casts two a walk; Marcus Hale rerolls a Composure test and gets a clue from every Mythos card.',
      'Six callings of Härmälä: the Librarian, the Surveyor, the Dockworker, the Medium, the Night Watchman and the Smuggler. Each has a gift and a weakness; the welcome tells you yours.',
    ],
    see: ['tale-pack', 'tale-fight'],
  },
  'tale-pack': {
    title: 'Your Pack',
    body: [
      'The walk bar has three buttons: Character (attributes, Mind, level and talents), Pack (what you carry) and Places.',
      `Only what is with you works. How many cards fit depends on the calling and grows with levels, up to ${HAND_MAX}; the rest wait at home, and nothing is lost. Swap them in the Pack when no card is open.`,
      `The step counter in Places sells four things a day for steps, from ${SHOP_PRICES.skill.toLocaleString('en-GB')} (about a kilometre) to ${SHOP_PRICES.item.toLocaleString('en-GB')} (about three).`,
      `Tap Steps at the top to buy the next card at once, for ${TAKE_STEPS} steps. With too few you promise to walk them later: Steps goes below zero, and nothing else can be bought until it is walked.`,
      `Mythos cards are bought with steps — ${mythosCost(true).toLocaleString('en-GB')} for one — or come free on a road you walk often.`,
      'Some cards mark a place on your map: a shop with a back shelf, a Mythos point, a place that remembers, a window that opens, something curious. Walk back to it another day and it has its own card for you. Places lists them with the town’s own, nearest first.',
      'Sound, vibration and the calm pace switch on and off in the pack too.',
    ],
    see: ['tale-dice', 'tale-grow'],
  },
  'tale-grow': {
    title: 'Growing Day by Day',
    body: [
      'A reward is a choice: after an act, a beaten monster or a find you see three cards. The lit one is already in your pack; tap another to swap. The choice stays open until you walk on.',
      `Experience: a passed test ${XP_TEST}, an act ${XP_ACT}, the tale\'s last monster ${XP_BOSS}; every walk at least ${XP_NIGHT}, won or lost. The first level takes ${XP_FIRST}, each after it ${XP_STEP} more.`,
      'Levels are chosen, not given: in Character, or on the night\'s last card, raise an attribute, take a steadier mind, or learn your calling\'s next talent (levels 2, 4 and 6).',
      `The first card of a day’s first walk gets a die more. Walking days in a row make a streak — one day off is forgiven — and day ${STREAK_WEEK} brings a relic. Relics change a rule and take no pack slot; the tale\'s last monster gives one too.`,
      'Each round of the campaign has one last monster, the same all seven chapters. Its page (from Character or the Journal) shows what you know of it: a rumour, its name in chapter 2, its nature in chapter 4 or when you meet it, its numbers when met, its end when beaten.',
      'The season is a campaign in seven chapters, one for each day you walk. A second walk on the same day goes on with the same chapter; the next one opens tomorrow. How the last walk went colours how it begins.',
    ],
    see: ['tale-pack', 'tale-how'],
  },
};
