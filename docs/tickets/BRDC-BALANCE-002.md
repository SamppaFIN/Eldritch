# BRDC-BALANCE-002 — Kaksi ensimmäistä lukua ovat lempeämpiä

| | |
|---|---|
| **Alue** | `core/src/cards/tale.ts` (`horrorCap`), `peril.ts`, `ending.ts`, `terms.ts`, `features/help/helpTale.ts` |
| **Effort** | S |
| **Lähde** | Pelitesti ja artikkeli 2026-12-28 (v0.43.1); Infinite 2026-12-28: *"Tehdään lempeämpi alku, joo, kyllä."* |
| **Riippuvuudet** | BALANCE-001 |
| **Status** | `done` 2026-12-28 — kentällä kokeilematta |

## 🔴 RED

Uuden kävelijän tarina saattoi päättyä jo kolmantena iltana, ennen kuin pelin rytmi on tuttu.
Mitattu pelin omalla koodilla v0.43.1:stä, 8 korttia illassa, 2 000 kävelijää. Osuus kävelijöistä, joiden tarina
oli ohi viimeistään kolmantena iltana:

| Pelaaja | v0.43.1 |
|---|---:|
| harkitseva | 6,2 % |
| aina varma tie | 6,3 % |
| aina rohkea tie | 43,8 % |
| arpoo | 36,0 % |

## 🟢 GREEN

- [x] Ensimmäisen kierroksen luvuissa 1 ja 2 yksi kävely antaa enintään yhden kauhukortin, ennen kaksi
- [x] Raja koskee kaikkea samaa: mielen murtumista, Varjon voittamaa iltaa, kortin varoitusta ja
  päättämisen hintaa
- [x] Kolmanteen iltaan mennessä yhdenkään kävelijän tarina ei pääty (0 % kaikilla neljällä)
- [x] Harkitseva pelaaja voittaa illoista saman verran kuin ennen (65,4 % → 65,9 %): kortit ja
  nopat eivät muutu
- [x] Luvusta 3 alkaen ja toisesta kierroksesta lähtien peli on yhtä vaikea kuin ennen
- [x] Ohje ja sanasto sanovat rajan
- [ ] Oikea kävely: kaksi ensimmäistä lukua uudella hahmolla

## Toteutus

`horrorCap(tale)` korvaa suorat viittaukset vakioon `HORROR_PER_TALE`. Se on 1, kun kierros on
ensimmäinen ja luku enintään `GENTLE_CHAPTERS` (2), muuten 2.
