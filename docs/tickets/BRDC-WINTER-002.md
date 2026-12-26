# BRDC-WINTER-002 — Myrsky on vaikea, ei toivoton

| | |
|---|---|
| **Alue** | `core/src/cards/tale.ts` (`drawEncounter`), `winter.ts` |
| **Effort** | S |
| **Lähde** | play-test v0.42.0, löydös 4 |
| **Riippuvuudet** | STORY-011 |
| **Status** | `done` 2026-12-26 — kentällä kokeilematta |

## 🔴 RED

Lumimyrsky lisää yhden onnistumisen jokaiselle tielle. Kolmella kortilla kaikki tiet olivat
*needs help*, eli valinta oli kolmen huonon välillä. Se on epäreilua, ei vaikeaa.

## 🟢 GREEN

- [x] Myrskyssä jokaisella kortilla on vähintään yksi tie, jonka mahdollisuus on 30 % tai enemmän
- [x] Myrskyn siru sanoo, mitä se tekee tällä kortilla
- [x] Simuloitu: 0 toivotonta korttia 1 000 myrskyillassa

## Tulos

Yksi tie on **suoja**: yksi onnistuminen riittää ja siitä saa yhden johtolangan. Rohkea tie vaatii
yhden lisää, kauppa on ennallaan. `pnpm sim:tale`: 300 kävelijää, 21 iltaa, joka ilta myrsky, pelin oma moottori. Toivottomia
kortteja 0 (*toivoton* = millään tiellä ei ole 30 %:n mahdollisuutta). Harkitseva voittaa
myrskyillan 45-prosenttisesti ja tyynen illan 58-prosenttisesti.
