/**
 * Twenty more cards (BRDC-LORE-012, Infinite 2026-12-29: *"kirjoita 20 uutta korttia"*), chosen
 * by a count: within one story of seven days every fifth card had been met already, scenes, finds
 * and the evening's first monsters most of all. All of them belong to every zone, so that the
 * thinnest decks grow most. Second beats are in `beats-night.ts`. None claims a fact.
 */
import { card, type Opt } from './build.js';
import type { EncounterCard, Foe } from '../types.js';

type Three = readonly [Opt, Opt, Opt];

const scene = (id: string, diff: 1 | 2, title: string, text: string, ways: Three, pass: string, fail: string) =>
  card('scene', id, 'any', diff, title, text, ways, pass, fail);
/** A horror's sure way is Composure, a window's Attention (`encounters.ts`). */
const horror = (id: string, diff: 1 | 2, title: string, text: string, ways: Three, pass: string, fail: string) =>
  card('horror', id, 'any', diff, title, text, ways, pass, fail);
const gate = (id: string, title: string, text: string, ways: Three, pass: string, fail: string) =>
  card('gate', id, 'any', 2, title, text, ways, pass, fail);
/** A find that leaves its own thing, not one of three: a boon, or the very thing its text names. */
const find = (id: string, title: string, text: string, pass: string, prize: Pick<EncounterCard, 'boon' | 'gives'>) =>
  card('find', id, 'any', 1, title, text, [], pass, '', prize);
/** All three are small: they come before the first act is done, where the deck was thinnest. */
const small = (id: string, title: string, text: string, attack: string, pass: string, fail: string, foe: Omit<Foe, 'tier'>) =>
  card('monster', id, 'any', 1, title, text, [['courage', attack]], pass, fail, { foe: { ...foe, tier: 1 } });

export const NIGHT_SCENES: readonly EncounterCard[] = [
  scene('lost-minute', 1, 'The Lost Minute',
    'The lights at the crossing have been red for some time. In the gutter lies a minute, still warm, ticking faintly. Somebody dropped it, running for a bus.',
    [['attention', 'See whose minute it was'], ['courage', 'Spend it'], ['composure', 'Leave it on the wall for them']],
    'It is from last Thursday, and somebody cried in it. You learn the street, and why.', 'It goes off in your hand. You are a minute older, and nobody else is.'),
  scene('uncast-shadows', 2, 'A Street Without Its Shadows',
    'Every lamp is lit, and nothing here throws a shadow. Not the cars, not the trees, not you. They have been called in, says a notice, for counting.',
    [['attention', 'Read the rest of the notice'], ['courage', 'Go and fetch yours'], ['composure', 'Walk on as if you had one']],
    'TO BE RETURNED BY MORNING, it says, and gives the address of the yard.', 'Yours comes back early. It has been told something about you.'),
  scene('stiff-washing', 1, 'Washing, Frozen Stiff',
    'A line of washing has frozen hard in a back yard: shirts, sheets, one pair of long underwear. They have turned to face the gate. They were hung out facing the wall.',
    [['courage', 'Shake hands with a sleeve'], ['attention', 'Read the laundry marks'], ['composure', 'Admire how white they are', 'rest']],
    'The sleeve holds still for you. Inside the cuff is a number in red thread, and somebody has begun to unpick it.', 'The longest shirt takes out one of its own pegs, and puts it in its pocket.'),
  scene('unskied-track', 1, 'The Track Nobody Skied',
    'A ski track runs straight through the trees, fresh tonight. On the left there are pole marks. On the right, at the same spacing, there are small bare hands.',
    [['attention', 'Measure a hand against yours'], ['courage', 'Follow it in'], ['composure', 'Step across, not on it']],
    'You know those hands. They are yours, from the winter you were eight.', 'You look back. The track has a bend in it now, toward you.'),
  scene('last-calendar-door', 1, 'The Twenty-Fifth Door',
    'The house front is an advent calendar: every window has a number, and all of them stand open but one. It is the twenty-fifth. Somebody is knocking on it, from inside.',
    [['courage', 'Help them open it'], ['attention', 'See what the others held'], ['composure', 'Tell them it is not the day']],
    'A man climbs out with a chair under his arm, thanks you, and asks where the queue is now.', 'It was not stuck. They only wanted to know if anyone was out here.'),
  scene('ice-road-sign', 2, 'End of Speed Limit',
    'Far out on the ice stands a road sign, properly set, with a reflector. END OF SPEED LIMIT, it says. Something down below had been keeping to it until now.',
    [['attention', 'Read the back of it'], ['courage', 'Turn it the other way'], ['composure', 'Walk back at a legal pace']],
    'On the back is a timetable, and tonight has a ring round it.', 'Under your feet something changes gear.'),
  scene('street-forecast', 1, 'The Forecast, Street by Street',
    'A radio is on in a parked car with nobody in it. A calm woman is reading the shipping forecast. She has finished with the sea, and is doing the streets, one by one.',
    [['attention', 'Listen for yours'], ['courage', 'Knock on the window'], ['composure', 'Make a note of the calm ones']],
    'Light winds, she says, and one visitor. She has never been wrong about visitors.', 'She stops in the middle of a word. Then she says good evening to you, by name.'),
];

export const NIGHT_HORRORS: readonly EncounterCard[] = [
  horror('snow-on-one', 1, 'Snow, on One Person',
    'It is snowing on a man at the tram stop, and only on him. He is white to the shoulders, and does not move. As you stop, one flake lands on your sleeve.',
    [['composure', 'Step back, without hurrying'], ['courage', 'Brush him clean'], ['attention', 'See what is above him']],
    'The flake melts. It had not made up its mind.', 'And another. Then it has the two of you to do.'),
  horror('stair-light', 2, 'The Light on the Stairs',
    'The light in the stairwell is on a timer. It clicks off, and in the dark somebody comes up one flight. It clicks on: nobody. The house has no cellar for them to come from.',
    [['composure', 'Let the light go out'], ['courage', 'Go down and meet it'], ['attention', 'Count the flights']],
    'In the dark it passes you on the left, very politely. It was only going out.', 'It clicks on. You did not touch the button. Something is still holding it.'),
  horror('tonights-photograph', 1, 'A Photograph of Tonight',
    'The photographer’s has been shut since summer. In the window hangs a picture of this street, with you in it, looking in at the window. In the picture there is someone beside you.',
    [['composure', 'Look only at your own face'], ['courage', 'Turn and look beside you'], ['attention', 'Look for a date on it']],
    'You look tired, and quite alone. You had not known you could be so glad of it.', 'In the picture they have a hand on your shoulder. Your shoulder is cold.'),
];

export const NIGHT_GATES: readonly EncounterCard[] = [
  gate('bottle-machine', 'The Machine That Takes Bottles',
    'A bottle return machine hums against a wall. There is no shop behind the wall. A draught comes out of the round hole, and the screen says: THANK YOU. ANYTHING ELSE?',
    [['attention', 'Scroll back through the list'], ['courage', 'Put your arm in'], ['composure', 'Press FINISH, firmly']],
    'Ninety-one bottles, two hats and a postman. You press CANCEL on the last of them.', 'It takes your glove, prints a receipt for it, and waits.'),
  gate('square-revolving-door', 'A Door, Going Round',
    'A revolving door stands alone in the square, turning, with no building round it. People go in. You have been counting. Fewer come out, and they are not the same ones.',
    [['attention', 'Work out which ones stay'], ['courage', 'Go round once'], ['composure', 'Slow it with your hand']],
    'Every fourth. You put your boot in at the fourth, and it sticks.', 'It was your turn. You come out where you went in, and your coat buttons the other way.'),
];

export const NIGHT_FINDS: readonly EncounterCard[] = [
  find('warm-grating', 'Warm Air From Below',
    'Warm air comes up through a grating, smelling of somebody’s kitchen. The snow round it has melted into the shapes of all the people who have stood here.',
    'One of the shapes fits you. For a while nobody calls anybody’s number.', { boon: { mind: 2 } }),
  find('doing-well', 'A Note Under a Stone',
    'On the wall is a note with a stone on it. IF YOU ARE READING THIS, YOU ARE DOING WELL. It has been unfolded so many times that the paper has gone soft as cloth.',
    'You read it twice, and fold it, and put the stone back on it for the next one.', { boon: { horror: 1 } }),
  find('puddle-card', 'A Card in the Ice',
    'A playing card is frozen into a puddle, face up, in no suit you know. The figure on it has cupped both hands round its mouth, and is calling to somebody above.',
    'You breathe on the ice until it lets go. For a card, it is very warm.', { boon: { mythos: 1 } }),
  find('chalk-arrows', 'Arrows, in Chalk',
    'Somebody has gone along the walls with chalk, at the height of a child: small arrows, all one way, and at every corner a single word. NOT.',
    'Not here. Not here. You take the one street with no arrow, and there it is.', { boon: { clue: 2 } }),
  find('lantern-on-nail', 'A Lantern on a Nail',
    'By the yard gate a lantern hangs on a nail, alight, turned down low. Under it, in pencil: TAKE IT. I KNOW THE WAY BY NOW. — The Watchman.',
    'You turn it up. The yard has fewer corners than you had thought.', { gives: 'watchman-lantern' }),
];

export const NIGHT_FOES: readonly EncounterCard[] = [
  small('pocket-glove', 'The Glove That Picks Pockets',
    'One grey glove comes along the railing on its fingertips, whistling, somehow. It has been lost for a long time, and has had to learn a trade. It is looking at your pockets.',
    'Slap it off the railing', 'It lies on its back and waves its fingers, and then it is only a glove. A left one.',
    'It is gone over the wall, with something you had only just worked out.', { might: 1, toughness: 2, special: 'thief' }),
  small('after-you', 'The One Who Says After You',
    'It is at every door you come to, holding it open, a little too tall for the frame. After you, it says. It has all the time in the world, and beautiful manners.',
    'Insist that it goes first', 'It hesitates, bows, and goes through. You shut the door. It is a very good door.',
    'It lets you go first. It will be right behind you all evening, carrying things.', { might: 1, toughness: 3, special: 'polite' }),
  small('snow-lantern', 'The Snow Lantern Nobody Built',
    'A little pyramid of snowballs with a light inside, the kind children make. No child made this one. It has come three gardens nearer since you first saw it, and it is short of wick.',
    'Kick out a snowball', 'The light goes out with a small hiss, like someone who was just about to speak.',
    'It has a corner of your shadow to burn now. That will last it until morning.', { might: 1, toughness: 4, special: 'burns' }),
];

export const NIGHT_CARDS: readonly EncounterCard[] = [...NIGHT_SCENES, ...NIGHT_FOES, ...NIGHT_HORRORS, ...NIGHT_FINDS, ...NIGHT_GATES];
