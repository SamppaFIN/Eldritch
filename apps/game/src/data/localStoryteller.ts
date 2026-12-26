/**
 * A chronicle written on this device (BRDC-HALL-005).
 *
 * The Worker's AI needs a key and a network; `fallbackChronicle` needs neither but always
 * reads the same. This is the step between: a small language model that runs in the browser
 * through the engine all of Infinite's games share. It is downloaded only when the player
 * asks for it, and nothing about the kingdom leaves the phone.
 */
import type { HallOfFameEntry } from '@es3/core';

const ENGINE_URL = 'https://samppafin.github.io/RAGPlayground/moottori/kipina.js';

/** The part of the engine used here. */
interface Engine {
  load(o: { onProgress: (share: number) => void }): Promise<void>;
  chat(o: { system: string; user: string; maxTokens: number; temperature: number }): Promise<string>;
}

/** Megabytes the first use downloads; the button says so before anything is fetched. */
export const STORYTELLER_MB = 397;

let engine: Promise<Engine> | null = null;

function openEngine(): Promise<Engine> {
  engine ??= (import(/* @vite-ignore */ ENGINE_URL) as Promise<{ createEngine: () => Engine }>)
    .then((m) => m.createEngine())
    .catch((e: unknown) => {
      engine = null; // offline now is not offline for good
      throw e;
    });
  return engine;
}

const EXAMPLE_FACTS =
  'Kingdom: Mirefall. Ground held: 4 hectares, 3 provinces. People: 120. Wonders found: 0. Secret sites found: 1.';
const EXAMPLE_STORY =
  'Mirefall was never large. Three provinces, four hectares, and a hundred and twenty souls who learned to walk quietly. ' +
  'They found one secret site and did not speak of it again. When their ruler let go, the lines on the ground dimmed one by one, and the Void leaned in to read them.';

export function kingdomFacts(e: HallOfFameEntry): string {
  return (
    `Kingdom: ${e.name}. Ground held: ${(e.areaM2 / 10_000).toFixed(1)} hectares, ${e.provinces} provinces. ` +
    `People: ${e.population}. Wonders found: ${e.wonders}. Secret sites found: ${e.secretSites}.`
  );
}

/** Rejects when the engine or the model cannot be had; the caller keeps the story it has. */
export async function tellKingdomStory(
  entry: HallOfFameEntry,
  onProgress: (share: number) => void,
): Promise<string> {
  const e = await openEngine();
  await e.load({ onProgress });
  return e.chat({
    system:
      'You write short chronicles of fallen kingdoms for a cosmic-horror game: solemn, eerie, never gory. ' +
      'Three or four sentences. Use only the given facts and invent no names, battles or numbers.\n\n' +
      `Example facts: ${EXAMPLE_FACTS}\nExample chronicle: ${EXAMPLE_STORY}`,
    user: kingdomFacts(entry),
    maxTokens: 180,
    temperature: 0.8,
  });
}
