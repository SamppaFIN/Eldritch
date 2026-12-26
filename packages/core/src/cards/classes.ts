/**
 * Six kinds of adventurer (BRDC-ADVENTURER-001, Infinite 2026-12-01: *"6 eri hahmoluokkaa"*).
 *
 * The roles of the Lovecraftian board games — guardian, seeker, rogue, mystic, survivor,
 * explorer — in this game's own people. Four are Season 3's investigators, now a
 * calling anyone can take up; the night watchman and the smuggler are new to Härmälä.
 * Each has a fixed build (six points), a starting card, one strength and one weakness,
 * all data: the engine reads the ids.
 */
import type { Attribute } from './types.js';

export type ClassId = 'librarian' | 'surveyor' | 'dockworker' | 'medium' | 'watchman' | 'smuggler' | 'doctor' | 'soldier' | 'occultist' | 'journalist';

export type AbilityId = 'cross-reference' | 'pace-count' | 'crowbar' | 'second-sitting' | 'seen-worse' | 'deep-pockets' | 'house-call' | 'second-take';
export type WeaknessId = 'overdue' | 'measured' | 'night-shift' | 'something-answered' | 'insomnia' | 'wanted';

export interface ClassDef {
  id: ClassId;
  name: string;
  /** The board-game role it plays, for the rules page — never shown as a brand. */
  role: 'seeker' | 'explorer' | 'guardian' | 'mystic' | 'survivor' | 'rogue';
  attrs: Record<Attribute, number>;
  /** How many cards they can have with them at first (`hand.ts`): big pockets, or a careful reader's few. */
  hand: number;
  /** A kept card the class starts with. */
  start: string;
  /** More starting cards, for a calling that carries more (the occultist's three spells). */
  alsoStart?: readonly string[];
  ability: { id: AbilityId; name: string; text: string };
  weakness: { id: WeaknessId; name: string; text: string };
  lore: string;
}

export const CLASSES: readonly ClassDef[] = [
  // The design plan's four investigators (Infinite 2026-12-05, "PELAAJAT"), first in the list.
  {
    id: 'doctor', name: 'Dr. Elena Marsh', role: 'survivor',
    attrs: { courage: 1, attention: 2, composure: 3 }, hand: 6, start: 'medical-bag',
    ability: { id: 'house-call', name: 'House Call', text: 'You tend yourself as you go: every fourth card, Mind +1. And you see one hex further.' },
    weakness: { id: 'measured', name: 'Bedside Manner', text: 'You stop for everyone who is hurt. The first act of every tale needs one clue more.' },
    lore: 'A physician at the old Härmälä hospital, the night shift, the ward nobody asks about. You have seen what the fog does to people, and you have written it down in Latin so nobody else reads it.',
  },
  {
    id: 'soldier', name: 'Captain Jack Rourke', role: 'guardian',
    attrs: { courage: 4, attention: 1, composure: 1 }, hand: 7, start: 'soldiers-belt',
    ability: { id: 'crowbar', name: 'Soldier’s Drill', text: 'Every fight is a drill you have run before. +1 die against every monster.' },
    weakness: { id: 'night-shift', name: 'Shell Shock', text: 'The war comes back at night. Mind −1.' },
    lore: 'You came home from a war that nobody here talks about, and found the same thing waiting at the lake that you saw in the trenches. You keep your belt on.',
  },
  {
    id: 'occultist', name: 'Professor Ingrid Voss', role: 'mystic',
    attrs: { courage: 1, attention: 2, composure: 3 }, hand: 7, start: 'destroy-monster', alsoStart: ['reveal-area', 'heal-mind'],
    ability: { id: 'second-sitting', name: 'Three Grimoires', text: 'You begin with three spells, cast two a walk, and your spells never take their price.' },
    weakness: { id: 'something-answered', name: 'It Read Back', text: 'Something read you while you read it. Horror cards need one success more.' },
    lore: 'Dismissed from the university for a lecture nobody could remember attending. You kept the lecture notes. They have kept you.',
  },
  {
    id: 'journalist', name: 'Marcus Hale', role: 'seeker',
    attrs: { courage: 2, attention: 3, composure: 1 }, hand: 6, start: 'press-camera',
    ability: { id: 'second-take', name: 'Second Take', text: 'Once a walk, roll every failed die of a Composure test again. Each Mythos card you play also gives a clue.' },
    weakness: { id: 'wanted', name: 'On Deadline', text: 'The paper wants the story tonight. The Shadow turns one step sooner.' },
    lore: 'The Aamulehti night desk sent you to cover a burst water main. The water was running uphill. You took a picture. The picture is still developing.',
  },
  {
    id: 'librarian', name: 'The Librarian', role: 'seeker',
    attrs: { courage: 1, attention: 4, composure: 1 }, hand: 5, start: 'returned-book',
    ability: { id: 'cross-reference', name: 'Cross-Reference', text: 'Once a walk, roll every failed die of an Attention test again.' },
    weakness: { id: 'overdue', name: 'Overdue', text: 'A book is always overdue somewhere. Every tale starts with the Shadow at 1.' },
    lore: 'Agnes Lowe kept the Härmälä reading room for thirty years. You learned from her that the terrible thing is always in the footnote.',
  },
  {
    id: 'surveyor', name: 'The Surveyor', role: 'explorer',
    attrs: { courage: 2, attention: 3, composure: 1 }, hand: 6, start: 'theodolite',
    ability: { id: 'pace-count', name: 'Pace Count', text: 'You know your stride. A Follower falls behind after 150 m instead of 230.' },
    weakness: { id: 'measured', name: 'Measured Twice', text: 'You check everything. The first act of every tale needs one clue more.' },
    lore: 'Tobias Wren found the lake a metre wider every spring. You carry his measurements, and his doubts.',
  },
  {
    id: 'dockworker', name: 'The Dockworker', role: 'guardian',
    attrs: { courage: 4, attention: 1, composure: 1 }, hand: 7, start: 'crowbar',
    ability: { id: 'crowbar', name: 'Fair Day’s Work', text: 'Monsters are only cargo. +1 die against every monster.' },
    weakness: { id: 'night-shift', name: 'Night Shift', text: 'You have not slept properly since the crate answered back. Mind −1.' },
    lore: 'Mara Quill unloaded timber barges on Pyhäjärvi until a crate answered back. She kept the crowbar. So did you.',
  },
  {
    id: 'medium', name: 'The Medium', role: 'mystic',
    attrs: { courage: 1, attention: 2, composure: 3 }, hand: 5, start: 'table-rap',
    ability: { id: 'second-sitting', name: 'Second Sitting', text: 'The other side knows you. Your spells never take their price.' },
    weakness: { id: 'something-answered', name: 'Something Answered', text: 'It still listens. Horror cards need one success more.' },
    lore: 'Elias Dunmore faked every séance until the table rapped back. You were at that table. You heard it too.',
  },
  {
    id: 'watchman', name: 'The Night Watchman', role: 'survivor',
    attrs: { courage: 2, attention: 2, composure: 2 }, hand: 6, start: 'watchman-lantern',
    ability: { id: 'seen-worse', name: 'Seen Worse', text: 'Forty winters of night rounds. The first blow of every walk misses.' },
    weakness: { id: 'insomnia', name: 'Day Sleeper', text: 'You never sleep at night. The night’s rest gives back 1 Mind, not 2.' },
    lore: 'You walked the factory yards at night until the mills closed, and then kept walking them. Something has to.',
  },
  {
    id: 'smuggler', name: 'The Smuggler', role: 'rogue',
    attrs: { courage: 3, attention: 2, composure: 1 }, hand: 7, start: 'forged-ticket',
    ability: { id: 'deep-pockets', name: 'Deep Pockets', text: 'Going deeper never costs you Mind. You always have a way out.' },
    weakness: { id: 'wanted', name: 'Known to Management', text: 'Your name is on a list. The Shadow turns one step sooner.' },
    lore: 'You moved things across Pyhäjärvi that did not want to be moved. Now the Department of Northern Lights has your file.',
  },
];

export function classOf(id: ClassId): ClassDef {
  return CLASSES.find((c) => c.id === id) ?? CLASSES[0]!;
}

export const hasAbility = (cls: ClassId, id: AbilityId): boolean => classOf(cls).ability.id === id;
export const hasWeakness = (cls: ClassId, id: WeaknessId): boolean => classOf(cls).weakness.id === id;
