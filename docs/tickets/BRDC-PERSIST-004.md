# BRDC-PERSIST-004 — Uusi peli valikosta: kaikki alusta, asetukset säilyvät

| | |
|---|---|
| **Alue** | `features/hud/SettingsMenu.tsx`, `features/hud/Sanctum.tsx`, `packages/core/src/persist/save.ts` |
| **Effort** | S |
| **Lähde** | Infinite 2026-12-26 (puhe): *"uusi peli resetillä"*, vanhoja kävelyitä on monesta versiosta ja se on sekavaa · *"mä oon valinnut kerran Captain Jack Rourken, niin … en saa valita uudestaan"* |
| **Riippuvuudet** | — |
| **Status** | `done` 2026-12-26 — kentällä kokeilematta |

## 🔴 RED

Nollaus on olemassa, mutta piilossa: Settings → Advanced → *Delete progress*, listan viimeisenä.
Se poistaa myös asetukset (ääni, värinä, rauhallinen tahti) ja valitun kauden.

Hahmon voi valita vain tarinan alussa. Tarina päättyy vasta viidenteen hulluuteen, eikä se
tapahdu simuloinnissa juuri koskaan (BALANCE-001), joten valittu kävelijä on käytännössä pysyvä.
Koodissa ei ole lukkoa, joka estäisi saman hahmon valinnan uudestaan: puuttuu vain tie takaisin
valintaan.

## 🟢 GREEN

- [x] Settingsin pääsivulla on **New game**, yhdellä napautuksella valikosta
- [x] Varmistus kertoo, mikä poistuu (kävelijä, tarina, päiväkirja, paikat, kävellyt reitit, myös
      kausien 1–3 valtakunta tässä puhelimessa) ja mikä säilyy (asetukset)
- [x] Nollauksen jälkeen peli kysyy *Who walks tonight?*, ja jokaisen hahmon voi valita, myös äskeisen
- [x] Asetukset, valittu kausi ja testitila säilyvät
- [x] Korttikaudella Advancedissa ei ole toista samaa tekevää nappia

## Todennus

Vitest: `clearAll(keep)` jättää vain luetellut avaimet. e2e 360 px: pelaa kortti, New game, valitse
sama hahmo uudestaan.

## Toteutus

`clearAll(keep)` jättää luetellut avaimet ja estää kirjoitukset uudelleenlataukseen asti: muuten
GPS-paikannus voi tallentaa vanhan kävelijän takaisin. e2e: `season4-newgame.spec.ts` pelaa Rourkella
illan, aloittaa uuden pelin ja valitsee Rourken uudestaan.
