/**
 * What a card changed, added up (BRDC-UI2030-006): the rules tell every blow on its own line;
 * the card shows the sum — "−2 Mind · Shadow +1" — and keeps the lines behind What happened.
 *
 * Pure: reads the lines the rules wrote. `changes.test.ts` plays whole tales and holds the
 * sums to the state, so a new wording in the rules cannot quietly drop off the card.
 */
export interface Change {
  key: string;
  label: string;
  tone: 'good' | 'bad';
}

const n = (sign: string | undefined, digits: string): number => (sign === '−' ? -1 : 1) * Number(digits);
const signed = (v: number): string => `${v < 0 ? '−' : '+'}${Math.abs(v)}`;

/** Things that happen or do not: the first line that says so puts the chip up. */
const FLAGS: readonly (readonly [RegExp, string, 'good' | 'bad'])[] = [
  [/Shadow turns a page/, 'The Shadow turns', 'bad'],
  [/follows you/, 'Followed', 'bad'],
  [/outwalked the Follower|face the Follower|Follower is gone/, 'Follower gone', 'good'],
  [/horror card goes face down/, 'Horror +1', 'bad'],
  [/horror cards? (is washed|returned)/, 'Horror eased', 'good'],
  [/Mythos card, free|hands you a Mythos/, '+1 Mythos card', 'good'],
];

/** A line whose own words are the chip. */
const NAMED: readonly (readonly [RegExp, (m: RegExpExecArray) => string])[] = [
  [/madness \((.+)\)/, (m) => `Madness: ${m[1]}`],
  [/A wound: −1 die to (\w+)/, (m) => `Wound: −1 die, ${m[1]}`],
  [/it eats your (.+?)\. It leaves/, (m) => `Lost: ${m[1]}`],
  [/You throw (.+) in its way/, (m) => `Spent: ${m[1]}`],
  [/^Snowstorm: “(.+)” is shelter/, (m) => `Snowstorm · shelter: ${m[1]}`],
];

export function changesOf(events: readonly string[]): Change[] {
  let clues = 0, mind = 0, shadow = 0, steps = 0;
  const rest: Change[] = [];
  const put = (label: string, tone: 'good' | 'bad') => {
    if (!rest.some((c) => c.key === label)) rest.push({ key: label, label, tone });
  };
  for (const e of events) {
    // A finished act has its own gold line on the card; its story may use any of these words.
    if (/^Act \d+ complete/.test(e)) continue;
    for (const m of e.matchAll(/([+−])(\d+) clue/g)) clues += n(m[1], m[2]!);
    for (const m of e.matchAll(/([+−])(\d+) Mind\b/g)) mind += n(m[1], m[2]!);
    for (const m of e.matchAll(/\bMind \+(\d+)/g)) mind += Number(m[1]);
    for (const m of e.matchAll(/\bShadow ([+−])(\d+)/g)) shadow += n(m[1], m[2]!);
    for (const m of e.matchAll(/([+−])([\d,]+) steps/g)) steps += n(m[1], m[2]!.replace(/,/g, ''));
    for (const [re, label, tone] of FLAGS) if (re.test(e)) put(label, tone);
    for (const [re, label] of NAMED) {
      const m = re.exec(e);
      if (m) put(label(m), 'bad');
    }
  }
  return [
    ...(clues ? [{ key: 'clues', label: `${signed(clues)} clue${Math.abs(clues) === 1 ? '' : 's'}`, tone: clues > 0 ? 'good' as const : 'bad' as const }] : []),
    ...(mind ? [{ key: 'mind', label: `${signed(mind)} Mind`, tone: mind > 0 ? 'good' as const : 'bad' as const }] : []),
    ...(shadow ? [{ key: 'shadow', label: `Shadow ${signed(shadow)}`, tone: shadow > 0 ? 'bad' as const : 'good' as const }] : []),
    ...(steps ? [{ key: 'steps', label: `${steps < 0 ? '−' : '+'}${Math.abs(steps).toLocaleString('en-GB')} steps`, tone: steps < 0 ? 'bad' as const : 'good' as const }] : []),
    ...rest,
  ];
}
