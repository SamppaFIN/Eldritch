/**
 * Each card's picture (Claude Design board "Eldritch – käyttöliittymädesign 2026", boards
 * 9 and 10): every monster and the three last monsters have their own scene under the
 * aurora, and so do the night's twenty cards; every other card shows its kind's. Static SVG in public/art.
 */
const OWN: ReadonlySet<string> = new Set([
  'cultist-seven', 'hungry-ghoul', 'fog-gas', 'over-read-librarian', 'sleepless-guard', 'stamp', 'patient-one', 'ticket-machine',
  'queue-wraith', 'number-twin', 'inkhound', 'grug-ice', 'frost-clerk', 'airfield-gull', 'choir-hand', 'anchor-troll',
  'overdue-notice', 'icicle-chorister', 'reading-room-thing', 'toll-goose', 'mill-magnet', 'deaf-conductor', 'slush-heap',
  'last-tram', 'ice-double', 'queue-itself',
  'boss-envoy', 'boss-deep', 'boss-dream',
  // The night's twenty (BRDC-LORE-012): every one its own, whatever its kind.
  'lost-minute', 'uncast-shadows', 'stiff-washing', 'unskied-track', 'last-calendar-door', 'ice-road-sign', 'street-forecast',
  'snow-on-one', 'stair-light', 'tonights-photograph', 'bottle-machine', 'square-revolving-door',
  'warm-grating', 'doing-well', 'puddle-card', 'chalk-arrows', 'lantern-on-nail', 'pocket-glove', 'after-you', 'snow-lantern',
]);

const KINDS: ReadonlySet<string> = new Set(['scene', 'horror', 'find', 'gate', 'monster', 'interlude']);

export const artUrl = (name: string): string => `${import.meta.env.BASE_URL}art/${name}.svg`;

/** Scenes have four places to be, picked by the card's id, so the same card always looks the same. */
const SCENES: readonly string[] = ['scene', 'scene-lake', 'scene-airfield', 'scene-street'];
const hash = (s: string): number => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

/** The picture for a card: its own, a landmark's, or its kind's. */
export function artFor(id: string, kind: string): string {
  if (OWN.has(id)) return artUrl(id);
  if (id.startsWith('anchor-')) return artUrl('landmark');
  if (kind === 'scene' || !KINDS.has(kind) || kind === 'monster') {
    const text = id.toLowerCase();
    if (/lake|ice|shore|pier|pond|water|deep|fish/.test(text)) return artUrl('scene-lake');
    if (/air|terminal|flight|gull|runway/.test(text)) return artUrl('scene-airfield');
    if (/book|librar|bench|queue|sign|number|ticket|street|lamp|statue|boy/.test(text)) return artUrl('scene-street');
    if (/neck|lakes|chimney|town|city/.test(text)) return artUrl('scene');
    return artUrl(SCENES[hash(id) % SCENES.length]!);
  }
  return artUrl(kind);
}
