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

export type ClassId = 'librarian' | 'surveyor' | 'dockworker' | 'medium' | 'watchman' | 'smuggler';

export type AbilityId = 'cross-reference' | 'pace-count' | 'crowbar' | 'second-sitting' | 'seen-worse' | 'deep-pockets';
export type WeaknessId = 'overdue' | 'measured' | 'night-shift' | 'something-answered' | 'insomnia' | 'wanted';

export interface ClassDef {
  id: ClassId;
  name: string;
  /** The board-game role it plays, for the rules page — never shown as a brand. */
  role: 'seeker' | 'explorer' | 'guardian' | 'mystic' | 'survivor' | 'rogue';
  attrs: Record<Attribute, number>;
  /** A kept card the class starts with. */
  start: string;
  ability: { id: AbilityId; name: string; text: string };
  weakness: { id: WeaknessId; name: string; text: string };
  lore: string;
}

export const CLASSES: readonly ClassDef[] = [
  {
    id: 'librarian', name: 'The Librarian', role: 'seeker',
    attrs: { courage: 1, attention: 4, composure: 1 }, start: 'returned-book',
    ability: { id: 'cross-reference', name: 'Cross-Reference', text: 'Once a walk, roll every failed die of an Attention test again.' },
    weakness: { id: 'overdue', name: 'Overdue', text: 'A book is always overdue somewhere. Every tale starts with the Shadow at 1.' },
    lore: 'Agnes Lowe kept the Härmälä reading room for thirty years. You learned from her that the terrible thing is always in the footnote.',
  },
  {
    id: 'surveyor', name: 'The Surveyor', role: 'explorer',
    attrs: { courage: 2, attention: 3, composure: 1 }, start: 'theodolite',
    ability: { id: 'pace-count', name: 'Pace Count', text: 'You know your stride. A Follower falls behind after 150 m instead of 230.' },
    weakness: { id: 'measured', name: 'Measured Twice', text: 'You check everything. The first act of every tale needs one clue more.' },
    lore: 'Tobias Wren found the lake a metre wider every spring. You carry his measurements, and his doubts.',
  },
  {
    id: 'dockworker', name: 'The Dockworker', role: 'guardian',
    attrs: { courage: 4, attention: 1, composure: 1 }, start: 'crowbar',
    ability: { id: 'crowbar', name: 'Fair Day’s Work', text: 'Monsters are only cargo. +1 die against every monster.' },
    weakness: { id: 'night-shift', name: 'Night Shift', text: 'You have not slept properly since the crate answered back. Mind −1.' },
    lore: 'Mara Quill unloaded timber barges on Pyhäjärvi until a crate answered back. She kept the crowbar. So did you.',
  },
  {
    id: 'medium', name: 'The Medium', role: 'mystic',
    attrs: { courage: 1, attention: 2, composure: 3 }, start: 'table-rap',
    ability: { id: 'second-sitting', name: 'Second Sitting', text: 'The other side knows you. Your spells never take their price.' },
    weakness: { id: 'something-answered', name: 'Something Answered', text: 'It still listens. Horror cards need one success more.' },
    lore: 'Elias Dunmore faked every séance until the table rapped back. You were at that table. You heard it too.',
  },
  {
    id: 'watchman', name: 'The Night Watchman', role: 'survivor',
    attrs: { courage: 2, attention: 2, composure: 2 }, start: 'watchman-lantern',
    ability: { id: 'seen-worse', name: 'Seen Worse', text: 'Forty winters of night rounds. The first blow of every walk misses.' },
    weakness: { id: 'insomnia', name: 'Day Sleeper', text: 'You never sleep at night. The night’s rest gives back 2 Mind, not 3.' },
    lore: 'You walked the factory yards at night until the mills closed, and then kept walking them. Something has to.',
  },
  {
    id: 'smuggler', name: 'The Smuggler', role: 'rogue',
    attrs: { courage: 3, attention: 2, composure: 1 }, start: 'forged-ticket',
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
