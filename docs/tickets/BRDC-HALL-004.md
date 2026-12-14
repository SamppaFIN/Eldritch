# BRDC-HALL-004 — Season 4's Hall of Fame, shared through Cloudflare

Infinite 2026-12-14: *"Hall of fame ainakin kun seikkailu päättyy.. päivitä seasonin tulokset cloudflareen."*

## RED
1. When a story is told (insanity's end), the screen shows the Hall of Fame with the new story
   already standing in it, its renown and its place.
2. Every told story is sent to the Worker once (`POST /tales`); an offline walk retries on the
   next start. Demo walks are never sent.
3. The hall (`GET /tales?season=s4`) is every walker's, ranked by renown — an act 10, a tale 5,
   a level grown 15, a last monster beaten 60 — worked out on the Worker, never trusted from
   the client. Your own stories are marked and always shown, even offline.
4. Reachable any time from Character → *Hall of Fame ›*.

## GREEN
- `packages/core/src/cards/hall.ts` (+ test), exported alone as `@es3/core/hall` for the Worker.
- `apps/worker/src/tales.ts` (+ test), routed from `index.ts`.
- `apps/game/src/data/tales.ts`, `features/tale/useHall.ts`, `TaleHall.tsx`.

## Deploy
The Worker is deployed by hand: `cd apps/worker && npx wrangler deploy` (after `npx wrangler login`).
Until then the game shows your own stories with *the hall is out of reach*.
