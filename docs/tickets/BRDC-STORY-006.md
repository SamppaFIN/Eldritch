# BRDC-STORY-006 — The walk opens with the story and the monster

Infinite 2026-12-14: *"Ja kävelyn aluksi esitellään tarina ja hirviö."* Also closes
BRDC-NEMESIS-002 (Sammon takomo 9: *If it wakes* on the monster's own page).

## RED — what must become true

1. Every walk's prelude opens with **the story**: one premise line for the season, and the road
   so far — the chapters already told, by title, and where tonight sits among the seven.
2. The prelude then shows **the monster**: its picture lit as far as it is known, its name (or
   *Something waits*), its rumour or epithet, **what happens if it wakes**, and how many walks
   until it does (*It wakes in chapter 7 · 3 walks from now* / *Tonight*).
3. *What happens if it wakes* is layered like the rest of its lore: before its nature is known,
   a shared line; once known, that monster's own way of coming. The stakes line is the same
   for all: unbeaten, the queue closes behind you and the seven chapters begin again.
4. Tapping the monster opens its own page; that page now has an **If it wakes** section.
5. Pure in `packages/core` (`walkIntro`), unit-tested; prelude stays one scroll on 320 × 568.

## GREEN

- `packages/core/src/cards/intro.ts` + `intro.test.ts`; `NemesisLore.wakes`.
- `TaleIntro.tsx` on the prelude; `TaleNemesis` *If it wakes*.
