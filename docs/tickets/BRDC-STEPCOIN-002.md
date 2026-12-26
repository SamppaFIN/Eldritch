# BRDC-STEPCOIN-002 — Askelkauppa: esineitä askelilla

| | |
|---|---|
| **Alue** | `core/src/cards/shop.ts` (uusi), `places.ts`, `features/tale/TaleShop.tsx` (uusi) |
| **Effort** | M |
| **Lähde** | Infinite 2026-12-26 (puhe): kauppa, jossa ostetaan esineitä askelilla |
| **Riippuvuudet** | HAND-002 |
| **Status** | `done` 2026-12-26 — kentällä kokeilematta |

## 🔴 RED

Kauppa on yksi satunnaisesti löytyvä paikka: *The Shop That Should Have Closed* ottaa 600 askelta
ja antaa yhden arvotun tavaran. Pelaaja ei näe hyllyä eikä valitse. Muuten askeleet kuluvat vain
Mythos-korttiin (750), joten ne kertyvät käyttämättöminä.

## 🟢 GREEN

- [x] Kaupassa on hylly: neljä tavaraa, joilla on nimi, vaikutus ja hinta. Hylly vaihtuu joka päivä
- [x] Kauppaan pääsee aina Places-välilehdeltä; kartalta löydetyssä kaupassa on parempi hylly
- [x] Hinta vastaa kävelyä: halpa noin 1 km, kallis noin 3 km
- [x] Ostos menee mukaan tai kotiin (HAND-002)
- [x] Liian kallis tavara kertoo, montako askelta puuttuu
- [x] Testitilassa ostaminen toimii samoin, eikä askelia anneta ilmaiseksi

## Tulos

| Tavara | Askelia | Kävelyä noin |
|---|---:|---:|
| taito, keitto (Mieli +3) | 1 300 | 1 km |
| loitsu | 2 600 | 2 km |
| esine, kynttilä | 3 900 | 3 km |

Takahylly on viidenneksen halvempi. Vajaa ostos kertoo puuttuvat askeleet ja matkan, esimerkiksi
*2,400 steps short · about 1.8 km*. Testitila käyttää samaa ostoa eikä anna askelia.
