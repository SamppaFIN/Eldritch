/**
 * Which cards belong together, by meaning (BRDC-STORY-015). For the writer, never for the game:
 *
 *   pnpm cards:pairs -- --rag ../RAGPlayground --model ~/embeddinggemma-300M-qat-Q4_0.gguf
 *
 * Every deck card's text gets a vector from EmbeddingGemma, run by the engine of Infinite's
 * RAGPlayground (`moottori/kipina.js`) in the Chromium of the e2e tests. What all cards share —
 * winter, night, unease — is taken away, and the closest pairs are listed. A pair with no line in
 * `packages/core/src/cards/content/threads.ts` is marked NEW: write one, or leave it out.
 */
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer as createHttp } from 'node:http';
import { createRequire } from 'node:module';
import { extname, join, normalize, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i < 0 ? fallback : process.argv[i + 1];
};
const RAG = resolve(arg('rag', '../RAGPlayground'));
const MODEL = arg('model');
/** How close two cards must be: about the best 2 % of all pairs. */
const MIN = Number(arg('min', '0.2'));
if (!MODEL || !existsSync(MODEL) || !existsSync(join(RAG, 'moottori/kipina.js'))) {
  console.error('Needs --rag <RAGPlayground folder> and --model <EmbeddingGemma .gguf file> (its address is in moottori/kipina.js).');
  process.exit(1);
}

const root = new URL('..', import.meta.url);
const require = createRequire(new URL('apps/game/package.json', root));
const { createServer } = await import(pathToFileURL(require.resolve('vite')).href);
const { chromium } = await import(pathToFileURL(createRequire(new URL('package.json', root)).resolve('@playwright/test')).href).then((m) => m.default ?? m);

const vite = await createServer({ configFile: false, root: root.pathname, server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } });
const { ENCOUNTERS } = await vite.ssrLoadModule('/packages/core/src/cards/content/encounters.ts');
const { LINKS } = await vite.ssrLoadModule('/packages/core/src/cards/content/threads.ts');

const TYPES = { '.js': 'text/javascript', '.wasm': 'application/wasm' };
const http = createHttp((req, res) => {
  const path = (req.url ?? '/').split('?')[0];
  const head = { 'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Embedder-Policy': 'require-corp', 'Content-Type': TYPES[extname(path)] ?? 'text/html' };
  if (path === '/') return void res.writeHead(200, head).end('<!doctype html><title>pairs</title>');
  const file = path === '/model.gguf' ? resolve(MODEL) : join(RAG, normalize(path));
  if (!existsSync(file)) return void res.writeHead(404, head).end();
  res.writeHead(200, { ...head, 'Content-Length': statSync(file).size });
  createReadStream(file).pipe(res);
});
await new Promise((ok) => http.listen(0, '127.0.0.1', ok));

const executablePath = process.env.CHROMIUM_PATH;
const browser = await chromium.launch({ args: ['--no-sandbox'], ...(executablePath ? { executablePath } : {}) });
try {
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${http.address().port}/`);
  const vectors = await page.evaluate(async (texts) => {
    const { createEngine } = await import('/moottori/kipina.js');
    const engine = createEngine({ model: 'embeddinggemma' });
    await engine.loadFile(new File([await (await fetch('/model.gguf')).blob()], 'model.gguf'));
    return engine.embed(texts);
  }, ENCOUNTERS.map((c) => `title: ${c.title} | text: ${c.text}`));

  const size = vectors[0].length;
  const shared = Array.from({ length: size }, (_, i) => vectors.reduce((sum, v) => sum + v[i], 0) / vectors.length);
  const own = vectors.map((v) => {
    const d = v.map((x, i) => x - shared[i]);
    const length = Math.hypot(...d);
    return d.map((x) => x / length);
  });
  const known = new Set(LINKS.map(([a, b]) => [a, b].sort().join('~')));
  const pairs = ENCOUNTERS.flatMap((a, i) => ENCOUNTERS.slice(i + 1).map((b, j) => ({ a, b, near: own[i].reduce((sum, x, k) => sum + x * own[i + 1 + j][k], 0) })))
    .filter((p) => p.near >= MIN).sort((x, y) => y.near - x.near);
  for (const { a, b, near } of pairs) console.log(`${near.toFixed(2)}  ${known.has([a.id, b.id].sort().join('~')) ? '   ' : 'NEW'}  ${a.id} ~ ${b.id}`);
  console.log(`${ENCOUNTERS.length} cards, ${pairs.length} pairs, ${LINKS.length} with a line.`);
} finally {
  await browser.close();
  http.close();
  await vite.close();
}
