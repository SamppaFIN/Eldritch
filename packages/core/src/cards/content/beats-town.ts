/** The second beats of the fifteen town scenes (`townscenes.ts`, BRDC-LORE-011). */
import { b, type Beats } from './beat.js';

export const TOWN_BEATS: Readonly<Record<string, Beats>> = {
  'open-umbrella': {
    pass: b('The last name on the list is smudged. The rain missed it by a hair, and the ring of wet snow is closing in.', ['attention', 'Copy the names'], ['courage', 'Hold the umbrella for it'],
      'The smudge is a street and an hour. You fold the list back under, and the umbrella dips to you.', 'The rain goes up, all at once, and takes the ink with it.'),
    fail: b('It leans toward you, politely, the way a tall person leans to hear.', ['composure', 'Tell it you have a hat'], ['courage', 'Fold it by the handle'],
      'It considers the hat, and finds it acceptable.', 'It closes. You are inside. It is raining in there, and has been since autumn.'),
  },
  'night-bakery': {
    pass: b('Inside the bun is a slip of paper, like a fortune, and the oven door is opening by itself.', ['composure', 'Eat round the paper'], ['courage', 'Look in the oven'],
      'It says: WE START EARLIER EVERY NIGHT. THEY WANT BREAD FOR THE WAITING ROOM.', 'It is not an oven. It is a corridor, and something in it is nearly done.'),
    fail: b('They hold the breath. The whole bakery is waiting to see what you do with your hands.', ['composure', 'Put them in your pockets'], ['courage', 'Clap, once'],
      'They breathe out. Flour settles on everything, and on you, kindly.', 'They breathe out your name, and it smells of cardamom.'),
  },
  'second-plough': {
    pass: b('The extra prints cross the road, stop at a wall, and go on at the same height, on the bricks.', ['attention', 'See where they turn'], ['courage', 'Put your boot in one'],
      'They turn in at a window on the second floor. The curtain is still swinging.', 'It fits. That was the trouble with it.'),
    fail: b('The prints it gave you go round the corner. You can hear them being walked in.', ['attention', 'Sweep one away'], ['courage', 'Walk them backwards'],
      'With one gone the rest do not add up, and the walker stops, puzzled.', 'You meet yourself at the corner. One of you nods.'),
  },
  'fish-appointment': {
    pass: b('The clock in the hall strikes. The pike slides off the ice, very dignified, and looks at the handle of the door.', ['composure', 'Hold the door for it'], ['attention', 'Watch who comes for it'],
      'A clerk in rubber boots signs for it. You read the form upside down before he folds it.', 'It goes past you without a word. On the wet floor behind it are footprints.'),
    fail: b('Now that you have spoken, it expects you to keep up the conversation.', ['composure', 'Mention the weather'], ['courage', 'Ask it what it wants'],
      'It has nothing to say about weather. You part as acquaintances.', 'It tells you. It takes eleven minutes, and you feel every one of them.'),
  },
  'empty-swing': {
    pass: b('Something has been scratched into the seat with a small stone: rows of short lines, in fives.', ['attention', 'Count the fives'], ['courage', 'Sit down on it'],
      'One line for each night, and tonight already has its line. The last five are in your handwriting’s shape, but smaller.', 'Two small hands push you, very hard, and very glad to have someone.'),
    fail: b('Now both are going, out of step, and the roundabout has begun to think about it.', ['composure', 'Walk between them'], ['attention', 'Find their rhythm'],
      'You pass through on the beat. Behind you they slow down, like children called to supper.', 'You mistime it. Something laughs, delighted, and wants to go again.'),
  },
  'one-more-step': {
    pass: b('The drawer has a brass handle and slides a little way out on its own, like a tongue.', ['attention', 'Read what is inside'], ['courage', 'Pull it right out'],
      'Tickets, one for each house on the ridge. Yours is not among them. The next bundle is marked “Rest of town”.', 'It has no back. Your arm goes in to the shoulder, and is shaken, politely.'),
    fail: b('Below you the lamps of the town are smaller than they ought to be. Someone is coming up, counting aloud.', ['composure', 'Sit and let them pass'], ['courage', 'Count louder'],
      'They pass, nod, and go up through the top step into the dark, still counting.', 'They lose count, look up, and begin again from you.'),
  },
  'public-steam': {
    pass: b('It goes on talking, comfortably, the way people do in the dark. It is about to say what they are all in there for.', ['composure', 'Lean on the wall and listen'], ['courage', 'Ask how long they have waited'],
      'They came in to get warm before their number was called. That was in 1931. It was called an hour ago.', 'There is a long hiss. We do not talk about that, it says, and the wall is suddenly cold.'),
    fail: b('Under your name the steam is adding a line. It looks like a time.', ['composure', 'Blow it away'], ['courage', 'Write a different time'],
      'The letters thin and go. Someone inside says: pity, we had the towel ready.', 'The ink of a warm breath does not rub out. You will be expected.'),
  },
  'upstairs-choir': {
    pass: b('One set of footsteps does not go home. It comes down stairs that are not there, to the inside of the front door.', ['attention', 'Listen at the letter slot'], ['courage', 'Say good evening'],
      'She sings you one line through the slot, low and quick: the name of the hymn they are not allowed to finish.', 'Good evening, says the door. It has a lovely alto.'),
    fail: b('The held note has got into the lamp posts. All along the street the glass is trembling.', ['composure', 'Hum a different tune'], ['courage', 'Shout: from the top!'],
      'They stop, shuffle paper, and start arguing about the tempo. You are forgotten.', 'They take it from the top. You find that you know the words.'),
  },
  'lead-no-dog': {
    pass: b('The lead pulls. It has found something under the hedge, and is very proud of it.', ['attention', 'See what it found'], ['courage', 'Take the lead a moment'],
      'A clerk’s shoe, still laced, still warm. It was chewed with real conviction.', 'It is stronger than it looks. You are walked twice round the block, and not by her.'),
    fail: b('She shortens the lead. The growl stays where it is.', ['composure', 'Look at the ground'], ['courage', 'Tell it to sit'],
      'After a while a cold nose touches your hand, and she breathes again.', 'It sits. It was only the first part of what it was going to do.'),
  },
  'answering-box': {
    pass: b('The envelope is thin, and there is a lamp just here. The box has stopped humming, to see what you will do.', ['attention', 'Hold it to the light'], ['courage', 'Send an answer'],
      'You read two words through the paper: “as agreed”. You have agreed to nothing, and now you can prove it.', 'You post a blank page. By the time you reach the corner the answer has come, and it is longer.'),
    fail: b('In your hand there is a pen you do not own, and it is still wet.', ['composure', 'Cap the pen'], ['courage', 'Cross out your name'],
      'The cap clicks, and somewhere a drawer shuts. Not signed, not valid.', 'Your name runs off the edge of the paper and in at the slot.'),
  },
  'summer-ferry': {
    pass: b('The seat has a brass plate. The mate polishes it with a sleeve, a little ashamed, so that you can see.', ['attention', 'Read the plate'], ['courage', 'Ask where she sails'],
      'It has a name, a date, and room for a second line. You know the name. You can warn them.', 'Straight down, he says, when the ice lets go. And he looks at the ice, and it creaks.'),
    fail: b('The gangway is moving, a hand’s width at a time, toward your feet.', ['composure', 'Say you get seasick'], ['courage', 'Kick it back'],
      'Everyone on deck nods in sympathy. The gangway goes back, embarrassed for you.', 'The bell rings twice. In the bar someone has poured you the usual.'),
  },
  'downward-telescope': {
    pass: b('The small figure lifts an arm and points, past you, at something over your shoulder.', ['composure', 'Point back at theirs'], ['courage', 'Turn round'],
      'They look, and duck, and wave their thanks. A moment later a slip of paper floats up out of the eyepiece.', 'There is nothing behind you. It was behind you until you turned.'),
    fail: b('The eyepiece is clearing. It is being wiped from the other side.', ['composure', 'Put the cap on'], ['attention', 'Turn the focus away'],
      'The cap goes on with a small click, and the hill is only a hill.', 'It comes into focus. It has very good eyesight, and now it has a favourite.'),
  },
  'allotment-light': {
    pass: b('It scratches again behind the glass: there is a second potato, and it is being quite particular about the spelling.', ['attention', 'Wait for the second one'], ['courage', 'Offer to help dig'],
      'A house number. It has dug its way under every street in town, and marked the ones where the floor is thin.', 'A spade is passed out to you, handle first. The handle is wet, and the hole is already your size.'),
    fail: b('The snow between two rows is rising in a line, like a mole with somewhere to be.', ['attention', 'Stand on the path'], ['courage', 'Stamp three times'],
      'It cannot do paving. It goes round and round you, grumbling, and home.', 'It stamps back, three times, from exactly under your heels.'),
  },
  'slow-clock': {
    pass: b('Before the snow quite moves again there is time for one thing.', ['attention', 'Look at the clock’s face'], ['courage', 'Look in the running man’s case'],
      'The hands had stopped at the hour the counter opens. Now you know the hour.', 'His case is full of minutes. Several get out, and they are yours.'),
    fail: b('Tick, says the other one, coming round the pigeon. Tick.', ['composure', 'Stand as still as the rest'], ['courage', 'Walk in time with them'],
      'They pass so close you feel the draught. Then the pigeon lands, and the square is full of ordinary people.', 'You are in step now. It takes three streets to stop.'),
  },
  'fence-mitten': {
    pass: b('The house has no lights on, and one small hand print on the inside of every window.', ['composure', 'Leave your own glove'], ['attention', 'Count the windows'],
      'A mitten on the last post opens. In it is a key with a paper tag, and the tag says: before Thursday.', 'One more than a moment ago. The newest print is large.'),
    fail: b('On the next post there is another, and on the next. They are passing something along behind you.', ['composure', 'Keep your hands in sight'], ['courage', 'Take one with you'],
      'Nothing to report, the last one signals, and they all sag, off duty.', 'It holds your hand all the way home. It has a very good grip.'),
  },
};
