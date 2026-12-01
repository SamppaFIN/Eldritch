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
- [ ] Noppia = ominaisuus + 1, `investigator.ts`:n moottorilla (asteikko alkaa ykkösestä).
      Kohtauksen ensimmäinen valinta testaa kortin omaa ominaisuutta, muut ovat yhden
      menestyksen vaikeampia (pelitesti: muuten 4/1/1-hahmo jyräsi)
- [ ] Mieli (sanity) = 6 + Vakaus. Nollassa: kauhukortti kuvapuoli alas, Mieli puoleen, kävely
      jatkuu. Enintään 2 kauhukorttia per kävely. **Kolme kauhukorttia kääntyy:** insanity +1
      ja yksi jää hulluuskortiksi (salainen tavoite tai pysyvä outous). Insanity 5 päättää
      tarinan Chroniclesiin; uusi seikkailija perii yhden esineen
      ([`SEASON4-RULES.md`](../../files/SEASON4-RULES.md) §4)
- [ ] Päivästä toiseen: esineet, taidot ja loitsut säilyvät. Mieli palautuu yön yli +3,
      kauhu ja insanity eivät. XP-hinta 10, 16, 22… per ominaisuuspiste, katto 5
- [ ] HUD näyttää sanityn ja insanityn omina mittareinaan, numerona ja tekstinä, ei pelkkänä värinä
- [ ] Vitest: pisteiden jako, nopat, sanity → insanity, yön palautus
- [ ] e2e: luonti ennen ensimmäistä peliä; reppu säilyy päivän vaihtuessa kellon kelauksella
- [ ] `pnpm test && pnpm typecheck && pnpm lint:lines`

## Todennus

Vitest säännöille; e2e 360 px:ssä; tallennus lisäävä (uusi avain), Season 3 -tallennus aukeaa.

## Ei tässä

Season 3:n neljä tutkijaa. Ne jäävät `civ`-säännöille (`BRDC-RULESET-001`).
