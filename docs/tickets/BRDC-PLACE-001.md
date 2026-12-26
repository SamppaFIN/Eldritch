# BRDC-PLACE-001 — Paikoissa on tekemistä

| | |
|---|---|
| **Alue** | `core/src/cards/places.ts`, `features/tale/TalePlaces.tsx` (uusi) |
| **Effort** | M |
| **Lähde** | Infinite 2026-12-26 (puhe): *"siellä ei ole hirveästi interaktioa"* · *"Places on your map. Siihen voisi jotain."* |
| **Riippuvuudet** | STEPCOIN-002 |
| **Status** | `done` 2026-12-26 — kentällä kokeilematta |

## 🔴 RED

Places-välilehti on pelkkä lista: *A Mythos Point · found 2026-12-25 · walk back to it*. Rivejä ei
voi napauttaa. Etäisyyttä ei näy, ellei repussa ole kompassia, eikä rivi kerro, mitä paikka antaa.
Kaupungin 19 kiinteää paikkaa eivät näy listassa lainkaan.

## 🟢 GREEN

- [x] Jokainen paikka on kortti: mitä se antaa, kuinka kaukana, missä suunnassa, milloin seuraavan kerran
- [x] **Show on the map** vie kartan paikan kohdalle
- [x] Kun olet perillä, rivissä on teko: kauppaan sisään, lamppupylvään kortti, ikkunan sulkeminen
- [x] Lista on järjestetty lähimmästä, ja kaupungin omat paikat ovat mukana kävelytavoitteina
- [x] Tyhjä lista ehdottaa ensimmäistä kohdetta

## Tulos

Rivi kertoo paikan annin, etäisyyden ja ilmansuunnan. Perillä nappi antaa paikan kortin heti, ja sen
jälkeen rivillä lukee *again tomorrow*. Kauppaan mennään suoraan sisään ilman korttia. *Map* siirtää
kartan paikan kohdalle ja sulkee repun. Tekoon tarvitaan käynnissä oleva kävely.

Kotikompassi ei enää näytä suuntaa (kaikki näkevät sen), vaan löydetyt paikat vastaavat yhden
heksan kauempaa.

**Löytyi samalla:** kävelyllä löydetyt paikat eivät ole koskaan näkyneet kartalla. Ne lähetettiin
kerrokselle, joka piirtää vain vanhojen kausien kohteet ja suodatti muut pois. Nyt jokaisella on
tähti ja nimi, ja kartalle pyydetty paikka palaa isompana, kunnes kävelijä on perillä.
