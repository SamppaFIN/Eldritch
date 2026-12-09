/**
 * The season as a campaign in seven chapters (BRDC-STORY-001, issue #23). One chapter a
 * tale; the last night's ending colours the next opening (Arkham LCG), and threads from the
 * preludes come back — the queue, Number 1882, the second ticket. Lovecraft underneath,
 * Pratchett on top: dread, then a dry line.
 */
export interface Chapter {
  title: string;
  /** Always said. */
  text: string;
  /** Said when the last tale was held… */
  held: string;
  /** …or when the Shadow won it. */
  lost: string;
  /** What each act does to the story: one line, said when it completes (BRDC-LORE-004). */
  acts: readonly [string, string];
}

export const CHAPTERS: readonly Chapter[] = [
  {
    title: 'The Queue Moves',
    text: 'The queue outside the old Plevna hall has been there since 1882. Tonight, for the first time anyone remembers, it moved one place forward.',
    held: '',
    lost: '',
    acts: ['The queue moves one place. Somebody behind you sighs, as if they had been waiting for you specifically.', 'The queue moves again. A man at the front checks his watch and, very quietly, begins to weep.'],
  },
  {
    title: 'Number 1882',
    text: 'Someone is calling numbers in a voice like a wet cellar. Your ticket is warm. Tickets should not be warm.',
    held: 'Last night you held, and the voice skipped your number out of what sounded like respect.',
    lost: 'Last night the Shadow won. The voice called your number twice, the second time with a little laugh.',
    acts: ['The voice calls 1881. Nobody answers. It sounds pleased about that.', 'The voice calls 1882 and then, after a pause, your name. It pronounces it correctly, which is worse.'],
  },
  {
    title: 'The Second Ticket',
    text: 'There is a second ticket in your pocket. Number 1883. The queue it belongs to has not been built yet. It is already very long.',
    held: 'You kept your head last night, which is why you notice the ticket before it notices you.',
    lost: 'You lost the thread last night. The ticket found you first, and has made itself comfortable.',
    acts: ['The second ticket warms in your pocket, as if it had heard its number.', 'Someone has started building a second queue. It already has a front, and you are near it.'],
  },
  {
    title: 'The Department of Northern Lights',
    text: 'A form arrives, in triplicate, asking you to explain the sky. Section 4 is for things you saw. Section 5 is for things that saw you.',
    held: 'Your file says “cooperative”. Someone has underlined it, which is worse.',
    lost: 'Your file says “of interest”. The Department’s interest is the kind that does not go away.',
    acts: ['Section 4 is filled in. Section 5 fills itself in, in your handwriting.', 'The Department stamps your form APPROVED. Nobody can tell you what was approved.'],
  },
  {
    title: 'What Pyhäjärvi Keeps',
    text: 'The lake is a metre wider than last spring. The new metre is very cold and very deep, and it remembers the shape of a town.',
    held: 'Last night’s clues line up along the shore, like footprints that only go one way.',
    lost: 'The water was at your door this morning. Politely. It waited to be invited in.',
    acts: ['The lake gives back one street of the old town. The lamps are still lit.', 'The new metre of water freezes over with a sound like a door being locked from inside.'],
  },
  {
    title: 'The Envoy Takes a Number',
    text: 'The Envoy of the Shadow King has joined the queue, which is unprecedented and, the regulars agree, very rude.',
    held: 'Because you held, the Envoy is three places behind you. It is reading a newspaper. The newspaper is reading it back.',
    lost: 'Because the Shadow won, the Envoy is directly behind you. It breathes on your neck in a way that is technically within the rules.',
    acts: ['The Envoy loses a place in the queue. He writes this down.', 'The Envoy is asked to step out of the queue. He smiles, and does, and is somehow still in it.'],
  },
  {
    title: 'Your Number Is Called',
    text: 'The hall’s doors open. Inside is a counter, a bell and a clerk with too many hands for the paperwork. It is your turn.',
    held: 'You come in on your own feet, with your own name. The clerk looks almost disappointed.',
    lost: 'You come in late and frayed. The clerk says it can still see you, which is precisely the problem.',
    acts: ['The clerk finds your file. It is thicker than you remember living.', 'The bell is rung once. Everyone in the hall turns to look at you, politely.'],
  },
];
