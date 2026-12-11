# BRDC-PLAT-001 — Moottorista alusta: kaudet moduuleina, valittavissa

| | |
|---|---|
| **Alue** | `packages/core/src/platform/`, `apps/game/src/features/platform/`, Keep, asetukset |
| **Vaihe** | Alusta |
| **Effort** | L (kolme vaihetta) |
| **Lähde** | Infinite 2026-12-11 (puhe): *"Tehdään tästä Eldritch-alustan heksageneraattorin moottorista platformi, minkä päälle voi rakentaa pelejä. Ja erotellaan eri seasonit, että ihmiset voivat testata näitä neljää eri seasonia … modulaarisesti … että tämän päälle voi rakentaa omia pelejä vaikka tekoälyllä."* Valinta: **A — yksi sovellus, valikko**. |
| **Status** | `paused` — vaihe 1 tehty v0.28.0; loput, kun Season 4 on valmis (Infinite 2026-12-11: *"Alusta tehdään kun season 4 on valmis"*) |

## 🔴 RED

Koodissa on kaksi sääntösettiä (`civ`, `cards`), ja live-kausi valitsee niistä toisen. Kausia
1–3 ei voi pelata erikseen: niiden ominaisuudet ovat kasautuneet samaan valtakuntaan, eikä
koodi tiedä, mikä osa kuului mihinkin kauteen. Uudelle pelille ei ole paikkaa eikä ohjetta.

## 🟢 GREEN

### Vaihe 1 (v0.28.0)
- [x] `GameModule`-sopimus ja rekisteri `MODULES` (S1–S4), ominaisuuslista `FEATURES`, `hasFeature`, `moduleFromQuery`, `playedModule` — testattu
- [x] Pelaajan valinta `es3:play-module`, linkki `?season=1…4`, valinta lataa pelin uudelleen
- [x] `useTaleOn` kunnioittaa valintaa; `usePlayedModule`, `useFeature`, `<On f>`
- [x] Valikkoon **Season**: neljä kautta ja "Back to the live season"
- [x] Keep: Charter, viikko, kansalaiset, temppelikoulut, masterworkit, portit, Doom, mysteerit, ambitio, suurhenkilöt ja Reckoning näkyvät vain kaudella, jolla ne olivat; Investigator- ja Season-välilehdet samoin
- [x] `docs/PLATFORM.md`: moottori, moduuli, uuden pelin askeleet ja valmis kehote tekoälylle

### Vaihe 2
- [ ] Kauden 3 järjestelmät Keepin ulkopuolella kauden mukaan: päivän Mythos, unet, kuu ja sää, terror, savupiiput, kauppareitit, Tavern, suzerain, Book That Came Back, Masks
- [ ] Kausien 1–3 tallennukset erilleen (oma prefiksi kaudelle) tai selkeä "sama valtakunta" -ilmoitus
- [ ] e2e: jokainen kausi aukeaa `?season=N` ja näyttää oman Keepinsä

### Vaihe 3
- [ ] `MapView` valitsee kerroksen rekisteristä (`ruleset → Layer`), ei `taleOn`-haarasta
- [ ] Esimerkkipeli (pieni, esim. "kävele kolme maamerkkiä") rakennettuna ohjeen mukaan — todiste, että alusta kantaa

## Oletukset (tarkista)
- Kausien rajat changelogista: S1 v0.1–0.6, S2 v0.7–0.9 (*Deep Awakens*), S3 v0.10–0.11, S4 v0.12–.
- Kausien 1 ja 3 nimet ovat työnimiä: *Awakening the Ground*, *The Keeper's Charter*. S4 *The Tale*.
- Kausi 1: valtaus, Works, tutkimus, ihmeet, temppelit, anomaliat. Kausi 2 lisää: kansalaiset, Lore, temppelikoulut, masterworkit, portit, Doom, Reckoning, investigator, Tavern.
