# BRDC-GROW-007 — Valittu taso näkyy heti, ei loppusivun takana

| | |
|---|---|
| **Alue** | `apps/game/src/features/tale/TaleLayer.tsx` |
| **Effort** | XS |
| **Lähde** | Pelitesti v0.44.0, löydös 3 |
| **Riippuvuudet** | GROW-001 |
| **Status** | `done` 2026-12-29 — kentällä kokeilematta |

## 🔴 RED

Kun kävelyn loppusivulla valitsee tason, *Level up* -kortti avautuu loppusivun taakse. Pelaaja näkee
sen vasta *Close*-napin jälkeen (5/5 kertaa), ja sivulla lukee yhä *A level is ready*.

## 🟢 GREEN

- [x] *Level up* näkyy heti valinnan jälkeen, ja *Onward* on painettavissa
- [x] Sen jälkeen palataan loppusivulle, eikä valittu taso enää odota
- [x] Selaintesti 360 ja 320 px:llä (`season4-night.spec.ts`)
