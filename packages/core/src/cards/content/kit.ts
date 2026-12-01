/**
 * What an adventurer carries — items, skills, spells — *The Call of the Aurora*
 * (`docs/backlog/cards-lore.md`). An item gives a die to one attribute, or against one kind
 * of card; a spell gives two dice once a walk, three against its own kind of card.
 */
import type { KeepCard } from '../types.js';

export const ITEMS: readonly KeepCard[] = [
  { id: 'number-1882', kind: 'item', attr: 'attention', title: 'Number 1882',
    text: 'A warm ticket stub that wants, more than anything, to be called. It hums near something important.',
    truth: '1882 is the year Finlayson’s Plevna hall lit Edison’s bulbs in Tampere.' },
  { id: 'tuulikki-stamp', kind: 'item', attr: 'composure', title: 'Tuulikki’s Stamp',
    text: 'APPROVED (PROVISIONALLY), on the back of your hand. Most things in the building now take you seriously.' },
  { id: 'thermos', kind: 'item', attr: 'courage', title: 'A Thermos of Something Hot',
    text: 'Found in the arctic queue, still full. Nobody asks whose it is, because asking would mean admitting it could run out.' },
  { id: 'theodolite', kind: 'item', attr: 'attention', title: 'The Surveyor’s Theodolite',
    text: 'Tobias Wren’s, left at the shoreline. It points at things that are not there yet, which is more useful than it sounds.' },
  { id: 'returned-book', kind: 'item', attr: 'attention', title: 'The Returned Book',
    text: 'It came back to the Härmälä library with more pages than it left with. You have been reading the extra ones.' },
  { id: 'crowbar', kind: 'item', attr: 'courage', title: 'Mara’s Crowbar',
    text: 'It opened timber crates on Pyhäjärvi for twenty years, and once opened one that answered back. It has opinions about lids.' },
  { id: 'watchman-lantern', kind: 'item', attr: 'composure', title: 'The Watchman’s Lantern',
    text: 'Paraffin, brass, a cracked green glass. In its light the queue looks shorter, and the shadows remember their manners.' },
  { id: 'forged-ticket', kind: 'item', attr: 'composure', title: 'A Forged Ticket',
    text: 'Number 0. It does not exist, so it can never be called. Management has noticed. Management is drafting a memo.' },
  { id: 'ice-pick', kind: 'item', vs: 'monster', title: 'Ice Pick',
    text: 'Left in the frozen bridge by someone who lost an argument with Grug, but not the pick.' },
  { id: 'earplugs', kind: 'item', vs: 'horror', title: 'Wax Earplugs',
    text: 'From the Drowned Man’s tavern, made for the choir season. They do not really work, but they help.' },
  { id: 'approach-chart', kind: 'item', vs: 'gate', title: 'Approach Chart, Härmälä',
    text: 'An old airfield approach chart with Tuulikki’s corrections in green ink. It marks where the windows will open.' },
  { id: 'mittens', kind: 'item', attr: 'composure', title: 'Mittens Knitted in the Queue',
    text: 'Someone in the arctic queue knits while they wait. They have been waiting long enough to knit for everyone.' },
  { id: 'home-compass', kind: 'item', attr: 'attention', title: 'A Compass That Points Home',
    text: 'Not north. Home. It has never been wrong, which is a little alarming when you are already there.' },
  { id: 'stopped-watch', kind: 'item', attr: 'courage', title: 'A Stopped Pocket Watch',
    text: 'It stopped at 18:82, which is not a time. Holding it, you feel there is no hurry at all.' },
  { id: 'bell-clapper', kind: 'item', vs: 'horror', title: 'The Bell’s Clapper',
    text: 'From the bell under the lake, which no longer rings. It hums when the choir is near, as a warning or as a request.' },
  { id: 'lake-salt', kind: 'item', vs: 'monster', title: 'A Flask of Salt',
    text: 'Pyhäjärvi is not salt water. This is salt. Things from under the ice do not like it at all.' },
  { id: 'screaming-map', kind: 'item', attr: 'attention', title: 'The Screaming Map',
    text: 'The map from the statue’s feet, still screaming, very quietly. It is always right about where not to go.' },
];

export const SKILLS: readonly KeepCard[] = [
  { id: 'counting-steps', kind: 'skill', title: 'Counting Steps', text: 'A thousand steps and the number holds. When the number holds, the mind holds.' },
  { id: 'small-print', kind: 'skill', title: 'Reading the Small Print', text: 'Agnes Lowe’s lesson: the terrible thing is always in the footnote, in a smaller font.' },
  { id: 'standing-in-line', kind: 'skill', title: 'Standing in Line', text: 'You can stand in a queue in perfect silence until the queue gives up first.' },
  { id: 'night-rounds', kind: 'skill', title: 'Night Rounds', text: 'Check every door twice. The second time is for the thing that waited for the first.' },
  { id: 'haggling', kind: 'skill', title: 'Haggling', text: 'Everything in the queue has a price, and every price has a second price under it.' },
  { id: 'counting-breaths', kind: 'skill', title: 'Counting Breaths', text: 'In for four, out for six. The lake cannot match that rhythm. It has tried.' },
  { id: 'reading-ice', kind: 'skill', title: 'Reading the Ice', text: 'Grey holds, white warns, and black means someone is already underneath.' },
  { id: 'old-script', kind: 'skill', title: 'The Old Script', text: 'The Drowned Man’s notices are in a script nobody reads. You read it a little. Enough.' },
  { id: 'polite-refusal', kind: 'skill', title: 'A Polite Refusal', text: 'No, thank you — said exactly right. Even Management hesitates.' },
  { id: 'looking-level', kind: 'skill', title: 'Looking Level', text: 'Never up, never down. Eyes on the horizon, where nothing is queueing.' },
];

export const SPELLS: readonly KeepCard[] = [
  { id: 'complaint-triplicate', kind: 'spell', vs: 'gate', title: 'The Complaint in Triplicate',
    text: 'Fill it in once, copy it twice, sign all three. Management is bound by its own forms. One copy is filed against you.' },
  { id: 'snow-word', kind: 'spell', vs: 'scene', title: 'Cornelius’s Snow-Word',
    text: 'A word the snowdrifts taught him. Said aloud, the world holds still for a breath. The snowdrifts now expect you to visit.' },
  { id: 'choir-ladder', kind: 'spell', vs: 'horror', title: 'The Choir’s Ladder',
    text: 'Hum the Drowned Choir’s numbers from the lowest to the highest, and the ice listens.',
    truth: 'The “Solfeggio frequencies” (174–963 Hz) come from 1970s numerology, not medieval monks; their healing claims have no evidence.' },
  { id: 'table-rap', kind: 'spell', vs: 'horror', title: 'Table-Rap',
    text: 'Two knocks for yes, three for go away. The other side has always respected the second answer.' },
  { id: 'wardens-seal', kind: 'spell', vs: 'gate', title: 'The Warden’s Seal',
    text: 'Press it to a frozen window and the window stays frozen. The seal is warm for an hour afterwards.' },
  { id: 'iron-word', kind: 'spell', vs: 'monster', title: 'The Iron Word',
    text: 'A word from the mill floor, said when a machine would not stop. Monsters are only machines that never got the word.' },
  { id: 'name-unsaid', kind: 'spell', vs: 'horror', title: 'The Name Unsaid',
    text: 'You do not say what you saw. You keep not saying it, carefully, until it gives up existing.' },
  { id: 'aurora-thread', kind: 'spell', vs: 'scene', title: 'A Thread of the Aurora',
    text: 'Pull a green thread from the sky and wind it round one finger. For a moment everything is clearer. The sky notices.' },
  { id: 'struck-out', kind: 'spell', vs: 'gate', title: 'A Line Struck Out',
    text: 'Strike your name from the ferryman’s ledger. It will be written back in, but not tonight.' },
  { id: 'signal-smoke', kind: 'spell', vs: 'scene', title: 'Signal Smoke',
    text: 'The three chimneys answer when called by name. Their smoke spells out what is ahead, if you can read smoke.' },
  { id: 'still-water', kind: 'spell', vs: 'monster', title: 'Still Water',
    text: 'A charm from the barges: hold your breath, and the lake holds its own.' },
  { id: 'quiet-hour', kind: 'spell', vs: 'horror', title: 'The Quiet Hour',
    text: 'Between three and four in the morning no number is called. Cast it, and it is half past three for a while.' },
];

export const KEEP_CARDS: readonly KeepCard[] = [...ITEMS, ...SKILLS, ...SPELLS];
