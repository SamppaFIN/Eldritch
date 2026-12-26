/**
 * Interludes (BRDC-EVENT-003, Infinite 2026-12-26: *"hauskoja välitapahtumia"*): a light
 * moment between the hard ones. No dice, no step of the Shadow, two answers, and each leaves
 * something small. Some come back on a later walk (`later`). The rules are in `interludes.ts`.
 */
import type { Interlude, Small } from '../types.js';

const answer = (label: string, said: string, gives: Small, later?: readonly [string, Small]) =>
  ({ label, said, gives, ...(later ? { later: { text: later[0], gives: later[1] } } : {}) });

export const INTERLUDES: readonly Interlude[] = [
  { id: 'crayon-numbers', title: 'Numbers, in Crayon',
    text: 'A child at the bus stop is handing out queue numbers drawn in crayon. She is very strict about it. Yours is a seven, with a horse.',
    answers: [
      answer('Take it seriously', 'You thank her and stand where she points. She lets you go first, because of the horse.', { mind: 1 },
        ['A clerk stops you, reads your crayon ticket, sees the horse, and moves you back a hundred places. “Sorry,” he says. “We did not know.”', { shadow: -2 }]),
      answer('Ask to see the other numbers', 'She shows you the pile. One has a house on it, with a cross on the door. You remember the house.', { clue: 1 }),
    ] },
  { id: 'sauna-degrees', title: 'Eighty or Eighty-Five',
    text: 'Two men in towels stand steaming in the snow outside a sauna, arguing. Was it eighty degrees in there, or eighty-five? They have been at it since Tuesday. They look at you.',
    answers: [
      answer('Eighty', 'One of them embraces you. It is like being embraced by a radiator, and it does you good.', { mind: 2 }),
      answer('Eighty-five', 'The other one shakes your hand for a long time. “A person of judgement,” he tells the first.', { steps: 150 },
        ['A man in a towel crosses the street to you, steaming. “They had it measured,” he says. “Eighty-five.” He gives you his winnings.', { steps: 500 }]),
    ] },
  { id: 'loyalty-card', title: 'The Tenth One Is Free',
    text: 'The woman in the kiosk has a loyalty card for you. Nine of the ten squares are already stamped, by somebody with your handwriting. “Now, or next time?” she says.',
    answers: [
      answer('Next time', '“Good,” she says. “They never wait.” She stamps the tenth and keeps the card in the till for you.', {},
        ['The kiosk is open. She has your coffee ready, and the lid says: FOR WAITING. It is the best coffee there has ever been.', { mind: 3 }]),
      answer('Now, please', 'It is hot, it is coffee, and it is free. You do not ask for more from an evening.', { mind: 1 }),
    ] },
  { id: 'driver-knows', title: 'The Driver Who Knows Too Much',
    text: 'A bus stops beside you, though this is no stop. The door sighs open. “Your lace is undone,” says the driver, looking straight ahead. “And you did turn the stove off.”',
    answers: [
      answer('Ask him what comes next', '“The market square,” he says, after a pause. “And then the thing you are looking for. Mind the step.”', { clue: 1 }),
      answer('Tie the lace', 'You did turn the stove off. You had not known how much of you was standing by that stove.', { mind: 1, shake: true }),
    ] },
  { id: 'snowmen-quorum', title: 'The Snowmen Lack a Quorum',
    text: 'Five snowmen stand in a ring in the park. One has a hat and a small gavel. There is a gap in the ring, and a carrot has been laid out in it, for you.',
    answers: [
      answer('Attend the meeting', 'It is moved that the end of the world be postponed until the next meeting. You raise the carrot. Carried.', { shadow: -1 },
        ['The minutes have reached you, slightly damp. Under any other business you were elected treasurer. There is a fee.', { steps: 400 }]),
      answer('Send your apologies', 'You bow, and go the long way round, so as not to walk through the meeting. It is noted with approval.', { steps: 200 }),
    ] },
  { id: 'wrong-map', title: 'A Tourist With the Wrong Map',
    text: 'A cheerful man in a thin jacket holds up a map and asks for the cathedral. It is a map of some other town. He has been finding everything on it all day, he says.',
    answers: [
      answer('Walk him there', 'You find it. It is just where his map said it would be, and it was never there before. He takes your picture in front of it.', { steps: 300 }),
      answer('Compare maps', 'His has your street on it, with one more house than you remember. You mark the house.', { clue: 1 }),
    ] },
  { id: 'dog-on-duty', title: 'The Dog in the Reflective Vest',
    text: 'A dog in a reflective vest comes along the pavement, alone, checking doors. It tries each handle with its nose, and moves on. It is a good deal more thorough than people are.',
    answers: [
      answer('Fall in behind it', 'You do four streets together. Whatever was behind you takes one look at the vest, and has somewhere else to be.', { shake: true, mind: 1 }),
      answer('Salute', 'It stops, thinks about this, and sits very straight for a moment. Then it goes back to work.', {},
        ['A dog in a reflective vest is waiting at the corner. It gives you a nod. It has had a word with somebody.', { shadow: -2 }]),
    ] },
  { id: 'seven-across', title: 'Seven Across',
    text: 'An old man on a bench has one word left in his crossword, and he has had it since the spring. “Five letters,” he says, without looking up. “One who waits.”',
    answers: [
      answer('Queue', 'It fits. He is appalled. Down the side a word comes clear that he had never noticed, and he turns the page to show you.', { clue: 1 }),
      answer('Human', 'He tries it, very lightly, in pencil. He looks at it for some time. “That is better than what they had,” he says.', { mind: 1 },
        ['An old man lifts his pencil to you from a bench. He has sent it in, he says, and they have changed the answer.', { mythos: 1 }]),
    ] },
  { id: 'choir-raffle', title: 'The Raffle for the Roof',
    text: 'A woman in a wet choir gown is selling raffle tickets for a new roof. They have not got a roof now, she says. They have a lake. First prize is second prize.',
    answers: [
      answer('Buy one, for 200 steps', 'She writes your name in a book that has gone wavy at the edges. “The draw is under the ice,” she says. “We will come up and tell you.”', { steps: -200 },
        ['Someone knocks from under a drain cover. You have won. First prize is a card, only a little wet, with the compliments of the choir.', { mythos: 1 }]),
      answer('Ask about the roof', 'She tells you what they can hear through the one they have. It is mostly skates, and lately a sort of counting.', { clue: 1 }),
    ] },
  { id: 'blind-snowball', title: 'A Snowball, From Nowhere',
    text: 'It hits you in the back of the neck. There is nobody behind you, only a street, and a wall about as high as a person of eight, and a silence with giggling in it.',
    answers: [
      answer('Return fire', 'You miss everything, by a long way, with great style. There is a cheer. You have not run anywhere for no reason since you do not know when.', { mind: 2 }),
      answer('Surrender', 'Terms are shouted over the wall. You give up your right to the pavement. In return, they tell you what they saw from the roof last night.', { clue: 1 }),
    ] },
  { id: 'snow-escalator', title: 'An Escalator, in the Snow',
    text: 'An escalator stands in the middle of a field, going down into a snowdrift, humming pleasantly. A sign says PLEASE HOLD THE HANDRAIL. There is no shop, and never was.',
    answers: [
      answer('Ride it to the bottom', 'It takes you two metres down and lets you off politely at a wall of snow. You climb out. Your legs think they have been on holiday.', { steps: 250 }),
      answer('Hold the handrail', 'You hold it. It moves along under your hand like the back of a calm animal. After a while, so are you.', { mind: 1, shadow: -1 }),
    ] },
  { id: 'handed-in', title: 'Someone Has Handed You In',
    text: 'A man from Lost Property catches you up, out of breath, with a form. You were handed in this morning, he says. He has been looking for you ever since. He needs a signature.',
    answers: [
      answer('Sign for yourself', '“One walker,” he reads. “Good condition, some wear.” He gives you the receipt. You keep it. It is nice to have it in writing.', { mind: 2 }),
      answer('Ask who found you', 'He turns the form round. The finder has left only a number, and it is not a telephone number.', { clue: 1 }),
    ] },
  { id: 'car-park-angler', title: 'The Angler in the Car Park',
    text: 'A man sits on a crate in the middle of an empty car park, fishing through a hole in the asphalt. He has a flask, and the look of someone who will not be explaining it.',
    answers: [
      answer('Ask if they are biting', '“No,” he says, contented. “That is why I come here.” He pours you some of what is in the flask.', { mind: 1 },
        ['The angler from the car park waves you over. He has caught something at last, and it is yours. You never even missed it.', { mind: 2 }]),
      answer('Look down the hole', 'Water, a long way below, and lights in rows. It looks like a waiting room. You look up, and he shakes his head: not a word.', { clue: 1 }),
    ] },
  { id: 'plinth-vacant', title: 'Back at Four',
    text: 'A plinth stands empty in the square. On it is a card, in neat bronze capitals: BACK AT FOUR. Several pigeons are standing about, not knowing what to do with themselves.',
    answers: [
      answer('Stand in for a while', 'You strike a pose. The pigeons relax. A couple take your photograph, and say how lifelike you are.', { shadow: -1 },
        ['There is a postcard for you, from the seaside, in neat bronze capitals: THANK YOU FOR LAST TIME. I NEEDED THAT.', { mind: 2 }]),
      answer('Leave a note', 'You write: EVERYTHING FINE, NOTHING HAPPENED. On the back of the card is a list of what he has seen from up there. He will not mind.', { clue: 1 }),
    ] },
];
