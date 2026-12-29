/** The second beats of the night's scenes, horrors and windows (`nightcards.ts`, BRDC-LORE-012). */
import { b, type Beats } from './beat.js';

export const NIGHT_BEATS: Readonly<Record<string, Beats>> = {
  'lost-minute': {
    pass: b('There is a little left at the bottom of it: ten seconds, perhaps, and going.', ['attention', 'Listen to what is left'], ['courage', 'Wind it back'],
      'A key, a door, and a voice reading out a number. Ten seconds is enough to find a door.', 'For ten seconds you have only just got here, and you do not know why you are so frightened.'),
    fail: b('The lights go green. Nobody crosses. They are all looking at your wrist.', ['composure', 'Say it is ten past'], ['courage', 'Cross without them'],
      'They check. It is ten past. They hurry off in every direction, much obliged.', 'You cross. The other side is this side, a minute ago, and there you are, bending down.'),
  },
  'uncast-shadows': {
    pass: b('In the yard they hang on pegs in long rows, breathing, each with a number pinned to it.', ['attention', 'Look for your own peg'], ['courage', 'Open the gate'],
      'Yours hangs between a lamp post’s and a dog’s. It is glad to see you, and it saw who did the counting.', 'They all come out at once. It is very dark for a while, and not all of them go home.'),
    fail: b('It stands a little way off from your feet, and will not say what it was told.', ['composure', 'Wait for it to come round'], ['courage', 'Put your foot on it'],
      'It sighs, and lies down where it belongs.', 'It was carrying something heavy for you. Now it has put it down.'),
  },
  'stiff-washing': {
    pass: b('The loose end of red thread runs down the leg of the long underwear, over the snow, and in under the cellar door.', ['attention', 'Wind it up as you go'], ['courage', 'Give it a tug'],
      'It ends at a sewing box. Inside the lid is a list of whose numbers have been changed.', 'Something tugs back. It has you hemmed before you can let go.'),
    fail: b('Two pegs now. Three. The line begins to sag on your side of the yard.', ['composure', 'Hold up the line'], ['courage', 'Tell them it will snow'],
      'They wait, stiffly, while you peg the shirt back up by the shoulders. It lets you.', 'It will, they agree. They have been hoping for a reason to come indoors.'),
  },
  'unskied-track': {
    pass: b('The track ends at a pine. A pair of short skis leans on it, crossed, the way you leave them when you are only going in for a moment.', ['composure', 'Leave them as they are'], ['courage', 'Look behind the pine'],
      'A name is burned into the wood of one, and the name of a street. You know that street.', 'Behind the pine is the rest of the track. It goes up.'),
    fail: b('You can hear it coming: a pole, a slap, a pole, a slap. It is in no hurry.', ['composure', 'Step out of the track'], ['attention', 'Look for a headlamp'],
      'It goes by, breathing hard, and says the word skiers say. You say it back.', 'There is a lamp. It would be on a forehead, if the forehead were at the level of your boots.'),
  },
  'last-calendar-door': {
    pass: b('Behind the open window it is warm, and there is a row of small chairs, one for each day. The last one has a coat on it.', ['attention', 'Read the label in the coat'], ['courage', 'Try the chair'],
      'It is your neighbour’s. So they were here, and they got up again. That is well worth knowing.', 'It is comfortable. That is the whole of what is wrong with it.'),
    fail: b('One by one, from the top, the other windows close. The knocking has moved to the ground floor.', ['composure', 'Wish them a good Christmas'], ['courage', 'Knock back'],
      'And to you, says a muffled voice, surprised. It is some time since anyone thought of it.', 'It knows that knock. That is how your mother used to knock.'),
  },
  'ice-road-sign': {
    pass: b('The ringed time is four minutes from now, and the ice has begun to sing like a rail.', ['attention', 'Count the lights underneath'], ['courage', 'Stand in the road'],
      'Eleven, in a line, all bound for the town. You get the number of the last one.', 'It brakes for you. It is not pleased, and it takes down your name.'),
    fail: b('The sound goes away, and round the island, and is on its way back.', ['composure', 'Stand with your feet together'], ['courage', 'Hold up your hand'],
      'It goes under you like a train under a bridge. Your teeth settle, one after another.', 'It stops. It had been hoping that somebody would, one day.'),
  },
  'street-forecast': {
    pass: b('There is a pause, and a page is turned. She has come to the streets that are not there yet.', ['attention', 'Write them down'], ['courage', 'Ask her who the visitor is'],
      'Three names, and the hour each of them begins. The first is tonight.', 'She tells you, just as calmly, and then says it once more for those at sea.'),
    fail: b('The headlamps come on. On the passenger side the seat belt slides out, and waits.', ['composure', 'Wish her good night'], ['courage', 'Turn it off'],
      'Good night, she says. Wind dropping. The lamps go out, one and then the other.', 'You turn it off. She goes on, a little lower, from inside your coat.'),
  },
  'snow-on-one': {
    pass: b('Under the snow he is saying something, over and over, very low, so as not to disturb it.', ['composure', 'Leave him to it'], ['attention', 'Read his lips'],
      'It is a number, and it is not yours. You go while it is still not yours.', 'It is your number. He has been keeping it warm.'),
    fail: b('It comes straight down, although there is a wind. It is over your laces already.', ['composure', 'Move under a roof'], ['courage', 'Shout at the sky'],
      'It waits at the edge of the roof for a time, like a dog, and then goes back to him.', 'It stops, astonished. Then it all comes at once.'),
  },
  'stair-light': {
    pass: b('You do not hear the street door close. It is holding it open, for you.', ['composure', 'Say that you live here'], ['attention', 'See what it is carrying'],
      'It begs your pardon, and goes. There is a smell of cellars, and then of snow.', 'It is carrying your post. It has been collecting it for years, to be helpful.'),
    fail: b('The timer has begun to tick faster, as if it were longing to get to the end.', ['composure', 'Step out between two ticks'], ['courage', 'Hold the button down'],
      'There is a gap, about as wide as a person. You are in the street before it closes.', 'The light stays on. That was the mistake. Now you have seen each other.'),
  },
  'tonights-photograph': {
    pass: b('The picture is not quite dry. In a tray behind it another is coming up, slowly, from the edges in.', ['composure', 'Be gone before it is done'], ['attention', 'Wait for the faces'],
      'You are round the corner in time. It will be a very nice picture of a street.', 'It is your kitchen, taken from on top of the cupboard.'),
    fail: b('Inside the shut shop a flash goes off.', ['composure', 'Smile, and keep walking'], ['courage', 'Ask for the negative'],
      'It likes the smile. It keeps that, and lets the rest of you go.', 'A drawer slides open. It is full of them. The first is from the day you were born.'),
  },
  'bottle-machine': {
    pass: b('Something is coming back along the belt from a long way in, knocking against the sides.', ['attention', 'Keep your eyes on the belt'], ['courage', 'Reach in and pull'],
      'It is the postman, a little sticky, with a whole round of letters that nobody was meant to have. He lets you look.', 'It has hold of your sleeve before you have hold of it. The screen says: 1 PC.'),
    fail: b('The receipt has not stopped. It has got as far as your shoes, and it has the size right.', ['composure', 'Tear it off'], ['attention', 'Check the sum'],
      'Without a receipt it has no claim on you. It knows that. It hums, rather coldly.', 'The sum is right. That is what you will lie awake over.'),
  },
  'square-revolving-door': {
    pass: b('Somebody is shut in the quarter that stuck, beating on the glass without a sound.', ['attention', 'Read what they are writing'], ['courage', 'Push it on by one'],
      'They write it backwards, so that you can read it: THE ROOM IS FULL. THEY ARE BRINGING MORE CHAIRS.', 'They step out and thank you. Behind the glass you see your own back, going in.'),
    fail: b('It is still going round, a little faster now, to save you the trouble of deciding.', ['composure', 'Button your coat the right way'], ['courage', 'Walk in against it'],
      'Left over right. The square settles round you like a room you know.', 'You meet everyone who ever went in. Excuse me, they say. Excuse me.'),
  },
};
