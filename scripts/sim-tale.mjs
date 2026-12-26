/**
 * How hard is Season 4? Whole campaigns, played by the game's own rules (BRDC-BALANCE-001).
 *
 *   pnpm sim:tale                 # 600 walkers a row, 8 cards an evening
 *   pnpm sim:tale --n=2000        # more walkers, steadier numbers
 *   pnpm sim:tale --cards=4,8,12  # shorter and longer walks
 *   pnpm sim:tale --callings      # a careful player with each calling
 *
 * The players and the counting are in `packages/core/src/sim/taleSim.ts`.
 */
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const arg = (name, fallback) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1] ?? fallback;
const walkers = Number(arg('n', 600));
const lengths = arg('cards', '8').split(',').map(Number);

const require = createRequire(new URL('../apps/game/package.json', import.meta.url));
const { createServer } = await import(pathToFileURL(require.resolve('vite')).href);
const server = await createServer({ configFile: false, root: new URL('..', import.meta.url).pathname, server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } });
const { simulate, line, HEAD } = await server.ssrLoadModule('/packages/core/src/sim/taleSim.ts');
const { CLASSES } = await server.ssrLoadModule('/packages/core/src/cards/classes.ts');

console.log(HEAD);
for (const cards of lengths) {
  if (process.argv.includes('--callings')) {
    for (const c of CLASSES) console.log(line(simulate({ who: 'careful', cards, walkers, cls: c.id })));
    continue;
  }
  for (const who of ['careful', 'sure', 'bold', 'random']) console.log(line(simulate({ who, cards, walkers })));
  console.log(line(simulate({ who: 'careful', cards, walkers, storm: true })));
}
await server.close();
