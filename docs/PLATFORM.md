# The Eldritch platform: build a game on the walking engine

Eldritch Sanctuary is one engine and several games. The engine walks you: GPS, the trail, the
hex map and the save. A **game module** decides what the walk means. Seasons 1–4 are the
first four modules. This page tells a person — or an AI agent — how to add a fifth.

Ticket: `docs/tickets/BRDC-PLAT-001.md`.

## What the engine gives every game

| Part | Where | What you get |
|---|---|---|
| Position | `apps/game/src/features/trail/usePositionSource.ts`, `nativeGeo.ts` | Browser GPS, or background GPS in the Android app |
| The walk | `packages/core/src/geo/`, `features/trail/useTrail.ts` | Filtered trail points, distance, anti-cheat (accuracy, speed, interval) |
| Hexes | `h3-js`, `packages/core/src/geo/` | H3 cells at res 11 (ownership) and 6 (regions) |
| Terrain | `packages/core/src/rules/terrain*.ts` | Lake, coast, marsh, forest, street… per hex |
| The map | `features/map/MapCanvas.tsx` | MapLibre, dark basemap, hex layers, markers (`marks`) |
| Saving | `packages/core/src/persist/save.ts` | `load` / `saveNow` / `remove` under `es3:*` |
| Server | `GameRepository` (`packages/core/src/types`) | Mock (IndexedDB) or Supabase, one interface |
| Demo walk | `features/tale/demoWalk.ts`, `?s4=demo` | A recorded walk at ×4–×16 for testing |
| Android | `apps/game/android`, `.github/workflows/apk.yml` | Capacitor APK, background location, release `apk-latest` |

## What a game module is

`packages/core/src/platform/module.ts`:

```ts
interface GameModule {
  id: string;        // 's5' — saved as the pick, used in ?season=
  n: number;         // its number
  name: string;      // shown in Settings when it is not the live one
  tagline: string;   // one line under the name
  ruleset: Ruleset;  // which layer the app mounts: 'civ' (realm) or 'cards' (tale)
  played: string;    // small print: versions and dates
  features: readonly Feature[]; // what it switches on
}
```

The app asks `usePlayedModule()` which module is in play, and `useFeature('citizens')` (or
`<On f="citizens">…</On>`) whether a part of the screen belongs to it. Components never ask
for a season number.

A link picks a season: `?season=2`. Seasons 1–3 are at rest since 2026-12-26 (`BRDC-PLAT-002`):
Settings no longer offers them, but shows the way back to whoever is in one. Without a pick the
live season decides.

## Add a game, step by step

1. **Ticket.** `docs/tickets/BRDC-<AREA>-001.md`: RED is what must become true.
2. **Rules in core, pure.** A folder `packages/core/src/<game>/` with pure functions and a
   Vitest test for each. No React, no DOM, no network. `packages/core/src/cards/` is the
   model: `begin.ts` starts a session, `tale.ts` draws, `ending.ts` closes.
3. **Features.** Add your feature ids to `FEATURES` and your module to `MODULES`.
4. **Ruleset.** Reuse `'civ'` or `'cards'` if your game is one of those with different
   features. A wholly new game adds a ruleset value and a layer (next step).
5. **The layer.** `apps/game/src/features/<game>/<Game>Layer.tsx`, mounted by
   `app/MapView.tsx` when the module's ruleset is yours — as `TaleLayer` is for `'cards'`.
   It receives the walk (`distanceM`, `at`, `point`) and may hand the map `marks` and
   `questSites`.
6. **Save.** Your own keys under one prefix (`<game>-…`). Never write another game's keys.
7. **Prove it.** `pnpm test && pnpm typecheck && pnpm lint:lines`, then a 360 px e2e in
   `apps/game/e2e/`.

## Rules that hold for every game

- No file over 400 lines. Split; never raise the limit.
- Design tokens only (`packages/ui/src/styles/tokens.css`); touch targets 44 px.
- The server owns the truth for anything shared; a game may render optimistically.
- Ask before adding a dependency.

## Prompt for an AI agent

> Build a new game module for the Eldritch platform. Read `docs/PLATFORM.md` and
> `CLAUDE.md` first. The game: <one paragraph>. Put its rules in
> `packages/core/src/<game>/` as pure, tested functions, register it in
> `packages/core/src/platform/module.ts`, and mount its layer from `app/MapView.tsx`. Write
> the ticket first and run `pnpm test && pnpm typecheck && pnpm lint:lines` before you stop.

## What phase 1 does not do yet

- Seasons 1–3 share one realm save: switching between them shows the same kingdom with
  more or fewer parts. Season 4 has its own save.
- Seasons 1 and 2 hide their later parts in the Keep. Season 3's systems outside the Keep
  (the daily Mythos, dreams, moon and weather, terror, chimneys, trade routes) still show
  in Seasons 1 and 2. Phase 2 gates them.
- `MapView.tsx` still chooses between the two layers with `taleOn`. Phase 3 turns that into
  a lookup by ruleset, so a new game adds a line instead of a branch.
