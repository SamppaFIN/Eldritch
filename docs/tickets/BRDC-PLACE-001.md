# BRDC-PLACE-001 — Paikoissa on tekemistä

| | |
|---|---|
| **Alue** | `core/src/cards/places.ts`, `features/tale/TalePlaces.tsx` (uusi) |
| **Effort** | M |
| **Lähde** | Infinite 2026-12-26 (puhe): *"siellä ei ole hirveästi interaktioa"* · *"Places on your map. Siihen voisi jotain."* |
| **Riippuvuudet** | STEPCOIN-002 |
| **Status** | `todo` |

## 🔴 RED

Places-välilehti on pelkkä lista: *A Mythos Point · found 2026-12-25 · walk back to it*. Rivejä ei
voi napauttaa. Etäisyyttä ei näy, ellei repussa ole kompassia, eikä rivi kerro, mitä paikka antaa.
Kaupungin 19 kiinteää paikkaa eivät näy listassa lainkaan.

## 🟢 GREEN

- [ ] Jokainen paikka on kortti: mitä se antaa, kuinka kaukana, missä suunnassa, milloin seuraavan kerran
- [ ] **Show on the map** vie kartan paikan kohdalle
- [ ] Kun olet perillä, rivissä on teko: kauppaan sisään, lamppupylvään kortti, ikkunan sulkeminen
- [ ] Lista on järjestetty lähimmästä, ja kaupungin omat paikat ovat mukana kävelytavoitteina
- [ ] Tyhjä lista ehdottaa ensimmäistä kohdetta
