/**
 * What there is to know about each last monster, a layer at a time (Infinite 2026-12-11:
 * *"oma sivu, missä pikkuhiljaa paljastuu hirviön luonne, lore ja statsit"*). Lovecraft
 * underneath, a dry line on top.
 */
export interface NemesisLore {
  /** Before its name is known: a rumour. */
  whisper: string;
  /** Under the name, once it is known. */
  epithet: string;
  /** Its nature: chapter 4, or once met. */
  nature: string;
  /** How it ends: once met. */
  ending: string;
  /** Once beaten. */
  epitaph: string;
  /** How it comes when it wakes, in chapter 7: said once its nature is known (BRDC-STORY-006). */
  wakes: string;
}

/** Before its nature is known, every monster wakes the same way (BRDC-STORY-006). */
export const WAKES_UNKNOWN = 'Nobody living has seen it awake. The regulars say that when it wakes, the hall’s doors open from the inside, and the queue stops moving for everyone but you.';

/** What is at stake, the same for all three. */
export const WAKE_STAKES = 'Beat it, and its file is closed. Leave it standing, and the queue closes behind you: the clerk keeps your file open, and the seven chapters begin again, the Shadow a step sooner.';

export const NEMESIS_LORE: Readonly<Record<string, NemesisLore>> = {
  'boss-envoy': {
    whisper: 'Someone in the town is always a little ahead of you. The queue moves when he passes. Nobody can say what he looks like, and everybody tries.',
    epithet: 'Who walks faster than you without hurrying',
    nature: 'He is not the Shadow King. He is the King’s errand, sent ahead to measure the town for its new owner. He carries no luggage, because everything he needs is already here, waiting for him to point at it. Every face he wears belonged to somebody who once said yes to him.',
    ending: 'He changes his face between your blows, and every change costs you a hit. Strike before he changes: a hand that is quick and sure, many dice at once. He cannot be outwalked, only met.',
    epitaph: 'A coat on the snow, and then not even that. In the Department of Northern Lights a file is closed, and somebody in a very distant office makes a note to send someone better.',
    wakes: 'In the seventh chapter he steps out of the queue and meets you in the street, wearing a face you nearly know. He cannot be fled. Strike before he changes, or he changes before you strike.',
  },
  'boss-deep': {
    whisper: 'Fishermen at Härmälänranta have stopped cutting holes in the ice. They say the lake is listening for the right one.',
    epithet: 'Whose bed is under Pyhäjärvi',
    nature: 'It was here before the lake, and the lake was poured over it to keep it asleep. Every winter the ice is a lid; every spring it is lifted a little further. The water in your own body leans towards it, the way a compass leans north, and it knows your name because the lake does.',
    ending: 'Blows only bruise it: the deep closes every wound. It dies only by the rite — a Mythos card spent when the fight is done, burned on the ice. Carry one, or the steps to buy one, into the last chapter.',
    epitaph: 'The ice closes over the place where it was as if it had never broken. The fishermen are cutting holes again. One of them says the fish taste different now, better, and nobody asks him what he means.',
    wakes: 'In the seventh chapter the ice on Pyhäjärvi lifts like a lid, and a head the size of a jetty rises through the hole. Blows only bruise it. Only the rite ends it: a Mythos card, burned on the ice.',
  },
  'boss-dream': {
    whisper: 'People in this town wake tired. They say they dreamed of a door, and of a room behind it, and of someone sewing.',
    epithet: 'Who weaves the town in its sleep',
    nature: 'It lives in the rooms you dreamed and forgot, and it keeps every one of them. Each night it threads one more sleeper into its cloth, a stitch at a time, until the person who wakes up is mostly pattern. It is very patient, and it is nearly finished with this street.',
    ending: 'It is not fought with the fist. Every round it pulls you deeper, and Composure is how you wake: hold your ground, keep your head, let it tire of you. Courage only tangles the thread.',
    epitaph: 'You wake, and the door is a wall again. You remember every room, which is the price. On cold nights the town sleeps a little better, and so, eventually, do you.',
    wakes: 'In the seventh chapter there is a door in a house you have walked past a thousand times. Behind it every room is a dream you had, and in the last one something is sewing you in. Keep your head: Composure, not courage.',
  },
};
