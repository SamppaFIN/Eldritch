/**
 * The second beats of the first scenes, each from its own card's world (BRDC-LORE-011). Before
 * this, four beats served every scene, and an evening repeated itself (play-test v0.42.0: 16
 * endings in 43 beats). Horrors and windows still share theirs (`thens.ts`), never twice a walk.
 */
import { b, type Beats } from './beat.js';

export const SCENE_BEATS: Readonly<Record<string, Beats>> = {
  'ticket-stub': {
    pass: b('Under the small print there is smaller print. The ticket is getting warmer, as if it were nearly its turn.', ['attention', 'Read the smaller print'], ['courage', 'Hold it to your ear'],
      'It says: Bearer will be collected. The word “bearer” has been corrected, by hand, to someone else’s name.', 'It whispers every number between 1882 and yours. There are not many.'),
    fail: b('The ash does not blow away. It is waiting for you to read it aloud.', ['composure', 'Brush it into the snow'], ['courage', 'Say a different name'],
      'It melts a small, neat hole, and is gone.', 'The voice over the airfield thanks you, and makes a note of both.'),
  },
  terminal: {
    pass: b('The stamp on your hand is a flight number. A door marked STAFF is standing open behind her, and she is not looking at it, very pointedly.', ['composure', 'Thank her and wait'], ['courage', 'Slip through the door'],
      'She slides you tomorrow’s passenger list, face down, as if it were a biscuit.', 'It is a very long corridor for so small a building. You come out of it later than you went in.'),
    fail: b('The loudspeaker clears its throat. The first name it says has the same first letter as yours.', ['attention', 'Look for the other queue'], ['courage', 'Tell the desk you are only visiting'],
      'You join the queue for lost luggage. Nobody has ever been called from that one.', 'Visiting whom, she asks, and looks truly sorry, and writes it down.'),
  },
  'eighteen-metres': {
    pass: b('In the quiet you can hear what is under it: one low voice, reading out a list to the turbines.', ['attention', 'Lean on the rail and listen'], ['courage', 'Ask it to repeat the last one'],
      'It reads by streets. Tonight it is on yours, and it has the house number wrong. You do not correct it.', 'It repeats it. It repeats it again. The spray has begun to spell it.'),
    fail: b('The water is up on the bridge now, not the wave of it, only the noise, and it stands round you like people.', ['composure', 'Let it have the last word'], ['courage', 'Out-stare the foam'],
      'It has the last word, and is so surprised that it cannot think of another.', 'The foam has more eyes than you do.'),
  },
  ridge: {
    pass: b('There is a second warm place a few steps on, and a third. Under the snow somebody large is lying with their knees up.', ['attention', 'Follow the warm places'], ['courage', 'Put the stone back'],
      'They end at a flat rock with a dent in it, like a pillow. Beside it is a list of who has walked over, and yours is a light step.', 'A sigh goes along the whole ridge, and one lamp after another leans over to look.'),
    fail: b('A kilometre of ice is a great deal to remember all at once. Your ears pop.', ['composure', 'Think of summer'], ['courage', 'Push back'],
      'A single warm day in July, with ants. The ridge takes it gratefully, and lets go.', 'You are flat, and cold, and ten thousand years old, for as long as it takes to say so.'),
  },
  paper: {
    pass: b('The swan walks along the table to the other papers, and starts showing them how it is done.', ['composure', 'Let them all fold'], ['attention', 'Read the swan’s wing'],
      'By midnight the whole pile has flown. On the floor is the only one that could not: the order for the paper.', 'It says SECOND NOTICE. The swan looks back at you over that wing, with regret.'),
    fail: b('The ink is still wet. Under your name a box is waiting for a tick, and your hand is still holding the pen.', ['attention', 'Read what you signed'], ['courage', 'Put the ink bottle over it'],
      'You have given permission for a parcel to be left with a neighbour. That is all. This time.', 'The paper drinks the ink, all of it, and slides back under the door, looking healthier.'),
  },
  factory: {
    pass: b('The plume bends down out of the sky to street level, and holds out something like a hand.', ['composure', 'Stand in the smoke'], ['courage', 'Climb to where it starts'],
      'It smells of cotton and lunch. When it lifts, the soot on your sleeve is a floor plan with one room too many.', 'The ladder is warm. At the top a man in a waistcoat checks his watch, and says you are late for the shift.'),
    fail: b('The gates are open. A whistle goes, and all down the street people half wake, and put one foot out of bed.', ['composure', 'Whistle the end of the shift'], ['courage', 'Hold the gates shut'],
      'Two notes, falling. Up and down the street the feet go back under the covers.', 'You are counted in. It is a long shift, and it is over in a minute, and your back knows it.'),
  },
  'tako-mill': {
    pass: b('Now that it is quiet, the first voice, the real one, is trying to tell you why it has been humming all these years.', ['attention', 'Listen to the machines'], ['courage', 'Ask through the loading door'],
      'So that nobody would hear the other one, it says. It has been very tiring.', 'The door rolls up. There is a sheet of board there, as long as the street, and it has places marked for elbows.'),
    fail: b('It has your number, and it likes the sound. It is trying it higher, and then lower.', ['composure', 'Hum a wrong one'], ['courage', 'Bang on the pipes'],
      'It tries yours, and tries the wrong one, and cannot remember which it meant.', 'Every pipe in the wall answers. It has found its choir.'),
  },
  'four-stations': {
    pass: b('One dial has stopped sulking, and is pointing. It is not pointing at a number.', ['attention', 'Look where it points'], ['courage', 'Open the fuse box'],
      'At the third lamp from the bridge. There is a wire down its side that no electrician put there. You remember the lamp.', 'Inside, in rows, small as fuses, people are standing in line. One of them looks up at the light.'),
    fail: b('The lamps lean in. They are only curious, but there are so many of them, and they are so bright.', ['composure', 'Shade your eyes and walk'], ['courage', 'Hit the switch again'],
      'One by one they lose interest, and go back to moths.', 'For one second there is no light in the whole town, and everybody is one place further on when it comes back.'),
  },
  'neck-of-land': {
    pass: b('The middle is narrower than you thought. Somebody has drawn a chalk line down it, and is still drawing, further on, in the dark.', ['attention', 'Follow the line'], ['courage', 'Call out to them'],
      'It goes round the old hall, twice, and stops at a door. You rub out the last metre with your boot.', 'The chalk stops. Then it starts again, coming back, a good deal faster.'),
    fail: b('Both lakes are too polite to say what is wrong. A little water has come up to each kerb, to ask.', ['composure', 'Apologise to both'], ['courage', 'Pick a side'],
      'They accept, one after the other, and draw back. There is a small fish on the kerb. You put it on the correct side.', 'You picked. You hear the other one take it personally, all along the shore.'),
  },
  'kings-charter': {
    pass: b('The newer seal has cracked, and something behind it is reading the charter from the inside.', ['attention', 'Read faster than it does'], ['courage', 'Press the seal down hard'],
      'You reach the last clause first. The town may not be sold while anyone in it is awake. You fold it up, wide awake.', 'It is warm under your thumb, and has a pulse, and now it has your thumbprint.'),
    fail: b('Round your boots the snow is laying itself out in streets, with little corners.', ['composure', 'Do not enter the town'], ['courage', 'Declare it unlawful'],
      'With nobody in it, it is only a pattern. The wind takes it by the third street.', 'A very small bell rings, and a very small mayor is sent for.'),
  },
  'drowned-man-sign': {
    pass: b('Paint is running down from his ticket hand. He is trying to turn the ticket over, and paint is slow.', ['composure', 'Wait for him'], ['courage', 'Reach up and help'],
      'It takes him until the last of the paint. On the back he has written: IT IS NOT THE ONE YOU THINK. LOOK LOWER.', 'He takes your wrist. It is only paint. It takes some time to get it to let go.'),
    fail: b('He is holding it out to you now, right to the edge of the board, and water is dripping from the frame.', ['composure', 'Shake your head, kindly'], ['courage', 'Turn him to the wall'],
      'He tries to look disappointed, but he was painted smiling, and he keeps the ticket.', 'The other side is painted too. It is the back of his head, and then it is not.'),
  },
  'cornelius-drift': {
    pass: b('The snowdrift, he says, has something to add. He puts his ear to it, and then, after some thought, offers you the place.', ['composure', 'Listen to the snowdrift'], ['attention', 'Watch Cornelius'],
      'It is a very small voice. It says how the last winter like this ended: somebody asked for the manager.', 'He is counting on his fingers, behind his back, and he has got to the hand he does not usually use.'),
    fail: b('Your feet have stopped complaining, which he says is the second sign. He is glad to tell you the first.', ['composure', 'Interrupt him politely'], ['courage', 'Walk, whatever your feet say'],
      'Nobody has interrupted him since 1998. He is delighted, and lends you a scarf.', 'Your feet stay for the rest of the lecture. The remainder of you waits.'),
  },
  'statue-counting': {
    pass: b('He looks down. Statues are not supposed to look down. He holds the propeller out, a little way, as if for an opinion.', ['composure', 'Say it is a fine propeller'], ['courage', 'Give it one turn'],
      'He is so pleased that he tells you the number he is afraid of. It is much lower than you thought.', 'It turns, and goes on turning, and his heels come up off the stone. You talk him down. It takes all you have.'),
    fail: b('The propeller has begun to turn, slowly, and every flake over the airfield has turned with it.', ['composure', 'Tell him it can wait'], ['courage', 'Stand in front of him'],
      'He thinks about it. He is very young, for bronze. He waits.', 'The wind goes through you, looking for the way up.'),
  },
  'runway-lights': {
    pass: b('One lamp, near the far end, is out of line with the rest. It is out of line by about one person.', ['attention', 'Pace out the distance'], ['courage', 'Stand in the gap'],
      'It is not a lamp. It is a lantern, set down in a hurry, with a glove beside it. The glove points off the runway: this way.', 'All the other lamps go green.'),
    fail: b('The first of them has followed you to the kerb, and stopped, and is waiting to be let across.', ['composure', 'Send it home'], ['courage', 'Step on the cable'],
      'It goes back slowly, looking round. The others make room for it in the line.', 'They go out. Overhead something large says: say again?'),
  },
  'department-queue': {
    pass: b('Out in the corridor there is one more chair, with a coat over it, and in the coat’s pocket something is ticking.', ['attention', 'Read the coat’s label'], ['courage', 'Reach into the pocket'],
      'The label has a name and a chair number, and the name is not on any list. Somebody got up and left. It can be done.', 'It is a small bell with a paper tongue. It rings, and forty people look at you hopefully.'),
    fail: b('The chair is exactly your height. All round the room they are moving their knees to let you by.', ['composure', 'Offer it to someone older'], ['courage', 'Turn the name plate over'],
      'An old man in sandals takes it with tears in his eyes. He has been standing since the spring of 1951.', 'On the other side is your name too, spelled better.'),
  },
  'tampella-breath': {
    pass: b('The scarf comes down over your shoulders as if it had been knitted for you, and there is something sewn in the hem.', ['attention', 'Unpick the hem'], ['courage', 'Wear it, and look up'],
      'A pay slip, folded small. On the back a workman has drawn what he saw in the flue, and crossed it out, and drawn it again.', 'From in here you can see what it was waving at. It was not you, and now it has seen you as well.'),
    fail: b('It has come down past the roofs. It has no face, but it has got the wave exactly right.', ['composure', 'Nod, as one does'], ['courage', 'Blow at it'],
      'It nods as well, and seems to feel that this settles it.', 'It breathes in. You had not thought of that.'),
  },
  'lending-library': {
    pass: b('While you hold it another name on the list goes faint. There is a pencil in the spine, for borrowers.', ['attention', 'Write the faint one in again'], ['courage', 'Write THE END'],
      'It holds. Somewhere on Hallituskatu a light goes on, and someone finds that they are thirsty, and alive.', 'The book is very polite about it. It turns the page, and writes: Part Two.'),
    fail: b('It is starting the next line. It has written “Then”, and is looking up at you for a hint.', ['composure', 'Shut it and wait'], ['courage', 'Dictate something nicer'],
      'It cannot write in the dark. In a while the pen can be heard being put down.', 'It takes it all down, and then adds: they said.'),
  },
  sunflower: {
    pass: b('Its neighbours are turning too, all over the allotment, dry heads creaking, to see who it was that understood.', ['composure', 'Bow to the row'], ['attention', 'Read the next one along'],
      'They bow back. A seed falls from each, and on the snow the seeds make an arrow.', 'The second one is a different sum. It has no answer, and it asks you.'),
    fail: b('The laugh is going round the garden from stalk to stalk, and each one tells it a little better.', ['composure', 'Laugh as well'], ['courage', 'Start again from one'],
      'It is not so funny once you join in. They shuffle, and look at the ground.', 'One, you say, and everything in the garden says: two.'),
  },
  'queue-rules': {
    pass: b('The rule you found is not quite dry. Whoever is writing them is just round the corner of the sign.', ['composure', 'Read it out, and thank them'], ['courage', 'Look round the corner'],
      'There is a pleased cough. A note is passed to you round the edge: the rule they are most afraid somebody will break.', 'There is no one there. The pencil goes on writing, and starts on a description of your coat.'),
    fail: b('The next line is being ruled, with a ruler, straight, with room for a punishment.', ['composure', 'Queue, for a moment'], ['courage', 'Lick your thumb and rub'],
      'You stand very correctly behind nobody. The line stays empty. It is hard to punish such good queueing.', 'It smudges into something that is still a word, and rather worse.'),
  },
  'bus-shelter': {
    pass: b('He has dropped the sticky note. It has stuck to the kerb, and it has more on it than a number.', ['attention', 'Read the note'], ['courage', 'Run after the bus'],
      'A list of stops. The one before the last is crossed out, and beside it: they get off here if you let them.', 'You catch it up at the lights. The one at the back window puts his palm against the glass. It leaves a mark on yours.'),
    fail: b('Something has stayed on the bus. You notice it when you try to remember what you had for breakfast.', ['attention', 'Go back over the day'], ['courage', 'Bang on the next bus’s door'],
      'Porridge. And then the rest of it comes trotting home, wagging.', 'The next one is the same bus. He has kept your seat warm.'),
  },
  'streetlight-hum': {
    pass: b('The next lamp has begun as well, a third higher. Between the two of them there is nearly a tune.', ['attention', 'Find the third note'], ['courage', 'Step from one to the next'],
      'The third is an ordinary lamp outside a shop. It lights the drain, and in the drain is a compass, for drawing hexagons.', 'It is a floor. It takes your weight, and then it takes note of it.'),
    fail: b('In here you cannot hear the street, or your boots, and the edges are getting taller.', ['composure', 'Hum, to have some company'], ['courage', 'Break one of the six'],
      'Two notes make a chord, and a chord has a door in it. You step out, still humming.', 'It becomes five-sided. That is not better. Something that was fitted in is not fitted in now.'),
  },
  'snow-angel': {
    pass: b('In the middle, where the heart would be, the snow is melted right through, and there is writing on the ground.', ['attention', 'Read it'], ['courage', 'Fill it in with snow'],
      'WE LAY DOWN TO REST A MINUTE. DO NOT. Eleven hands have signed.', 'It is grateful. You can tell because it lifts a little, to make it easier for you.'),
    fail: b('A little way on there is one more, half finished, with a gap in the row of arms about as wide as yours.', ['composure', 'Walk round it, widely'], ['courage', 'Kick snow over it'],
      'Nobody pulls at you. From behind there is only the sound of someone turning over in bed.', 'The gap closes on your boot, and holds it, sleepily. It takes a while to be let go.'),
  },
  'missing-poster': {
    pass: b('There is a second poster under the first, and a third under that. The whole post is made of posters.', ['attention', 'Peel back to the oldest'], ['courage', 'Write FOUND across it'],
      'The oldest has a photograph. Everyone in it is looking up but one, and that one is holding a door shut.', 'The post rings. All down the street the other posts begin to ring too.'),
    fail: b('It rings again. On the screen there is no number, only a place in the line, and it is getting shorter.', ['composure', 'Let it ring in the snow'], ['courage', 'Answer: wrong person'],
      'It melts a small telephone-shaped hole, and rings itself out at the bottom.', 'That is what they all say, says your own voice.'),
  },
  'frozen-pond-face': {
    pass: b('The lips have moved. It took all the time you were standing here, and it is only the first word.', ['composure', 'Wait for the second'], ['attention', 'Read them'],
      'WHEN. You write tonight’s date in the frost with a finger, and see it understand. It turns its ticket over: a street, a stair.', 'IS IT. You look away before the third, but you had already guessed it.'),
    fail: b('It knocks again, twice, the way you would at a neighbour’s, late, with something the matter.', ['composure', 'Tell it someone is coming'], ['courage', 'Knock back harder'],
      'It rests. Bubbles go up past the face, one by one, like a held breath let go.', 'A crack runs from your knuckles to the shore. It has been waiting for somebody strong.'),
  },
  'phone-box': {
    pass: b('It rings once more, quite softly. This time it is not the recording that is breathing.', ['composure', 'Let them speak first'], ['courage', 'Ask who else is on the line'],
      'A girl at an exchange that closed long ago. She reads you, very fast, the last number she was told to connect.', 'Everyone, she says. And you hear them, all along the wire, trying not to be heard.'),
    fail: b('The door has swung to behind you. The glass is fogging, and it is not your breath that is doing it.', ['composure', 'Put them on hold'], ['courage', 'Shoulder the door'],
      'It plays them the little tune. They have to wait. They are very good at it, and it opens the door for you.', 'It gives, all at once, on to a different street. It takes you a while to find yours.'),
  },
  'polar-thermos': {
    pass: b('The cup comes back up the line to you, and there is something in the bottom that is not tea.', ['attention', 'Tilt it to the light'], ['courage', 'Drink it down'],
      'A message, scratched in the enamel by somebody’s thumbnail: AT THE FRONT IT IS JUST A DESK.', 'It is hot, and salt, and it tells you how long each of them has stood here. You feel it in the knees.'),
    fail: b('You have the number now, and it has an echo. The one in front of you has turned round to say it with you.', ['composure', 'Talk about the tea'], ['courage', 'Count backwards'],
      'It is good tea, they agree. The number goes on down the line without you.', 'The whole queue takes one step back. There is somebody at the end of it who was not ready.'),
  },
  'reindeer-tracks': {
    pass: b('It is a bell, on a red strap, and it is ringing a little although you are holding it still.', ['attention', 'Turn, until it stops'], ['courage', 'Ring it properly'],
      'It is silent in only one direction. You note the direction. Nothing up there is listening from that side.', 'Far overhead another bell answers. Then a good many. They sound cold.'),
    fail: b('Your heels have left the ground. It is only a finger’s width, and it is very comfortable.', ['composure', 'Think of heavy things'], ['courage', 'Grab the nearest birch'],
      'A piano. The tax return. Your aunt. By the second aunt you are down.', 'You hold it, and for a time you and the birch are both unsure who is holding whom.'),
  },
  'tram-wires': {
    pass: b('They are going back, along the wires, to see what they missed. You have about as long as it takes to reach the depot.', ['attention', 'Learn the one before yours'], ['courage', 'Throw a snowball at the wire'],
      'It belongs to the house on the corner. You ring their bell and run, so that they will be awake for it.', 'The wire twangs. Every bell on the line has a turn at it, and then they know which street you are in.'),
    fail: b('It is a very courteous pause. A tram has stopped as well, with nothing on the front and the doors open.', ['composure', 'Wave it on'], ['courage', 'Ring its bell yourself'],
      'You are not waiting for this one, your hand says, and it goes, and takes the pause with it.', 'It thinks you are the conductor. It wants to know where to.'),
  },
  'southern-forms': {
    pass: b('The clerk, hanging by her shoes, asks whether you would mind taking something to the northern office. They never answer.', ['composure', 'Accept the envelope'], ['attention', 'Read the pile on the ceiling'],
      'It is a complaint about the noise. Inside is a plan of both offices, back to back, with one wall between them marked THIN.', 'They are all the same letter. The answer to each is stapled to it: SOON.'),
    fail: b('REASON, says the next form, and there is only one box, and it is the size of a person.', ['composure', 'Ask for form B'], ['courage', 'Turn it the other way up'],
      'There is no form B. She has to go and look, to be sure. You go as well, the other way.', 'Now you are the one on the ceiling. It is quite some time before anybody has a ladder.'),
  },
  'display-only': {
    pass: b('Behind the poster the wall is a different colour, and something has been using the back of it for notes.', ['attention', 'Lift one corner'], ['courage', 'Take it down'],
      'Opening dates for every town with a sky, in order. Yours is underlined. There is one before it that you could still telephone.', 'There was a hole in the wall. It was covering it. It was doing its best.'),
    fail: b('You are at a slight angle. So is the palm tree, now, and it is looking at you to see if it is right.', ['composure', 'Lean the other way'], ['courage', 'Kick the nail'],
      'You meet in the middle. The street clicks into place, and a coconut falls exactly where it should.', 'Everything is straight but you.'),
  },
  'philosopher-doubts': {
    pass: b('He has thought of a new one. He is moving up to make room for you on the bench.', ['composure', 'Sit, and hear it'], ['courage', 'Ask him one instead'],
      'If the queue ends, he says, what was it for? And he shows you a drawing, from memory, of the thing at the front.', 'He opens his mouth, and stops, and starts to go thin at the edges. You take the question back, quickly. It costs you.'),
    fail: b('You notice that you leave no prints in the snow by the bench. He has noticed as well, and is trying to be kind about it.', ['composure', 'Pinch yourself, in private'], ['courage', 'Push him off the bench'],
      'Ow, you say. I had not considered that, he says, and writes it down.', 'He sits in the snow and laughs until he cries. That proves one of us, he says. He will not say which.'),
  },
};
