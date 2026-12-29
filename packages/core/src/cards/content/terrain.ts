/**
 * Which ground each deck card belongs to (BRDC-ROUTESEED-001).
 *
 * The hex under your feet weights the deck; it never replaces it. A card listed for the
 * ground you stand on is three times as likely as its neighbours of the same kind, so a
 * lakeside walk hears the Drowned Choir more often and a street walk meets more forms.
 * A card not listed here belongs everywhere equally.
 */
import type { TerrainKind } from '../../types/domain.js';

const WATER: readonly TerrainKind[] = ['lake', 'coast'];
const TOWN: readonly TerrainKind[] = ['settlement', 'market'];
const WILD: readonly TerrainKind[] = ['forest', 'hill', 'marsh', 'mountain'];
const OPEN: readonly TerrainKind[] = ['plain'];

export const TERRAIN_WEIGHT = 3;

export const CARD_TERRAIN: Readonly<Record<string, readonly TerrainKind[]>> = {
  // scenes
  'ticket-stub': [...OPEN, 'settlement'],
  terminal: [...OPEN, 'settlement'],
  'eighteen-metres': WATER,
  ridge: ['hill', 'forest'],
  paper: TOWN,
  factory: TOWN,
  'tako-mill': [...TOWN, ...WATER],
  'four-stations': WATER,
  'neck-of-land': WATER,
  'kings-charter': TOWN,
  'drowned-man-sign': ['settlement', 'coast'],
  'cornelius-drift': [...WILD, ...OPEN],
  'statue-counting': [...WATER, ...OPEN],
  'runway-lights': OPEN,
  'department-queue': TOWN,
  'tampella-breath': TOWN,
  'lending-library': TOWN,
  sunflower: [...OPEN, 'forest'],
  'queue-rules': TOWN,
  'bus-shelter': TOWN,
  'streetlight-hum': TOWN,
  'snow-angel': [...OPEN, 'forest'],
  'missing-poster': TOWN,
  'frozen-pond-face': ['lake', 'marsh'],
  'phone-box': TOWN,
  'polar-thermos': [...OPEN, 'mountain'],
  'reindeer-tracks': WILD,
  'tram-wires': TOWN,
  'southern-forms': TOWN,
  'display-only': ['coast', 'settlement'],
  'night-bakery': TOWN,
  'fish-appointment': TOWN,
  'one-more-step': ['hill', 'settlement'],
  'public-steam': TOWN,
  'upstairs-choir': TOWN,
  'answering-box': TOWN,
  'summer-ferry': WATER,
  'downward-telescope': ['hill', ...OPEN],
  'allotment-light': [...OPEN, 'forest'],
  'slow-clock': TOWN,
  'stiff-washing': [...TOWN, 'plain'],
  'unskied-track': [...WILD, ...OPEN],
  'last-calendar-door': TOWN,
  'ice-road-sign': [...WATER, 'marsh'],
  // monsters
  'pocket-glove': [...TOWN, 'coast'],
  'snow-lantern': [...WILD, ...OPEN],
  'grug-ice': WATER,
  stamp: TOWN,
  'ticket-machine': TOWN,
  'frost-clerk': TOWN,
  'airfield-gull': OPEN,
  'choir-hand': WATER,
  inkhound: TOWN,
  'overdue-notice': TOWN,
  'reading-room-thing': TOWN,
  'toll-goose': [...WATER, 'settlement'],
  'mill-magnet': TOWN,
  'deaf-conductor': TOWN,
  'last-tram': TOWN,
  'ice-double': [...WATER, 'marsh'],
  // horrors
  'choir-counts': WATER,
  'second-statue': WATER,
  'ledger-entry': WATER,
  'lake-breathes': WATER,
  'empty-coat': TOWN,
  'sky-blinks': [...OPEN, ...WILD],
  // finds
  'pawn-window': TOWN,
  'mill-locker': TOWN,
  'cornelius-gift': [...WILD, ...OPEN],
  'bench-parcel': [...OPEN, 'settlement'],
  // frozen windows
  'ice-door': WATER,
  'kiosk-otherside': TOWN,
};
