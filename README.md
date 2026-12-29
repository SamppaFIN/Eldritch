# 👁️ Eldritch Sanctuary v3

**Walk in the real world. The ground you step on becomes yours, and something in the fog notices.**

A walking game for the phone with a Lovecraftian face. Your steps claim hexagons on a dark
map, and every few minutes the walk deals you a card: a scene, a horror, a find,
something with teeth. One walk is one evening's tale. Seven walking days make a story.

**[Play in the browser](https://samppafin.github.io/Eldritch/)** ·
**[Android app](https://github.com/SamppaFIN/Eldritch/releases/tag/apk-latest)** ·
no account, no sign-up

> **Status:** Season 4, version in [`package.json`](package.json), what changed in the game's
> own *What's new*. Played by a handful of testers in Härmälä, Tampere. What is done and what
> is next: [`docs/tickets/`](docs/tickets/).

---

## How it plays

**The ground**

| | |
|---|---|
| **Claim** | Step onto a hexagon (about 2 150 m²) that borders yours, and it is yours |
| **Take** | A rival's hexagon changes hands on the step too. Their Hearth and a standing Fortress do not |
| **Reinforce** | First pass on a new day: +25. Also there yesterday: +50. Cap 500 |
| **Decay** | 48 h grace, then −10 a day, then −25 a day after two weeks. At 0 the Void takes it back |

Reinforcement is **per calendar day**, not per visit: the game rewards a routine, not
grinding. Closing a loop to claim everything inside it still exists as a setting.

**The tale** (Season 4)

| | |
|---|---|
| **Cards** | The first after a minute and 50 m, then one for every 130 m and 2¾ minutes walked |
| **Choices** | Two or three ways through each card, each with its own odds, prize and price |
| **The race** | Clues finish acts. The Shadow turns against you. Whoever gets further wins the evening |
| **The story** | One chapter a walking day, seven chapters, a last monster at the end. Not everyone sees it |
| **Places** | The town's landmarks have cards of their own, and your walks mark new places on the map |
| **In the pocket** | Cards that fall due with the screen off stack up, and wait until you turn them over |

The deck remembers what you have met: a card comes back only when the rest of its kind has
come round. The rules in full: [`files/SEASON4-RULES.md`](files/SEASON4-RULES.md).

The landmarks stand in Härmälä and central Tampere for everyone this season. Elsewhere the
ground and the deck work, the landmarks do not.

---

## Installing it

- **Android:** download the APK from the [latest build](https://github.com/SamppaFIN/Eldritch/releases/tag/apk-latest).
  The app keeps following the walk with the screen locked, which a browser cannot do.
- **Anywhere else:** open the [web version](https://samppafin.github.io/Eldritch/) and add it to
  the home screen. Keep the screen on while you walk.

Your route stays on your device. What is shared — your hexagons, once you turn sharing on or join
a season, and the line a finished story leaves in the Hall of Fame — goes through one small
Cloudflare Worker (`apps/worker`). The game works without it.

---

## Running it

Node 22 and pnpm.

```bash
pnpm install
pnpm dev          # http://localhost:5173
```

```bash
pnpm test         # unit tests: the rules in packages/core, and the app's own logic
pnpm typecheck    # tsc -b, strict
pnpm lint:lines   # 400-line file limit
pnpm e2e          # Playwright; the 360px mobile project runs first
```

A ticket is done when all four are green **and** its GREEN checklist has been ticked
against an actual run.

```bash
pnpm sim:tale     # how hard the tale is, and how often a card comes twice: whole stories simulated
pnpm playtest     # play sessions in a browser, with pictures (.claude/agents/pelitestaaja.md)
```

A push to `main` publishes the web version and builds the Android app.

---

## Layout

```
apps/game/       React PWA, and the Android app around the same bundle (Capacitor, android/)
apps/worker/     Cloudflare Worker: the shared map, seasons, clans, the Hall of Fame
packages/core/   cards · geo · rules · sim · data · persist — pure TS, fully tested
packages/ui/     shared components + tokens.css (the one file for colours and sizes)
docs/tickets/    the implementation plan, one BRDC ticket per feature (in Finnish)
docs/backlog/    v2's content: fills finished mechanics, never a feature of its own
files/           strategy, Season 4's rules, play-test reports
claude.md        working rules, constants and design tokens: the source of truth
```

---

## Phases

| | | |
|---|---|---|
| **0–1** | Foundation, map, GPS, ley-line | Done |
| **2** | Claiming, decay, the Hearth, the shared map | Done; battery and screen-off measurements outdoors still open ([`BRDC-MOBILE-001`](docs/tickets/BRDC-MOBILE-001.md)) |
| **3** | Civilization: works, research, wonders, city states | Played in Seasons 1–3, paused in Season 4: the code and the saves stay |
| **4** | Season 4's card game, the Android app | **Now** |
| **5** | Supabase: accounts, chat | Not started |
| **6** | v2's lore: codex, quests, anchors | Partly back, as cards |

---

## Why a rewrite

v2 ([`SamppaFIN/EldrichHorror-v2`](https://github.com/SamppaFIN/EldrichHorror-v2)) built
43 systems in 16 days. The ideas were genuinely good — territory grown from step markers,
a codex that deepens as you meet a thing more often, a Pratchett-meets-Lovecraft quest.
The architecture did not survive the pace:

| | v2 | v3 |
|---|---|---|
| Script tags in one HTML file | 68 | 1 module |
| Largest file | 4 081 lines | 400-line limit, enforced in CI |
| Colours and sizes | 15 variables across 34 files | one token file, everything else reads it |
| Save versioning | none — a stale save produced a level-118 player | one namespace, one version |
| Verified test coverage | 0 % (a report was published with zero hits) | coverage comes from a real run |
| Runtime CDN dependencies | Leaflet, Socket.io, Google GSI | none |

[`ANALYSIS.md`](ANALYSIS.md) has the full measurement. Its value carries over as **data** —
constants, lore, mechanics — not as code.

---

## Design

Palette measured from v2 and expressed in OKLCH; typography from v1, self-hosted.
Contrast is measured, not assumed — the game is played outdoors in daylight, one-handed,
while walking.

Sacred geometry is **generated from its construction rules**, not drawn: Metatron's Cube
is the thirteen circles of the Fruit of Life with every centre joined to every other,
seventy-eight lines, all of them earned. All stroke, no fill, animated by
`stroke-dasharray`.

UI/UX follows [AI-Koulu](https://samppafin.github.io/AI-Koulu/ui-ux/): WCAG 2.2 AA as the
floor, 44 px targets, visible focus, `prefers-reduced-motion`, 200 % zoom without
horizontal scrolling.

---

MIT · built by Infinite
