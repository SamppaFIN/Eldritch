# BRDC-HAND-001 — Korttipelin runko: kortti, pakka ja reppu

| | |
|---|---|
| **Alue** | uusi `packages/core/src/cards/` + `rules/seasonFour.ts` (barrel, kuten `seasonThree.ts`) |
| **Vaihe** | 4 — Season 4: korttipeli (haara `season-4`) |
| **Effort** | M |
| **Riippuvuudet** | RULESET-001 |
| **Lähde** | `BRDC-S4-000` · issuet #7, #8, #9 |
| **Status** | `in-progress` — moottori 2026-12-01: `packages/core/src/cards/` (`tale.ts`, `adventurer.ts`, `pace.ts`); 2026-12-05 (v0.13.0) loppukortti omaan tiedostoon (`ending.ts`), 79 korttitestiä ja 18 clientin tarinatestiä; esikatselu `?s4` |

## 🔴 RED

Pelissä on pakkoja (`deck.ts`, maastokohtaamiset), noppatestit (`investigator.ts`), tilat
(`condition.ts`) ja Mythos (`doom.ts`). Pelaajalla ei kuitenkaan ole kortteja omaisuutena:
esinettä, taitoa tai loitsua ei voi saada, pitää eikä käyttää. Issue #9 vaatii, että jokaisella
kortilla on lore, ei pelkkä mekaaninen rivi.

## 🟢 GREEN

- [x] Säännöt: [`files/SEASON4-RULES.md`](../../files/SEASON4-RULES.md) §2–§5 (pelitestattu 2026-12-01)
- [~] Yksi `Card`-tyyppi jäi tekemättä: kortit ovat lajeittain omia tyyppejään (`EncounterCard`,
      `KeepCard`, `PreludeCard`, `MadnessCard`, `EpilogueCard`), dataa eivätkä funktioita. Alkuperäinen:
      `Card`: `kind: 'prelude' | 'scene' | 'item' | 'skill' | 'spell' | 'mythos' | 'horror' | 'madness' | 'epilogue'`, `id`, `name`,
      `lore: { origin, text }`, `cost?` (askelina, STEPCOIN-001), `effect` dataa eikä funktio
      (sama periaate kuin `MythosEffect`), `sanity?`, `insanity?`
- [x] Kohtauskortti noudattaa olemassa olevaa rakennetta (#7): kuvaus → 2–3 valintaa →
      noppatesti `investigator.ts`:n nopilla → seuraus läpäisystä tai hylkäyksestä. Ei uutta noppakoodia
- [x] Tarinan radat: Varjo (kynnys 6, sitten 7, 8…) ja Akti (johtolankoja 2, 3, 4, 4…);
      *Syvemmälle?*-painallus; armo kahden epäonnistumisen jälkeen (+1 noppa)
- [x] Reppu: esineet (2), taidot (4) ja loitsut (2); loitsun hinta paljastuu lausuttaessa
- [x] Nosto on deterministinen: hash(kauden siemen, päivä, h3, järjestysnumero). Ei
      `Math.random()`ia (`encounter.ts`:n sääntö 1)
- [x] Vitest: sama siemen → sama kortti; valinta ja nopat → oikea seuraus; reppu ei ylitä rajaa
- [ ] Jokainen tiedosto alle 400 rivin; `pnpm test && pnpm typecheck && pnpm lint:lines`

## Todennus

Vitest jokaiselle sääntöfunktiolle kiinteillä siemenillä.

## Ei tässä

Sisältö (`BRDC-LORE-001`), kortin ulkoasu (`BRDC-ART-009`), kävelyn tahdistus (`BRDC-FAST-001`).
