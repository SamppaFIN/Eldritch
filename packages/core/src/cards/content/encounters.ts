/**
 * Monsters, horrors, finds and frozen windows — *The Call of the Aurora*
 * (`docs/backlog/cards-lore.md`). Own mythology only (`BRDC-S4-000` §6).
 */
import { card, type Opt } from './build.js';
import { SCENES } from './scenes.js';
import { TOWN_SCENES } from './townscenes.js';
import { FOES } from './foes.js';
import { TOWN_FOES } from './townfoes.js';
import { NIGHT_CARDS } from './nightcards.js';
import type { EncounterCard } from '../types.js';

const monster = (id: string, zone: 'any' | 'northern', title: string, text: string, label: string, pass: string, fail: string, footnote?: string) =>
  card('monster', id, zone, 2, title, text, [['courage', label]], pass, fail, footnote ? { footnote } : {});
/** A horror's sure way is always Composure; the bold way and the trade are its own (BRDC-STORY-011). */
type Ways = readonly [string, Opt, Opt];
const horror = (id: string, zone: 'any' | 'northern', diff: 1 | 2, title: string, text: string, [label, bold, trade]: Ways, pass: string, fail: string, footnote?: string) =>
  card('horror', id, zone, diff, title, text, [['composure', label], bold, trade], pass, fail, footnote ? { footnote } : {});
const find = (id: string, zone: 'any' | 'northern', title: string, text: string, pass: string) => card('find', id, zone, 1, title, text, [], pass, '');
const gate = (id: string, zone: 'any' | 'northern', title: string, text: string, [label, bold, trade]: Ways, pass: string, fail: string) =>
  card('gate', id, zone, 2, title, text, [['attention', label], bold, trade], pass, fail);

export const MONSTERS: readonly EncounterCard[] = [
  monster('grug-ice', 'northern', 'Grug on the Ice',
    'The troll’s bridge has frozen and his philosophy has become slippery. If a number is never called, he asks, was it ever a queue?',
    'Answer him', 'Grug finds your answer slippery, approves, and lets you pass.', 'He follows you, asking follow-up questions.',
    'Grug has read everything. He just does not agree with any of it.'),
  monster('stamp', 'any', 'The Stamp That Breathes', 'A rubber stamp the size of a dog, inked in a colour with no wavelength. It stamps whatever is in front of it.',
    'Stand your ground', 'It stamps the snow APPROVED and loses interest.', 'It is right behind you.'),
  monster('patient-one', 'any', 'The Patient One', 'It does not chase. It waits exactly one queue-length behind you, wherever you go, and it is very good at waiting.',
    'Turn and face it', 'It was never good at being looked at.', 'It waits, one queue-length behind you.'),
  monster('ticket-machine', 'any', 'The Ticket Machine', 'It has learned to walk. It prints a number with every step, and every number is yours.',
    'Pull its plug', 'It prints one last ticket: OUT OF ORDER.', 'Every step it takes prints your number.'),
  monster('queue-wraith', 'any', 'The Queue Wraith', 'A tall shape made of everyone who ever gave up waiting. It does not want you. It wants your place in line.',
    'Hold your place', 'It drifts off to find a shorter queue.', 'It stands behind you, breathing numbers.'),
  monster('frost-clerk', 'northern', 'The Frost Clerk', 'A clerk of ice behind a desk of ice, stamping forms with a breath that freezes ink in mid-air. You are next.',
    'Refuse the form', 'Its stamp cracks. It files a complaint against the weather.', 'APPROVED. You feel colder, officially.'),
  monster('airfield-gull', 'northern', 'The Gull That Knows', 'A gull on the old runway, far too large, wearing a pilot’s cap. It has waited for clearance since 1979 and is losing patience.',
    'Wave it off', 'It takes off at last. It does not come down.', 'It follows you, screaming departure times.'),
  monster('choir-hand', 'northern', 'A Hand From the Lake', 'Something reaches up through the ice of Pyhäjärvi, keeping time like a conductor. It would like you to join the choir.',
    'Pull free', 'The hand lets go and waves, a little sadly.', 'It keeps a little of your warmth.'),
  monster('number-twin', 'any', 'Your Number’s Other Holder', 'Someone in the street holds a ticket with your number. They look exactly as tired as you.',
    'Claim your number', 'They hand it over. There was only ever room for one of you.', 'They smile, and walk your way home.'),
  monster('inkhound', 'any', 'The Inkhound', 'A dog-shaped thing of spilt ink, sniffing out anyone with unprocessed paperwork. It has found you.',
    'Show your papers', 'It sniffs, sneezes ink, and pads off.', 'It follows your footprints, filling them in.'),
];

export const HORRORS: readonly EncounterCard[] = [
  horror('number-called', 'any', 2, 'The Number That Was Called',
    'A man in a long coat stands under a streetlight, holding a ticket. He has just been called. He looks up, smiles like someone hearing their own name, and is gone.',
    ['Do not look up', ['courage', 'Pick up his ticket'], ['attention', 'Follow his eyes, once']],
    'You saw his number. Yours is higher.', 'You looked up. Just for a moment. Just long enough.'),
  horror('wrong-colour', 'any', 2, 'Wrong Colour',
    'The aurora has a colour in it that is not green, not red, not anything you have a word for. It never got a wavelength, and it would like yours.',
    ['Name it, quietly', ['attention', 'Look until it has edges'], ['courage', 'Give it yours']],
    'The colour accepts a provisional name.', 'There is no word for it, and now you know that.',
    'Lovecraft wrote of a colour out of space in 1927. It is still looking for a form to fill in.'),
  horror('choir-counts', 'northern', 1, 'The Choir Counts', 'Under the ice of Pyhäjärvi the Drowned Choir is counting. It has reached a number you recognise.',
    ['Hum something else', ['courage', 'Shout the wrong number'], ['attention', 'Lie down and listen']],
    'You hum louder. The choir loses its place.', 'You hear your number. They sing it beautifully.'),
  horror('second-statue', 'northern', 2, 'The Second Statue',
    'Under the ice of the Fuming Lake the second statue faces the first. Its propeller is turning. You can hear it through your boots.',
    ['Walk on, steadily', ['attention', 'Count the blades'], ['courage', 'Stamp on the ice']],
    'You walk on before it finishes the turn.', 'It finishes the turn.'),
  horror('ledger-entry', 'northern', 1, 'The Ferryman’s Ledger',
    'A page of the ferryman’s ledger blows against your leg. One passenger has crossed every night since 1923. Tonight’s line is blank, waiting.',
    ['Let the page go', ['attention', 'Read the last name'], ['courage', 'Write a false one']],
    'The wind takes the page back where it belongs.', 'Your hand twitches toward a pen.'),
  horror('your-handwriting', 'any', 1, 'Your Own Handwriting',
    'A note on your door, in your own handwriting: Do not go out tonight. You do not remember writing it. You are already out.',
    ['Decide it was a joke', ['courage', 'Answer it in ink'], ['attention', 'Compare the handwriting']],
    'You decide you wrote it as a joke. You almost believe it.', 'There is a second note in your pocket.'),
  horror('sky-blinks', 'any', 2, 'The Sky Blinks',
    'For one moment the whole aurora closes, like an eye, and opens again. Everyone on the street saw it. Nobody says anything.',
    ['Say nothing', ['courage', 'Ask the crowd aloud'], ['attention', 'Wait for the second blink']],
    'You say nothing too. It seems safest.', 'You said something. The sky heard.'),
  horror('empty-coat', 'any', 1, 'The Empty Coat', 'A coat stands under a streetlight, buttoned up, one empty sleeve raised as if hailing a tram that stopped running in 1976.',
    ['Walk past, eyes level', ['courage', 'Shake its hand'], ['courage', 'Go through the pockets']],
    'You walk past. The coat does not turn.', 'The coat turns.'),
  horror('lake-breathes', 'northern', 2, 'The Lake Breathes', 'The ice of Pyhäjärvi rises and falls, slowly, like a chest. The lake is not a lake. It is a lid.',
    ['Count your own breaths', ['attention', 'Put your ear to the ice'], ['courage', 'Breathe the other way']],
    'You count until your breathing stops matching it.', 'Your breathing matches it.'),
  horror('late-reflection', 'any', 1, 'The Late Reflection', 'In a dark shop window your reflection is half a second late, and it is looking up.',
    ['Stare it down', ['attention', 'See what it sees'], ['courage', 'Knock on the glass']],
    'You stare until it catches up.', 'It is now a whole second late.'),
];

export const FINDS: readonly EncounterCard[] = [
  find('snow-something', 'any', 'Something in the Snow', 'Half-buried by the path: something dropped by someone who is not coming back for it.', 'You keep it.'),
  find('lost-property', 'any', 'Lost Property', 'A box marked LOST PROPERTY — DEPT. OF NORTHERN LIGHTS. It is not locked, which feels like a test.', 'You take one thing. The box seems relieved.'),
  find('tuulikki-drawer', 'northern', 'Tuulikki’s Drawer', 'A note in neat handwriting, left where you would find it: For whoever reads the forms. — T.V.', 'Under the note, something useful.'),
  find('pawn-window', 'northern', 'The Winter Pawnshop', 'A pawnshop that opens only in winter. In the window, things people left in the queue, every one priced in steps.', 'You haggle it down to something reasonable.'),
  find('mill-locker', 'northern', 'An Old Locker', 'A locker from the mill, still locked, a key taped to the door and a note: for whoever is still walking.', 'Inside, something kept dry for thirty years.'),
  find('bench-parcel', 'any', 'A Parcel on the Bench', 'Brown paper, string, addressed to: The Person Reading This.', 'It is for you. Of course it is.'),
  find('cornelius-gift', 'northern', 'Cornelius Left Something', 'A neat pile of snow with a stick in it, and a note in a very old hand: Do not thank me. I mean it. — C.', 'You do not thank him. Out loud.'),
  find('queue-dropped', 'any', 'Dropped in the Queue', 'Someone left the queue in a hurry and dropped everything. Some of it is still useful.', 'You pick up what you can carry.'),
];

export const GATES: readonly EncounterCard[] = [
  gate('frozen-window', 'any', 'A Frozen Window', 'A service window hangs in the air above the path, frosted shut. Behind the ice: a counter, and a bell nobody has rung since 1936.',
    ['Read the sign behind the glass', ['courage', 'Ring the bell'], ['composure', 'Frost it over again']],
    'CLOSED FOR LUNCH, says the sign. Lunch has lasted ninety years. You slip a note under the glass.', 'The window opens. Something says: Next.'),
  gate('window-thaws', 'northern', 'The Window Thaws', 'Drip by drip, a window in the air is thawing. When it is open, it will be open for business.',
    ['Find the latch', ['courage', 'Reach through'], ['composure', 'Hold it shut till it freezes']],
    'You find the latch first, and lock it from this side.', 'It opens a crack. Enough for a voice. Enough for your number.'),
  gate('window-seven', 'northern', 'Window Number 7', 'A ticket window in a snowbank, lit from within. NOW SERVING 1882. The clerk behind it has no face, only a stamp.',
    ['Read the counter', ['courage', 'Take the stamp'], ['composure', 'Turn the sign to CLOSED']],
    'You read the counter backwards and it closes, confused.', 'Window 7 calls your name.'),
  gate('kiosk-otherside', 'any', 'The Kiosk on the Other Side', 'A kiosk with its shutter up on the wrong side. Through it the street is the same, but the aurora lies on the ground and the snow is in the sky.',
    ['Find the shutter’s catch', ['courage', 'Step up to the counter'], ['composure', 'Pull the shutter down slowly']],
    'You bring the shutter down. The snow falls the right way again.', 'You looked too long. Your feet feel light.'),
  gate('ice-door', 'northern', 'A Door in the Ice', 'On Pyhäjärvi a door frame stands in the ice. Through it the lake is summer, and the choir waits on the shore.',
    ['Find the hinge', ['courage', 'Put one foot in summer'], ['composure', 'Close the door politely']],
    'You lift the door off its hinges. The summer goes out like a light.', 'Through the door, the choir turns to you.'),
  gate('lift-up', 'any', 'A Lift Going Up', 'A lift stands alone in a car park, doors open, one button: UP. The display shows a number climbing toward yours.',
    ['Read the display', ['courage', 'Hold the doors open'], ['composure', 'Send it down empty']],
    'You read the wiring, not the display, and the lift goes down for good.', 'The doors close. On you, briefly.'),
];

export const ENCOUNTERS: readonly EncounterCard[] = [...SCENES, ...TOWN_SCENES, ...MONSTERS, ...FOES, ...TOWN_FOES, ...HORRORS, ...FINDS, ...GATES, ...NIGHT_CARDS];
