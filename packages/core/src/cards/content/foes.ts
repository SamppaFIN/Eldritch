/**
 * The smaller monsters, with sarcastic names (Infinite 2026-12-05, "PIENEMMÄT HIRVIÖT").
 * Each has its numbers (`Foe`): might is the Mind a blow costs, toughness the hits to beat
 * it, tier when it starts turning up. The neighbour and the philosopher do not fight, so
 * one is a horror and the other a scene.
 */
import { card } from './build.js';
import type { EncounterCard } from '../types.js';

export const FOES: readonly EncounterCard[] = [
  card('monster', 'cultist-seven', 'any', 1, 'Cultist Number Seven',
    'He has a robe, a dagger and a ticket that says 7. He cannot count, so he has been seventh in the queue for eleven years, and he blames you.',
    [['courage', 'Knock the ticket out of his hand']],
    'He sits down in the snow to count his fingers. He gets to nine and stops, satisfied.',
    'He shouts for the others. Somewhere two streets away, a sixth and an eighth start running.',
    { foe: { might: 1, toughness: 2, tier: 1, special: 'calls-help' }, footnote: 'Strength 2, by his own count. His count is wrong.' }),
  card('monster', 'hungry-ghoul', 'any', 1, 'A Ghoul Hungrier Than You',
    'It is crouched behind the kiosk with a bin lid for a plate. It looks at you, then at your bag, then at you again, and wipes its mouth.',
    [['courage', 'Swing the bag at it']],
    'It runs off with the bin lid, offended.',
    'It follows you at a polite distance, chewing.',
    { foe: { might: 1, toughness: 2, tier: 1, special: 'eats-item' } }),
  card('monster', 'fog-gas', 'any', 1, 'Fog Gas (Technically Fog)',
    'A cloud comes down the street at walking pace, against the wind. It is cold, it is grey, it smells faintly of the lake, and it has opinions.',
    [['courage', 'Punch the fog']],
    'You punched the fog. The fog has moved on. Nobody saw. Probably.',
    'You are lost for a minute in your own street, which is worse than it sounds.',
    { foe: { might: 0, toughness: 1, tier: 1, special: 'mist' }, footnote: 'Management classifies it as weather. Weather classifies it as Management.' }),
  card('monster', 'over-read-librarian', 'any', 2, 'A Librarian Who Has Read Too Much',
    'She stands under a streetlight reading a book with no cover. She knows how this ends. She has read it. She would like to tell you, at length.',
    [['courage', 'Close the book on her fingers']],
    'She laughs at your victory, sarcastically, and goes back to page one.',
    'She tells you the ending. It is worse than you thought, and she is delighted.',
    { foe: { might: 1, toughness: 2, tier: 2, special: 'reads-on' } }),
  card('monster', 'sleepless-guard', 'any', 2, 'The Guard Who Never Sleeps',
    'A night guard with a torch and a ring of keys for doors that no longer exist. He has not slept since 1962, and he takes it out on everyone.',
    [['courage', 'Take his keys']],
    'He sits down on a step and, for the first time in sixty years, closes his eyes.',
    'His whistle goes off. Every dog on the street answers, and so does something else.',
    { foe: { might: 2, toughness: 3, tier: 2, special: 'wakes' }, footnote: 'Strength 3. He has had a lot of practice.' }),
  card('horror', 'neighbour-watching', 'any', 1, 'The Neighbour Who Just Watches',
    'Third floor, left window. He is always there. He does nothing. He only watches you go by, every time, and today he has a cup of coffee and nowhere to be.',
    [['composure', 'Wave at him'], ['courage', 'Ring his doorbell'], ['attention', 'Watch him back']],
    'He waves back. That is worse, somehow, but you keep your nerve.',
    'You walk faster. You can feel him finishing the coffee.'),
  card('scene', 'philosopher-doubts', 'any', 1, 'The Philosopher Who Questions Everything',
    'He sits on the bus-stop bench in a coat too thin for the season and asks whether you exist. He does not attack. He waits for an answer, and he has all night.',
    [['composure', 'Tell him you exist'], ['attention', 'Ask him how he knows he is asking']],
    'He thinks about it for a long time, then nods and lets you go, still not entirely convinced.',
    'You cannot answer. You lose a turn of your own life standing there, which he counts as a point.'),
];
