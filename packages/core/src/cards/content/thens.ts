/**
 * What comes after the first roll (BRDC-STORY-004): every scene, horror and window has a
 * second beat. A won test opens a way to press on; a lost one, a way to put it right before
 * the harm lands. Two ways each — the steady one needs one success, the bold one two.
 *
 * Infinite 2026-12-11: *"tee joka kortti encountterista 2 vaiheinen, lopputulos kortilla."*
 */
import type { Opt } from './build.js';

export interface Then {
  text: string;
  /** The steady way first (needs 1), the bold way second (needs 2). */
  ways: readonly [Opt, Opt];
  pass: string;
  fail: string;
}

export type ThenKind = 'scene' | 'horror' | 'gate';

const t = (text: string, ways: readonly [Opt, Opt], pass: string, fail: string): Then => ({ text, ways, pass, fail });

export const THENS: Readonly<Record<ThenKind, { pass: readonly Then[]; fail: readonly Then[] }>> = {
  scene: {
    pass: [
      t('Something has noticed that you noticed. A thread of it still hangs in the air, leading away up the street.',
        [['attention', 'Follow the thread'], ['courage', 'Pull it']],
        'The thread ends at a door with your number on it. You knock once, and leave. That was enough.',
        'The thread pulls back. Somewhere a queue moves one place closer.'),
      t('Behind it is the edge of a second layer, like a page stuck to the one you just read.',
        [['composure', 'Peel it slowly'], ['courage', 'Rip it open']],
        'Underneath, in tidy ink: an address, a date and a name crossed out. Not yours. Yet.',
        'The page tears. The half you keep is blank; the half you lose was about you.'),
      t('A passer-by stopped to watch. They saw it too, and they are deciding whether to say so.',
        [['composure', 'Ask them quietly'], ['attention', 'Watch what they do']],
        'They tell you their number. It is one less than yours, and they look relieved to have said it.',
        'They walk away very fast, writing something down.'),
      t('The air still hums. If you stand exactly here, the hum has words.',
        [['attention', 'Stand still and listen'], ['composure', 'Hum it back']],
        'The words are an address in the old town and a time: tonight, after closing.',
        'The hum learns your voice. It will use it later, on someone you know.'),
    ],
    fail: [
      t('It has your scent now, or your number, or both. There is still a moment to put things right.',
        [['composure', 'Apologise, properly'], ['attention', 'Retrace your steps']],
        'You undo it step by step. The street looks the other way, politely.',
        'You were too slow. The street remembers.'),
      t('You slip on the ice, and the evening tilts with you.',
        [['attention', 'Find your footing'], ['courage', 'Fall forward on purpose']],
        'You land on your feet, more or less. Nobody saw. Something nearly did.',
        'You land hard. Above you the aurora takes a note.'),
      t('A door that was closed is open now, and the warmth leaking out is not meant for you.',
        [['composure', 'Back away slowly'], ['courage', 'Shut it']],
        'The door clicks. Somewhere behind it, a disappointed sigh.',
        'You turn too late. The warmth found you first.'),
      t('A clerk-shaped shadow takes a step toward you, holding a form already filled in.',
        [['composure', 'Decline in writing'], ['courage', 'Refuse out loud']],
        'The shadow files your refusal under PENDING and lets you go.',
        'The shadow stamps the form. It was a receipt.'),
    ],
  },
  horror: {
    pass: [
      t('The fear passes, but its shape stays in your eyes, like a light you looked at too long.',
        [['composure', 'Breathe until it fades'], ['attention', 'Study the shape']],
        'The shape is a map of the old town, with one window lit. You keep it.',
        'The shape stays. You will see it on the inside of your eyelids tonight.'),
      t('You held your nerve. Now there is a second thing behind the first, waiting to be seen.',
        [['composure', 'Do not look'], ['attention', 'Look at it']],
        'It is smaller than the first, and it knows you won.',
        'It is larger than the first. It was the first all along.'),
      t('Your heart is still loud. Something under the ice is listening to it.',
        [['composure', 'Slow it down'], ['courage', 'Let it beat']],
        'The listener loses the rhythm, and with it, you.',
        'The listener has the rhythm now. The Choir will sing it back to you.'),
      t('The street is very quiet. In a window somebody is clapping, slowly.',
        [['attention', 'Find the window'], ['courage', 'Bow']],
        'Third floor, left. The clapping stops. The curtain is drawn by a hand with too many fingers.',
        'The clapping follows you to the corner, and then it is inside your coat.'),
    ],
    fail: [
      t('Your hands are shaking. The thought is still in your head, looking for a place to sit.',
        [['composure', 'Count to 1882'], ['attention', 'Name five real things']],
        'Around three hundred the thought gets bored and goes.',
        'It sits down. It brought a book.'),
      t('Your legs want to run. Something would very much like you to.',
        [['composure', 'Walk, do not run'], ['courage', 'Stand your ground']],
        'You walk. Behind you something trips over its own eagerness.',
        'You run. Of course you run. It was counting on that.'),
      t('Across the road a kiosk is lit, warm and ordinary, selling liquorice.',
        [['courage', 'Go to the light'], ['composure', 'Buy something ordinary']],
        'Liquorice, a receipt, a nod from the kiosk woman. The world is ordinary again, for now.',
        'The kiosk woman has your face. She hands you your change in tickets.'),
      t('Your reflection in the slush is still looking up.',
        [['attention', 'Look away first'], ['courage', 'Stare it down']],
        'It blinks first. Reflections hate that.',
        'You look up too. That was what it wanted.'),
    ],
  },
  gate: {
    pass: [
      t('The window stays open a moment longer than it should. Inside, a clerk is reaching for a stamp.',
        [['attention', 'Read the counter'], ['courage', 'Reach in first']],
        'You take the stamp. The window shuts on an empty hand, and the hand is not pleased.',
        'The stamp comes down on the back of your hand. It reads: NOTED.'),
      t('Cold comes through the gap. It smells of old paper and lake water.',
        [['composure', 'Hold it shut'], ['attention', 'Look through the crack']],
        'Through the crack: the hall, the counter, and the queue, shorter than yesterday. You know what that means.',
        'The crack looks back at you, and it has your mother’s patience.'),
      t('The bell over the counter is still swinging. If it rings, someone will come.',
        [['composure', 'Let it settle'], ['courage', 'Catch the bell']],
        'It stops in your hand, warm. Nobody comes. Tonight, nobody comes.',
        'It rings once. Every window on the street lights up at the same time.'),
      t('Frost is closing the window from the far side, in the shape of handwriting.',
        [['attention', 'Read the frost'], ['courage', 'Break the ice']],
        'The frost says: WE ARE SHORT-STAFFED. PLEASE BE PATIENT. You copy it down.',
        'The ice breaks inward. Something on the other side says thank you.'),
    ],
    fail: [
      t('The window is opening wider. Someone on the far side has noticed the draught.',
        [['composure', 'Seal it with breath'], ['courage', 'Push it shut']],
        'Your breath frosts over the gap, and the draught is gone.',
        'It opens a hand’s width more. That is enough for a hand.'),
      t('A ticket slides out through the gap toward your fingers.',
        [['composure', 'Refuse it'], ['courage', 'Tear it in half']],
        'The ticket waits, then slides back inside, offended.',
        'The two halves both say 1882. You now hold two places in the queue.'),
      t('The queue has come through the window and onto the street. You are standing in it.',
        [['composure', 'Step out quietly'], ['attention', 'Find the end of the line']],
        'You step out. Nobody objects. Somebody takes your place, gratefully.',
        'The end of the line is behind you, and it keeps moving back.'),
      t('Through the gap the aurora lies on the ground, like a carpet laid out for a guest.',
        [['attention', 'See who it is for'], ['courage', 'Roll it up']],
        'It is not for you. Not yet. You let the gap close on it.',
        'It is for you. It always was. It rolls toward your feet.'),
    ],
  },
};
