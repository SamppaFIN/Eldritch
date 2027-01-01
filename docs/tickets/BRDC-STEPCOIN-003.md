# BRDC-STEPCOIN-003 — Ota kortti askelilla, tarvittaessa lupausta vastaan

| | |
|---|---|
| **Alue** | `core/src/cards/credit.ts`, `features/tale/TakePromise.tsx`, `WalkBar.tsx`, `taleFlow.ts`, `features/hud/settings.ts` |
| **Effort** | S |
| **Lähde** | Infinite 2026-12-30: *"Voitko lisätä ota kortti sillä tavalla, että se maksaa aina 750 askelta. Ja jos menee miinukselle, niin käyttäjä sitten lupaa, että hän myöhemmin maksaa se askelilla."* ja *"nämä nyt on vielä testausta varten"* |
| **Riippuvuudet** | STEPCOIN-001, SIM-004 |
| **Status** | `done` 2026-12-30 — kentällä kokeilematta |

> Kytkin ja kävelypalkin nappi poistettiin 2027-01-01: kortti ostetaan Steps-ruudusta
> ([BRDC-STEPCOIN-004](BRDC-STEPCOIN-004.md)). Hinta ja velka ovat yhä tämän tiketin.

## 🔴 RED

Kortin saa oikealla kävelyllä vain odottamalla. Testitila antaa sen heti, mutta ilmaiseksi, ja vaihtaa
samalla luvun joka tarinassa.

## 🟢 GREEN

- [x] Kävelyllä painike *Take a card · 750 steps*: hinta on aina sama
- [x] Jos askeleet eivät riitä, peli kertoo puuttuvan määrän ja matkan ja pyytää lupauksen. Ennen lupausta
      ei veloiteta mitään
- [x] Velka näkyy miinuksena Steps-ruudussa ja kävelypalkissa, ja jokainen askel lyhentää sitä
- [x] Velkaisena ei voi ostaa muuta askelilla
- [x] Hinta peritään vain, kun kortti tulee
- [x] Oletuksena pois. Kytkin on Settingsissä ja tallentuu vain siihen puhelimeen

## Toteutus

Puhelinta ei tunnisteta IP-osoitteesta: se vaihtuu verkon mukana ja on usein yhteinen monelle. Kytkin
rajaa kokeilun samalla tavalla, eikä peli saa tietää pelaajasta mitään.

- Velalla ei ole ylärajaa.
- Velka on pelaajan lupaus, joten se siirtyy seuraavalle hahmolle. Uusi kausi ja uusi peli nollaavat sen.
- Välitapahtuman pieni askellahja lyhentää velkaa. Ennen korjausta se olisi nollannut sen.
- Testitila ja `?s4` antavat kortin yhä ilmaiseksi, paitsi kun tämä kytkin on päällä.
- Paikallaan otetulla kortilla Seuraaja saa kiinni aina, koska välimatkaa ei ole kävelty.
