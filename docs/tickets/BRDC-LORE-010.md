# BRDC-LORE-010 — Päivät selviksi: luku, kävelypäivä ja sama tulos kaikkialla

| | |
|---|---|
| **Alue** | `core/src/cards/story.ts`, `ending.ts`, `hints.ts`, `features/tale/TaleSince.tsx`, `TalePrelude.tsx` |
| **Effort** | S–M |
| **Lähde** | Infinite 2026-12-26 (puhe): ei selvinnyt yhtään, *"miten noi päivät menee"* · play-test v0.42.0 (LORE-010 + FAST-006) |
| **Riippuvuudet** | SIM-004 |
| **Status** | `done` 2026-12-26 — kentällä kokeilematta |

## 🔴 RED

Viisi eri laskuria menee sekaisin, eikä mikään niistä kerro, mitä päivä tarkoittaa:

| Mitä | Milloin se liikkuu nyt |
|---|---|
| Luku 1–7 | joka tarinassa, vaikka samana iltana neljästi |
| Putki (●●○) | kävelypäivänä, yksi välipäivä sallittu |
| Mielen lepo | kalenteripäivänä, +3 |
| *wakes for good in N walks* | tarinoina, ei päivinä |
| *Last walk (2026-12-25)* | ISO-päivämäärä |

Epilogi sanoo *you won*, ja seuraava esiluku samasta illasta *you held* (`TaleSince.tsx`).

## 🟢 GREEN

- [x] Yksi sääntö: **yksi kävelypäivä = yksi luku**. Saman päivän toinen kävely jatkaa samaa lukua
- [x] Esiluku sanoo sen yhdellä rivillä: *Day 3 of 7 · one chapter a day. The next opens tomorrow.*
- [x] Laskurit puhuvat päivistä, eivät kävelyistä: *wakes in 4 days of walking*
- [x] *Yesterday*, *Today* tai viikonpäivä ISO-päivämäärän tilalla
- [x] Sama tulos epilogissa ja seuraavassa esiluvussa, samoilla sanoilla
- [x] Yön lepo kerrotaan esiluvussa, kun se antoi jotain: *The night gave back 3 Mind.*
- [x] Vanha tallennus aukeaa samaan lukuun, jossa se oli

## Toteutus

`openChapter` (`story.ts`) avaa luvun päivän ensimmäisellä kävelyllä. Loppuluku on ainoa poikkeus:
kun se on kerrottu, seuraava kierros saa alkaa samana päivänä. Putki siirtyi *More about tonight*
-taitteen taakse, koska kaksi seitsemän laskuria vierekkäin sekoitti.
