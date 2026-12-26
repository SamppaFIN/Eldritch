# BRDC-PLAT-002 — Kaudet 1–3 pois edestä

| | |
|---|---|
| **Alue** | `features/platform/SeasonPicker.tsx`, `core/src/platform/module.ts` |
| **Effort** | S |
| **Lähde** | Infinite 2026-12-26 (puhe): *"vois ehkä piilottaa noin seasonit 1-3 tai laittaa ei-aktiiviseksi"* |
| **Riippuvuudet** | BRDC-PLAT-001 |
| **Status** | `done` 2026-12-26 — kentällä kokeilematta |

## 🔴 RED

Settingsissä on neljä samanarvoista kausikorttia. Kaudet 1–3 ovat eri peli, ja yksi ohinapautus
lataa pelin uudelleen siihen.

## 🟢 GREEN

- [x] Settings ei näytä kausia 1–3 eikä kausivalintaa, kun pelataan livekautta
- [x] Laite, jolla on valittuna vanha kausi, näkee napin takaisin livekauteen eikä jää jumiin
- [x] Suora linkki `?season=1`…`3` toimii yhä: koodi ja tallennus säilyvät (S4-000: tauolla, ei poistettu)
