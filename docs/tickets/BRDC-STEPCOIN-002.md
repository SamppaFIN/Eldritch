# BRDC-STEPCOIN-002 — Askelkauppa: esineitä askelilla

| | |
|---|---|
| **Alue** | `core/src/cards/shop.ts` (uusi), `places.ts`, `features/tale/TaleShop.tsx` (uusi) |
| **Effort** | M |
| **Lähde** | Infinite 2026-12-26 (puhe): kauppa, jossa ostetaan esineitä askelilla |
| **Riippuvuudet** | HAND-002 |
| **Status** | `todo` |

## 🔴 RED

Kauppa on yksi satunnaisesti löytyvä paikka: *The Shop That Should Have Closed* ottaa 600 askelta
ja antaa yhden arvotun tavaran. Pelaaja ei näe hyllyä eikä valitse. Muuten askeleet kuluvat vain
Mythos-korttiin (750), joten ne kertyvät käyttämättöminä.

## 🟢 GREEN

- [ ] Kaupassa on hylly: neljä tavaraa, joilla on nimi, vaikutus ja hinta. Hylly vaihtuu joka päivä
- [ ] Kauppaan pääsee aina Places-välilehdeltä; kartalta löydetyssä kaupassa on parempi hylly
- [ ] Hinta vastaa kävelyä: halpa noin 1 km, kallis noin 3 km
- [ ] Ostos menee mukaan tai kotiin (HAND-002)
- [ ] Liian kallis tavara kertoo, montako askelta puuttuu
- [ ] Testitilassa ostaminen toimii samoin, eikä askelia anneta ilmaiseksi
