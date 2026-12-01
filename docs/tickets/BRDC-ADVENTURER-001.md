# BRDC-ADVENTURER-001 — Seikkailijan luonti, mieli ja päivästä toiseen kulkeva reppu

| | |
|---|---|
| **Alue** | `packages/core/src/cards/adventurer.ts`, uusi `features/adventurer/`, HUD |
| **Vaihe** | 4 — Season 4: korttipeli (haara `season-4`) |
| **Effort** | M–L |
| **Riippuvuudet** | HAND-001 |
| **Lähde** | issue #8 (tupla #11) |
| **Status** | `todo` |

## 🔴 RED

Season 3:n tutkija valitaan neljästä valmiista (`INVEST-001`, `investigators.json`). Issue #8
haluaa oman seikkailijan: nimen ja kolme ominaisuutta. Sanity laskee, mutta mitään ei kasva
tilalle, eikä kerätty siirry seuraavaan päivään.

## 🟢 GREEN

- [ ] Hahmoluonti ennen ensimmäistä kävelyä: nimi ja 6 pistettä kolmeen ominaisuuteen,
      **rohkeus**, **tarkkaavaisuus** ja **vakaus**, kukin 1–4 (oletukset)
- [ ] Ominaisuus antaa noppia samalla kaavalla kuin `investigator.ts` (2 + arvo). Kohtauksen
      valinta kertoo, mitä ominaisuutta se testaa
- [ ] Sanity 0–10 laskee kohtauksista. Kun se putoaa nollaan: insanity +1, seikkailija saa
      hulluuskortin (pysyvä haitta, HAND-001 `madness`) ja sanity palautuu puoleen.
      Insanity 5 päättää seikkailijan tarinan Chroniclesiin (oletukset)
- [ ] Päivästä toiseen: esineet, taidot ja loitsut säilyvät. Sanity palautuu yön yli +2,
      insanity ei koskaan (oletukset)
- [ ] HUD näyttää sanityn ja insanityn omina mittareinaan, numerona ja tekstinä, ei pelkkänä värinä
- [ ] Vitest: pisteiden jako, nopat, sanity → insanity, yön palautus
- [ ] e2e: luonti ennen ensimmäistä peliä; reppu säilyy päivän vaihtuessa kellon kelauksella
- [ ] `pnpm test && pnpm typecheck && pnpm lint:lines`

## Todennus

Vitest säännöille; e2e 360 px:ssä; tallennus lisäävä (uusi avain), Season 3 -tallennus aukeaa.

## Ei tässä

Season 3:n neljä tutkijaa. Ne jäävät `civ`-säännöille (`BRDC-RULESET-001`).
