# BRDC-LORE-001 — Lore-pankki: kortit, joilla on tarina

| | |
|---|---|
| **Alue** | `docs/backlog/cards-lore.md` (data) → myöhemmin `packages/core/src/cards/content/` |
| **Vaihe** | 4 — Season 4: korttipeli (haara `season-4`) |
| **Effort** | M |
| **Riippuvuudet** | kirjoitus: — · siirto koodiin: HAND-001 |
| **Lähde** | issue #9 (tupla #12) |
| **Status** | `in-progress` — 124 korttia koodissa 2026-12-01 (`packages/core/src/cards/content/`); koodi on nyt korttipankki, tämä tiedosto tarinaraamattu |

## 🔴 RED

Kortti ilman tarinaa on taulukon rivi. Issue #9: jokaisella esineellä, taidolla ja loitsulla
on taustatarina, alkuperä ja vaikutus mieleen; taidoilla ja loitsuilla oppimisen hinta ja
sivuvaikutukset. *"Lore ensin, mekaniikka sitten."*

`claude.md` §6 sääntö 6 sanoo, että backlog täyttää valmiin mekaniikan eikä ole ominaisuus.
Molemmat pätevät: lore kirjoitetaan ensin datana, ja peliin se menee vasta valmiiseen mekaniikkaan.

## 🟢 GREEN

- [ ] Ideapankki `docs/backlog/cards-lore.md`: kohtaukset fast modeen, esineet, taidot,
      loitsut, hulluuskortit, ankkureiden syvemmät tarinat, talvi ja revontulet
- [ ] Jokainen kortti: nimi, alkuperä, 2–4 lauseen lore, mekaaninen vaikutus ja vaikutus
      sanityyn tai insanityyn. Taidoilla ja loitsuilla lisäksi oppimisen hinta ja sivuvaikutus
- [~] Ensimmäinen erä (oletusmäärät): 25 kohtausta (5 per sävyvyöhyke, `BRDC-ROUTESEED-001`),
      12 esinettä, 8 taitoa, 8 loitsua, 6 hulluuskorttia ja yksi kortti per ankkuri.
      Tehty 2026-12-01: tarina (*The Call of the Aurora*, viisi lukua, hahmot), 5 esinäytöstä,
      10 kohtausta, 4 olentoa, 4 esinettä, 3 taitoa, 3 loitsua, 3 hulluutta, 5 ankkuria,
      2 loppukorttia. Sama päivä, Infinite: *"tärkeintä on että kortteja on paljon ja lore on
      yhdenmukainen"* → koodissa 30 kohtausta, 10 olentoa, 10 kauhua, 8 löytöä, 6 jäätynyttä
      ikkunaa, 17 esinettä, 10 taitoa, 12 loitsua, 8 esinäytöstä, 9 hulluutta, 4 loppua ja
      6 kutsumusta (`cards.test.ts` lukitsee määrät)
- [ ] Oppimiskerros (Infinite 2026-12-01: *"haluaisin oppia"*): jokaisella kortilla tosi asia
      tulospuolella, lähteen kanssa; fiktiota ei esitetä faktana. Lähteettömät listattu tiedoston lopussa
- [ ] Oma mytologia (`BRDC-S4-000` kohta 6): Lovecraftin julkaisemat olennot ja paikat sallittu;
      ei Fantasy Flightin hahmoja, nimiä eikä korttitekstejä
- [ ] Siirto koodiin vasta, kun `BRDC-HAND-001` on `done`; testi, että jokaisella kortilla on lore

## Todennus

Infinite lukee ensimmäisen erän ennen siirtoa koodiin.

## Ei tässä

Kortin ulkoasu (`BRDC-ART-009`).
