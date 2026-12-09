/**
 * Each card's picture (Claude Design board "Eldritch – käyttöliittymädesign 2026", boards
 * 9 and 10): every monster and the three last monsters have their own scene under the
 * aurora; every other card shows its kind's. Static SVG in public/art.
 */
const OWN: ReadonlySet<string> = new Set([
  'cultist-seven', 'hungry-ghoul', 'fog-gas', 'over-read-librarian', 'sleepless-guard', 'stamp', 'patient-one', 'ticket-machine',
  'queue-wraith', 'number-twin', 'inkhound', 'grug-ice', 'frost-clerk', 'airfield-gull', 'choir-hand', 'anchor-troll',
  'boss-envoy', 'boss-deep', 'boss-dream',
]);

const KINDS: ReadonlySet<string> = new Set(['scene', 'horror', 'find', 'gate', 'monster']);

export const artUrl = (name: string): string => `${import.meta.env.BASE_URL}art/${name}.svg`;

/** The picture for a card: its own, a landmark's, or its kind's. */
export function artFor(id: string, kind: string): string {
  if (OWN.has(id)) return artUrl(id);
  if (id.startsWith('anchor-')) return artUrl('landmark');
  return artUrl(KINDS.has(kind) && kind !== 'monster' ? kind : 'scene');
}
