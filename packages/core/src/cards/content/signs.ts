/**
 * The last monster shows itself a little more each chapter (BRDC-STORY-009, Infinite 2026-12-26:
 * *"loppuhirviö alkaa näyttäytyä pikkuhiljaa"*): a sound, a trace, a shadow, a hand, a face and
 * a name said aloud, one in each of chapters 1–6. The monster itself comes only in chapter 7.
 *
 * Each sign can be held out against or challenged. Won, it leaves a lesson: something true
 * about how that monster is fought, and a little help on the last day (`signs.ts`).
 */
import type { Attribute } from '../types.js';

export interface Sign {
  title: string;
  text: string;
  /** Hold out (Composure), challenge it, or trade. */
  ways: readonly [string, readonly [Attribute, string], readonly [Attribute, string]];
  pass: string;
  fail: string;
  /** What a won sign teaches. */
  lesson: string;
}

export const SIGN_STAGES = ['a sound', 'a trace', 'a shadow', 'a hand', 'a face', 'a name'] as const;

export const SIGNS: Readonly<Record<string, readonly [Sign, Sign, Sign, Sign, Sign, Sign]>> = {
  'boss-envoy': [
    { title: 'Footsteps, Unhurried',
      text: 'Behind you, footsteps. They never speed up, and they are always a little closer. When you stop, they finish the step they were on, politely, and then they stop too.',
      ways: ['Let them pass', ['courage', 'Turn round'], ['attention', 'Count the steps']],
      pass: 'Nobody. But the snow behind you is trodden flat, as if someone had stood there for some time, reading.',
      fail: 'You walked faster. So did they, without hurrying.',
      lesson: 'He does not chase. He is only ever on his way to where you are going.' },
    { title: 'Prints That Begin',
      text: 'A line of footprints starts in the middle of an untouched field. Good shoes, from the wrong decade. They lead to your street.',
      ways: ['Step around them', ['courage', 'Stand in them'], ['attention', 'Measure the stride']],
      pass: 'Your own boot fits the third one exactly. You take your foot out again.',
      fail: 'You follow them home. They stop at your door, facing out.',
      lesson: 'No two of his prints are the same size. He changes more than his face.' },
    { title: 'A Shadow With a Hat',
      text: 'Under the streetlight your shadow is wearing a hat. You are not.',
      ways: ['Walk to the next light', ['courage', 'Step on it'], ['attention', 'See what it looks at']],
      pass: 'At the next streetlight it has taken the hat off, as one does indoors.',
      fail: 'It tips the hat to you. You nearly answered.',
      lesson: 'He has to choose a shape before he can hurt you. That is when he is slow.' },
    { title: 'The Gloved Hand',
      text: 'A gloved hand holds the tram door open for you. The tram is empty. The arm goes on much further than it should.',
      ways: ['Take the next tram', ['courage', 'Shake the hand'], ['attention', 'Follow the sleeve']],
      pass: 'The glove lets go of the door. It was very good leather, and there was nobody in it.',
      fail: 'You said thank you. It will remember the favour.',
      lesson: 'A thing made for monsters keeps its edge, whatever he turns into.' },
    { title: 'The Same Smile',
      text: 'Five people pass you on the bridge, one after another, all strangers to each other. All five are smiling about the same thing.',
      ways: ['Do not smile back', ['courage', 'Ask what is funny'], ['attention', 'Watch the fifth one']],
      pass: 'The fifth one stops smiling first. For a moment there is no face there at all, only the place for one.',
      fail: 'You smiled back. It is still on your face.',
      lesson: 'Between two faces he has none. That is the place to aim for.' },
    { title: 'He Gives His Name',
      text: 'A tall man lifts his hat. He says your name, correctly, and then his own, and for the first time this winter you are able to remember it.',
      ways: ['Wish him a good evening', ['courage', 'Say his name back'], ['attention', 'Read his ticket']],
      pass: 'He nods, and writes something down. Soon, he says. He has a place in the queue, just behind yours.',
      fail: 'You told him your name as well. He already had it, but he is glad to have it from you.',
      lesson: 'He cannot be outwalked. He can be made to stand still.' },
  ],
  'boss-deep': [
    { title: 'A Sound Under the Ice',
      text: 'Pyhäjärvi booms. Ice does that. But this is the third time tonight, at the same interval, and now you are waiting for the fourth.',
      ways: ['Stop waiting', ['courage', 'Knock three times'], ['attention', 'Time the gaps']],
      pass: 'The fourth does not come. Something down there has lost count.',
      fail: 'The fourth one comes, from directly under your feet.',
      lesson: 'In winter it breathes once an hour. Between breaths it is only water.' },
    { title: 'A Hole Nobody Drilled',
      text: 'A perfectly round hole in the ice, and around it wet marks, going out. None are coming back.',
      ways: ['Keep to the shore', ['courage', 'Put your hand in'], ['attention', 'Follow the marks']],
      pass: 'The marks end at a bench. Whoever sat there looked at the town for a long time, and dripped.',
      fail: 'The water in the hole rises a little, to look at you.',
      lesson: 'What comes out of the lake dries slowly, and hates it.' },
    { title: 'Something Passes Below',
      text: 'The ice is as clear as a window here. A shadow goes by underneath. It takes four minutes to pass, and it is not swimming.',
      ways: ['Stand very still', ['courage', 'Walk along with it'], ['attention', 'Look for its eye']],
      pass: 'The last of it slides away, and the stars come back into the ice one by one.',
      fail: 'It stops under you. The ice bends down, politely, like a floor.',
      lesson: 'It is larger than any blow. You will not win this with your fists alone.' },
    { title: 'Fingers of Ice',
      text: 'Along the shore the ice has been pushed up into five long ridges. The fisherman says it is the wind. He says it without looking at them.',
      ways: ['Agree with the fisherman', ['courage', 'Climb the thumb'], ['attention', 'Look for the wrist']],
      pass: 'By morning the wind has let go. The fisherman packs his things and does not say goodbye.',
      fail: 'One of the ridges bends.',
      lesson: 'The old fishermen burned a card on the ice every winter. They called it the rent.' },
    { title: 'A Face in the Harbour',
      text: 'The harbour is black and flat, and your reflection is in it. It is older than you, and its mouth is moving.',
      ways: ['Look up', ['courage', 'Throw a stone'], ['attention', 'Read its lips']],
      pass: 'The water closes its mouth. Your own face comes back, a little pale.',
      fail: 'You understood one word of it. It was “down”.',
      lesson: 'It wants a gift before it sinks. A Mythos card will do.' },
    { title: 'The Lake Says Its Name',
      text: 'At night the whole lake says one word, so low that the windows hear it before you do. The town turns over in its sleep. You are the only one who understood.',
      ways: ['Do not repeat it', ['courage', 'Say it louder'], ['attention', 'Write it down']],
      pass: 'The word melts as soon as it is yours. The lake goes quiet, like someone who has been recognised.',
      fail: 'You said it in your sleep. Every tap in the building is running.',
      lesson: 'Keep one Mythos card for the last day. The rite needs it.' },
  ],
  'boss-dream': [
    { title: 'Somebody Is Sewing',
      text: 'Through the wall, a sewing machine, all night. You have no neighbour on that side. You have no building on that side.',
      ways: ['Put the radio on', ['courage', 'Knock on the wall'], ['attention', 'Press your ear to it']],
      pass: 'The machine stops in the middle of a seam. Now it seems to be listening to you.',
      fail: 'You slept well. Your coat has been mended where it was not torn.',
      lesson: 'It works at night, and it hates to be interrupted.' },
    { title: 'A Loose Thread',
      text: 'A red thread hangs out of a brick wall at the height of your hand. It is slightly warm. It goes round the corner, and round the next one.',
      ways: ['Leave it hanging', ['courage', 'Pull'], ['attention', 'Follow it']],
      pass: 'Its other end is your own door handle, tied in a very neat bow. You untie it.',
      fail: 'Behind you, a window unravels.',
      lesson: 'Pulling only tightens it. Patience loosens it.' },
    { title: 'One Floor Too Many',
      text: 'The stairwell has one floor more than the house. On the top landing the light is on, and somebody’s shadow is bent over something in its lap.',
      ways: ['Go to bed', ['courage', 'Go up'], ['attention', 'Count the steps again']],
      pass: 'The light goes out. When you count again, the house has the right number of floors.',
      fail: 'The shadow looks up. It pulls out a chair for you.',
      lesson: 'Every room it has was yours first. You know the way out.' },
    { title: 'Five Thimbles',
      text: 'On the café table, beside your own, there is another hand. It wears five thimbles, and it is measuring your wrist.',
      ways: ['Finish your coffee', ['courage', 'Take a thimble'], ['attention', 'See what it writes']],
      pass: 'It taps twice, as one does for a refill, and is gone.',
      fail: 'Eighteen centimetres, it writes. It seems pleased.',
      lesson: 'It measures twice and cuts once. While it measures, you have time.' },
    { title: 'Your Face, Unfinished',
      text: 'In a tailor’s dark window stands a dummy with your face. It is not quite done. The mouth is still only pinned.',
      ways: ['Walk on, breathing slowly', ['courage', 'Wake the tailor'], ['attention', 'Find the mistake']],
      pass: 'They have got the eyes wrong. You are surprised how much that helps.',
      fail: 'It is a very good likeness. You stand there until it breathes out.',
      lesson: 'It has never once got a calm face right.' },
    { title: 'It Calls You In',
      text: 'You dream that someone leans over you and says your name, and then its own. When you wake you are standing in the street in your slippers, and you still remember it.',
      ways: ['Go back inside', ['courage', 'Say it out loud'], ['attention', 'Look for the door']],
      pass: 'The name comes apart in the cold air, stitch by stitch, until it is only breath.',
      fail: 'You went a little further in before you woke. There is a thread round your ankle.',
      lesson: 'Keep your head and let it tire. That is how one wakes.' },
  ],
};
