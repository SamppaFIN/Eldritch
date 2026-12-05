# BRDC-ADVENTURER-001 — Seikkailijan luonti, mieli ja päivästä toiseen kulkeva reppu

| | |
|---|---|
| **Alue** | `packages/core/src/cards/adventurer.ts`, uusi `features/adventurer/`, HUD |
| **Vaihe** | 4 — Season 4: korttipeli (haara `season-4`) |
| **Effort** | M–L |
| **Riippuvuudet** | HAND-001 |
| **Lähde** | issue #8 (tupla #11) |
| **Status** | `in-progress` — kuusi kutsumusta 2026-12-01 (`cards/classes.ts`); 2026-12-05 (v0.13.0) tarinan loppu Chroniclesiin ja perintöesine (`cards/chronicle.ts`, `TaleSuccession`), reppu (`TalePack`) |

## 🔴 RED

Season 3:n tutkija valitaan neljästä valmiista (`INVEST-001`, `investigators.json`). Issue #8
haluaa oman seikkailijan: nimen ja kolme ominaisuutta. Sanity laskee, mutta mitään ei kasva
tilalle, eikä kerätty siirry seuraavaan päivään.

## 🟢 GREEN

- [x] Hahmoluonti ennen ensimmäistä kävelyä: nimi ja **kutsumus** (Infinite 2026-12-01:
      *"6 eri hahmoluokkaa"*). Kutsumus korvaa vapaan pistejaon: kukin on laillinen 6 pisteen
      jako kolmeen ominaisuuteen, **rohkeus**, **tarkkaavaisuus** ja **vakaus**, kukin 1–4.
      Jokaisella kyky, heikkous ja aloituskortti (Arkham-sarjan roolit omin nimin):

      | Kutsumus | Rohk/Tark/Vak | Kyky | Heikkous | Aloittaa |
      |---|---|---|---|---|
      | Kirjastonhoitaja | 1/4/1 | *Cross-Reference*: kerran kävelyllä epäonnistuneet tarkkaavaisuusnopat uudelleen | *Overdue*: Varjo alkaa 1:stä | Palautettu kirja |
      | Maanmittari | 2/3/1 | *Pace Count*: seuraaja jää 150 m:ssä (230) | *Measured Twice*: Akti 1 vaatii +1 johtolangan | Teodoliitti |
      | Satamatyöläinen | 4/1/1 | *Fair Day's Work*: +1 noppa olentoja vastaan | *Night Shift*: Mieli −1 | Sorkkarauta |
      | Meedio | 1/2/3 | *Second Sitting*: loitsut eivät ota hintaa | *Something Answered*: kauhukortit +1 menestys | Loitsu *Table-Rap* |
      | Yövartija | 2/2/2 | *Seen Worse*: kävelyn ensimmäinen isku menee ohi | *Day Sleeper*: lepo +2 (3) | Vartijan lyhty |
      | Salakuljettaja | 3/2/1 | *Deep Pockets*: syvemmälle meno ei maksa Mieltä | *Known to Management*: Varjon kynnys −1 | Väärennetty lippu |
- [x] Noppia = ominaisuus + 1, `investigator.ts`:n moottorilla (asteikko alkaa ykkösestä).
      Kohtauksen ensimmäinen valinta testaa kortin omaa ominaisuutta, muut ovat yhden
      menestyksen vaikeampia (pelitesti: muuten 4/1/1-hahmo jyräsi)
- [x] Mieli (sanity) = 6 + Vakaus. Nollassa: kauhukortti kuvapuoli alas, Mieli puoleen, kävely
      jatkuu. Enintään 2 kauhukorttia per kävely. **Kolme kauhukorttia kääntyy:** insanity +1
      ja yksi jää hulluuskortiksi (salainen tavoite tai pysyvä outous). Insanity 5 päättää
      tarinan Chroniclesiin; uusi seikkailija perii yhden esineen
      ([`SEASON4-RULES.md`](../../files/SEASON4-RULES.md) §4)
- [x] Päivästä toiseen: esineet, taidot ja loitsut säilyvät. Mieli palautuu yön yli +3,
      kauhu ja insanity eivät. XP-hinta 10, 16, 22… per ominaisuuspiste, katto 5
- [x] HUD näyttää sanityn ja insanityn omina mittareinaan, numerona ja tekstinä, ei pelkkänä värinä
      (Mind-laatta, Horror/Insanity aina näkyvissä; reppu näyttää koko hahmon, v0.13.0)
- [x] Vitest: pisteiden jako, kutsumukset, nopat, sanity → insanity, yön palautus
- [~] e2e: luonti ennen ensimmäistä peliä, reppu ja tarinan loppu perintöineen
      (`season4-tale.spec.ts`). Päivän vaihto kellon kelauksella vain Vitestissä (`tale.test.ts`)
- [ ] `pnpm test && pnpm typecheck && pnpm lint:lines`

## Todennus

Vitest säännöille; e2e 360 px:ssä; tallennus lisäävä (uusi avain), Season 3 -tallennus aukeaa.

## Ei tässä

Season 3:n neljä tutkijaa. Ne jäävät `civ`-säännöille (`BRDC-RULESET-001`).
