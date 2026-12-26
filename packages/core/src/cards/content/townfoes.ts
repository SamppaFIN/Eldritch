/**
 * Ten more monsters (BRDC-MONSTER-002, Infinite 2026-12-26): the town's own — a tram, a goose
 * on the bridge, a library notice — and each changes one rule of the fight (`foefx.ts`). Four
 * small ones, three middling, three large; two of them turn what you carry against you.
 */
import { card, type Extra } from './build.js';
import type { EncounterCard, FoeSpecial } from '../types.js';

const foe = (id: string, zone: 'any' | 'northern', title: string, text: string, attack: string, pass: string, fail: string,
  [might, toughness, tier, special]: readonly [number, number, 1 | 2 | 3, FoeSpecial], extra: Extra = {}) =>
  card('monster', id, zone, tier === 1 ? 1 : 2, title, text, [[special === 'shy' ? 'attention' : 'courage', attack]], pass, fail, { foe: { might, toughness, tier, special }, ...extra });

export const TOWN_FOES: readonly EncounterCard[] = [
  // Small
  foe('overdue-notice', 'any', 'An Overdue Notice, Unfolding',
    'It was a small slip of paper when you saw it. It says you owe four pence. It has been unfolding ever since, and the figure at the bottom is getting longer.',
    'Tear it along the fold', 'It tears neatly. The two halves blame each other, and blow away in different directions.',
    'It folds itself around your ankle. The figure at the bottom now has a comma in it.', [1, 2, 1, 'grows'],
    { footnote: 'The fee for reading the footnote has been added.' }),
  foe('icicle-chorister', 'any', 'The Icicle Chorister',
    'It hangs from a gutter by its feet and sings one very high note. It is a small choir of one, made of ice, and it would like to land on somebody.',
    'Hit it before the high note', 'It shatters on a perfect C. Someone in a window applauds.',
    'It lets go of the gutter. It has excellent aim, for a singer.', [1, 2, 1, 'brittle']),
  foe('reading-room-thing', 'any', 'The Shy Thing From the Reading Room',
    'Something long and thin followed you out of the library. It stands behind lamp posts. It is wider than the lamp posts, and dreadfully embarrassed about it.',
    'Look straight at it', 'You look at it kindly, for a long time. It blushes all the way out of the world.',
    'You looked away. It is behind you now, breathing very quietly, so as not to disturb.', [1, 2, 1, 'shy']),
  foe('toll-goose', 'northern', 'The Toll Goose of the Bridge',
    'A goose stands in the middle of the bridge with a cash box round its neck. It did not fly south. It was told there was money in tolls.',
    'Walk at it with purpose', 'It steps aside with great dignity, and gives you a receipt.',
    'It hisses, honks, and writes down your description.', [1, 2, 1, 'toll'],
    { footnote: 'The bridge has been free since it was built. Nobody has dared to tell the goose.' }),
  // Middling
  foe('mill-magnet', 'any', 'The Magnet That Left the Mill',
    'A horseshoe magnet as tall as a door comes round the corner, humming. Spoons, bicycle bells and one surprised drainpipe are following it. Your pockets begin to lean.',
    'Push it over with bare hands', 'It falls on its back, and every spoon in the street sighs and lies down.',
    'It hums past, wearing your zip.', [1, 3, 2, 'magnet']),
  foe('deaf-conductor', 'any', 'The Conductor Who Hears Nothing',
    'He clips tickets on a tram line that was torn up. He is stone deaf, on purpose. People tell him such clever things, he says, or his moustache does.',
    'Take his ticket clipper', 'Without the clipper he is only a man in a cap, and the cap is glad to go home.',
    'He clips your sleeve. It is valid for one journey, and he will not say where.', [1, 3, 2, 'deaf'],
    { footnote: 'He clipped a spell once. It had a small round hole in it ever after, and never worked.' }),
  foe('slush-heap', 'any', 'The Slush That Pulls Itself Together',
    'The pile by the kerb has been ploughed nine times this winter, and it has had enough. It stands up. Somewhere in the middle of it there is a boot.',
    'Kick it apart', 'You kick it past mending. It becomes a puddle, and then a reflection, and then nobody’s problem.',
    'It gathers itself, adds a traffic cone, and follows at the speed of a thaw.', [1, 3, 2, 'mends']),
  // Large
  foe('last-tram', 'any', 'The Last Tram, Which Does Not Stop',
    'It comes without wires, lit from inside, every seat taken and every face turned your way. It is on time. It has been on time since before there were rails.',
    'Swing at it as it passes', 'It stops. The doors open, and nobody gets off, very slowly, for a long time.',
    'It is already gone. The wind of it takes your hat, and something under the hat.', [2, 3, 3, 'passes']),
  foe('ice-double', 'any', 'The One Who Skates Below You',
    'Under the ice someone is walking upside down, foot to foot with you. When you stop, it stops. When you raise your hand, it has already raised its own.',
    'Strike the ice', 'You break it with one clean blow, and for a moment you both look relieved.',
    'It hits the ice from below, exactly as hard as you did.', [1, 4, 3, 'mirrors']),
  foe('queue-itself', 'any', 'The Queue Itself',
    'It comes round the corner with no one at the front and no one at the end. It has not come for you. It is only passing through, and you are standing in it.',
    'Walk against it', 'You reach the end. There was an end. It looks at you with something like respect, and disperses.',
    'You have moved up one place. Everybody is very happy for you.', [0, 4, 3, 'patient'],
    { footnote: 'It never strikes. It has never needed to.' }),
];
