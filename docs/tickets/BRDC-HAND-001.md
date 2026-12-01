# BRDC-HAND-001 — Korttipelin runko: kortti, pakka ja reppu

| | |
|---|---|
| **Alue** | uusi `packages/core/src/cards/` + `rules/seasonFour.ts` (barrel, kuten `seasonThree.ts`) |
| **Vaihe** | 4 — Season 4: korttipeli (haara `season-4`) |
| **Effort** | M |
| **Riippuvuudet** | RULESET-001 |
| **Lähde** | `BRDC-S4-000` · issuet #7, #8, #9 |
| **Status** | `todo` |

## 🔴 RED

Pelissä on pakkoja (`deck.ts`, maastokohtaamiset), noppatestit (`investigator.ts`), tilat
(`condition.ts`) ja Mythos (`doom.ts`). Pelaajalla ei kuitenkaan ole kortteja omaisuutena:
esinettä, taitoa tai loitsua ei voi saada, pitää eikä käyttää. Issue #9 vaatii, että jokaisella
kortilla on lore, ei pelkkä mekaaninen rivi.

## 🟢 GREEN

- [ ] `Card`: `kind: 'scene' | 'item' | 'skill' | 'spell' | 'mythos' | 'madness'`, `id`, `name`,
      `lore: { origin, text }`, `cost?` (askelina, STEPCOIN-001), `effect` dataa eikä funktio
      (sama periaate kuin `MythosEffect`), `sanity?`, `insanity?`
- [ ] Kohtauskortti noudattaa olemassa olevaa rakennetta (#7): kuvaus → 2–3 valintaa →
      noppatesti `investigator.ts`:n nopilla → seuraus läpäisystä tai hylkäyksestä. Ei uutta noppakoodia
- [ ] Reppu: esineet, taidot ja loitsut, raja 8 (oletus, Infinite säätää)
- [ ] Nosto on deterministinen: hash(kauden siemen, päivä, h3, järjestysnumero). Ei
      `Math.random()`ia (`encounter.ts`:n sääntö 1)
- [ ] Vitest: sama siemen → sama kortti; valinta ja nopat → oikea seuraus; reppu ei ylitä rajaa
- [ ] Jokainen tiedosto alle 400 rivin; `pnpm test && pnpm typecheck && pnpm lint:lines`

## Todennus

Vitest jokaiselle sääntöfunktiolle kiinteillä siemenillä.

## Ei tässä

Sisältö (`BRDC-LORE-001`), kortin ulkoasu (`BRDC-ART-009`), kävelyn tahdistus (`BRDC-FAST-001`).
