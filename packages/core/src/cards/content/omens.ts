import { SIGNS } from './signs.js';

/**
 * The rising dark (BRDC-STORY-004): every card says a little more about what is coming. The
 * queue outside the old hall leads to a counter, and behind the counter sits the Shadow
 * King. The aurora is his service window. Tonight it is a little lower than last night.
 *
 * Infinite 2026-12-11: *"Lisää lorea, joka kortti kertoo vähän nousevasta pahasta."*
 *
 * One line a card, shown with its outcome and when it is opened from the map.
 */
export const OMENS: Readonly<Record<string, string>> = {
  // Scenes
  'ticket-stub': 'Number 1882 was first printed the night the lights came on in Plevna. The queue has been moving toward it ever since.',
  terminal: 'Every delayed flight is a seat held for someone. The Department has started calling the passengers by name.',
  'eighteen-metres': 'The rapids carry the numbers down to Pyhäjärvi, where the Choir writes them into the ice.',
  ridge: 'The ice that made the ridge is coming back. Not from the north. From above.',
  paper: 'The Department has run out of its own paper. It has started using ours.',
  factory: 'Three chimneys breathe again this winter. Somebody is keeping a furnace warm for a guest.',
  'tako-mill': 'The last mill on the rapids is pressing board for a counter. A very long counter.',
  'four-stations': 'What the power stations make at night is not light. It is a queue, wound tight, waiting to be let out.',
  'neck-of-land': 'When the two lakes meet, the old hall will be an island, and the queue will have nowhere else to go.',
  'kings-charter': 'The town was founded by a king. The newer signature belongs to another king, one who never signs twice.',
  'drowned-man-sign': 'The drowned man points at the airfield because that is where the window will open first.',
  'cornelius-drift': 'Cornelius has seen two winters like this one. He will not say how the first ended.',
  'statue-counting': 'The Boy counts down, not up. He is very close to a number he does not like.',
  'runway-lights': 'Something up there is expected. The runway lights are the only ones that know when.',
  'department-queue': 'Every chair in the waiting room is taken. Every chair has your coat on it.',
  'tampella-breath': 'The chimney breathes out numbers now. Each one is a little higher than the last.',
  'lending-library': 'The book is not overdue. It is early. The last chapter takes place next week.',
  sunflower: 'The seeds spiral toward a centre. So does everything else this winter.',
  'queue-rules': 'NO ASCENDING WITHOUT A STAMP. The stamps were sent out this morning.',
  'bus-shelter': 'The last bus runs to the front of the queue. It runs more often each night.',
  'streetlight-hum': 'Six-sided puddles under the lamps. Someone is laying out a floor.',
  'snow-angel': 'Too many arms, because it was made by the queue lying down together.',
  'missing-poster': 'Twelve posters this week. Every missing number is one place nearer the counter.',
  'frozen-pond-face': 'The face under the ice is holding a place for someone. It is patient because it is sure.',
  'phone-box': 'The call is for you. It has been for you since 1979. Someone is getting impatient.',
  'polar-thermos': 'In the north the queue reaches the horizon. Up there the horizon has started walking south.',
  'reindeer-tracks': 'The tracks go up because the sky has started taking things that wander near it.',
  'tram-wires': 'The wires hum the aurora’s numbers. They are counting down.',
  'southern-forms': 'The Department has opened branch offices. It only does that before a busy season.',
  'display-only': 'Even the printed aurora is lower than it was. Paper knows.',
  'philosopher-doubts': 'He doubts you exist because the Department has marked you PROCESSED. He has seen the file.',
  'anchor-statue': 'The Boy could close the window. He is waiting for someone to ask him to, before it is too late to ask.',
  'anchor-hermit': 'Cornelius files on behalf of the snowmen because the Department will soon come for them too.',
  'anchor-hangar': 'The aeroplane under the tarpaulin was built to fly up to the window and close it. Nobody flew it.',
  'anchor-tower': 'The tower clears flights to land. The flights are coming down, from the aurora, one by one.',
  'anchor-windsock': 'There is no wind. There is a draught, from an open window very high up.',
  'anchor-harmala-fishers': 'The fishers trade fish for news because the lake has stopped giving fish to those who bring none.',
  'anchor-finlayson': 'The chimney writes back to someone. The replies are getting shorter and more urgent.',
  'anchor-tampella': 'The foundry is casting something one second at a time. It will be finished on the night the queue ends.',
  'anchor-frenckell': 'The blank paper is waiting for the King’s answer. He writes slowly. He is nearly done.',
  // Monsters
  'grug-ice': 'Even Grug has stopped arguing with the queue. He only argues with those still standing in it.',
  stamp: 'The stamps are the King’s hands. Each one finds a form, and each form finds a person.',
  'patient-one': 'It waits one queue-length behind you because that is where your place will be when the counter opens.',
  'ticket-machine': 'The machine walks because the Department needs more numbers than it can print standing still.',
  'queue-wraith': 'It is made of everyone who gave up. There are more of them every night.',
  'frost-clerk': 'The clerks are thawing out of the lake. The counter needs staff.',
  'airfield-gull': 'The gull has waited for clearance since 1979. It has finally been told: soon.',
  'choir-hand': 'The Choir needs one more voice for the last hymn. It is auditioning.',
  'number-twin': 'Two people with one number. The Department is making duplicates, in case the first one runs.',
  inkhound: 'The Inkhound hunts unprocessed paperwork because the King will not take an incomplete file.',
  'cultist-seven': 'He has been seventh for eleven years. Lately, he says, the six in front have started to move.',
  'hungry-ghoul': 'The ghouls eat well in a long winter. They have been told this one will be very long.',
  'fog-gas': 'The fog comes down the street against the wind because it is being sent, not blown.',
  'over-read-librarian': 'She has read how this ends. She would like to tell you, but it is against the rules of the queue.',
  'sleepless-guard': 'He guards doors that no longer exist because one of them is about to again.',
  'anchor-troll': 'Grug has frozen his best arguments into the ice so the lake cannot take them when it rises.',
  // The last monsters (play-test v0.32.2: they shared the queue's line)
  'boss-envoy': 'He came out of the queue to fetch someone. When he goes back in, the line will be shorter by one, and the counter will open.',
  'boss-deep': 'The lake was never a lake. Under the lid the Lord counts the town by its lights, and tonight he lost count at yours.',
  'boss-dream': 'Every sleeper it stitches in is one more thread in the curtain over the counter. Behind the curtain, someone is waiting to be woken.',
  // Horrors
  'neighbour-watching': 'He watches because someone has to count who passes. The Department pays by the head.',
  'number-called': 'The first number has been called. He did not come back to say what was behind the counter.',
  'wrong-colour': 'The colour has no wavelength because it does not come from the sky. It comes through it.',
  'choir-counts': 'The Choir counts toward the number of the last hymn. You recognise it because it is on your ticket.',
  'second-statue': 'The second statue faces the first so that it can see what the first one sees, and stop it.',
  'ledger-entry': 'The ferryman has stopped writing return fares.',
  'your-handwriting': 'You wrote the note next week, after you saw what was behind the counter.',
  'sky-blinks': 'The aurora closed like an eye because it was checking a name on a list. Yours, or the person next to you.',
  'empty-coat': 'Its owner was called. The coat was not.',
  'lake-breathes': 'Pyhäjärvi is a lid, and the lid is getting lighter every night.',
  'late-reflection': 'Your reflection is half a second late because it is already looking at what is coming.',
  'anchor-lake': 'The Second Statue is cutting a hole in the ice. It is a door. It opens upward.',
  'anchor-deep': 'The hymn is in a key not heard since 1882. The Choir is rehearsing for an occasion.',
  'anchor-runway': '18 at one end, 36 at the other. Half of what the queue needs, then all of it.',
  // Finds
  'snow-something': 'Whoever dropped it is not coming back. They were called.',
  'lost-property': 'The Department keeps what people leave behind when they are processed. The box is very full this year.',
  'tuulikki-drawer': 'Tuulikki leaves notes for those who read the forms because she is the only clerk still on our side.',
  'pawn-window': 'Everything in the window was left in the queue. Every price has gone up since last week.',
  'mill-locker': 'The workers left this for whoever was still walking at the end. They knew there would be an end.',
  'bench-parcel': 'It is addressed to you because the sender knows who will still be reading in a week.',
  'cornelius-gift': 'Cornelius does not want thanks. He wants you to be ready.',
  'queue-dropped': 'They left the queue in a hurry because they saw what was at the front.',
  'anchor-trinket': 'The troll moves his hoard every week, further from the lake.',
  'anchor-staff': 'The staff counts down to someone else’s number, out of politeness. Yours is next.',
  'anchor-wisdom': 'THE QUEUE IS NOT THE POINT. Underneath, in a newer hand: THE COUNTER IS.',
  'anchor-healing-shrine': 'The sauna is warm because someone keeps it lit for walkers. There are fewer of them each week.',
  'anchor-sanity-shrine': 'Being ordinary is the last thing the King cannot stamp.',
  'place-shop': 'The shop sells back what the queue took from you as a child. It will not stay open much longer.',
  'place-mythos': 'The cards come up through the snow where the ground is thinnest. It gets thinner every night.',
  'place-lore': 'The plaque has a new line about tonight. Next week it will have a line about the last night.',
  'place-curio': 'It has changed shape because it is turning into what it will be when the window opens.',
  // Windows
  'frozen-window': 'Behind the ice: the counter, and the bell nobody has rung yet. Somebody is polishing it.',
  'window-thaws': 'Drip by drip. When the window is open, it will be open for business, and business is people.',
  'window-seven': 'NOW SERVING 1882. The clerk has no face, only a stamp, because a face would need a name.',
  'kiosk-otherside': 'On the other side the aurora lies on the ground. Over here it is only coming down.',
  'ice-door': 'Through the door it is summer, and the Choir is waiting. They have saved you a place.',
  'lift-up': 'The lift goes up to the counter. The number is climbing toward yours.',
  'anchor-sky-gate': 'CLOSED, says the sign. Behind it the lights are on, and someone is moving the chairs.',
  'place-portal': 'The window you marked opens from the other side now. The other side has learned where you live.',
};

/** A sign's own line is what it teaches (`signs.ts`). */
const lessonOf = (id: string): string | undefined => {
  const m = /^sign-(\w+)-(\d)$/.exec(id);
  return m ? SIGNS[`boss-${m[1]}`]?.[Number(m[2]) - 1]?.lesson : undefined;
};

/** The card's omen; a card nobody has written one for gets the queue's own. */
export const omenOf = (id: string): string => OMENS[id] ?? lessonOf(id) ?? 'Somewhere outside the old hall the queue moves one place forward.';
