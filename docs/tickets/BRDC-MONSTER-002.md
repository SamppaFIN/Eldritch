# BRDC-MONSTER-002 — Lisää hirviöitä

| | |
|---|---|
| **Alue** | `core/src/cards/content/foes.ts`, `ways.ts` |
| **Effort** | M |
| **Lähde** | Infinite 2026-12-26 (puhe): lisää hirviöitä ja lisää tarinoita |
| **Riippuvuudet** | BALANCE-001 |
| **Status** | `done` 2026-12-26 — kentällä kokeilematta |

## 🔴 RED

Pakassa on 15 hirviötä kolmessa tasossa ja kolme loppuhirviötä. Kahdeksan kortin illassa tulee
keskimäärin 1–2 hirviötä, joten viikossa ne on nähty.

## 🟢 GREEN

- [x] Kymmenen uutta hirviötä, joista jokainen muuttaa yhtä taistelun sääntöä
- [x] Oma mytologia: Tampere, talvi, jono, kirjasto, järvi. Ei lainattuja nimiä
- [x] Jokaisella kuva, tasot 1–3 tasaisesti, myös esineitä ja loitsuja vastaan
- [x] Vaikeus pysyy BALANCE-001:n rajoissa

## Tulos

Kymmenen hirviötä (`content/townfoes.ts`), ja jokainen muuttaa yhtä taistelun sääntöä (`foefx.ts`).
Sääntö lukee kortissa omassa kehyksessään, kun hirviö tulee.

| Taso | Hirviö | Sääntö |
|---|---|---|
| 1 | An Overdue Notice, Unfolding | isku kovenee joka kierroksella |
| 1 | The Icicle Chorister | kun pidät asemasi, sen isku murtuu sinuun: osuma |
| 1 | The Shy Thing From the Reading Room | hyökätään Huomiolla, ei Rohkeudella |
| 1 | The Toll Goose of the Bridge | isku vie 300 askelta Mielen sijaan |
| 2 | The Magnet That Left the Mill | esineistä ei saa noppia |
| 2 | The Conductor Who Hears Nothing | loitsut eivät tehoa |
| 2 | The Slush That Pulls Itself Together | kierros ilman osumaa parantaa sitä |
| 3 | The Last Tram, Which Does Not Stop | paikalla yhden kierroksen, johtolanka jokaisesta osumasta |
| 3 | The One Who Skates Below You | lyö takaisin yhtä kovaa kuin sinä |
| 3 | The Queue Itself | ei lyö, mutta Varjo liikkuu joka kierroksella |

Tasot jakautuvat 4 + 3 + 3. Kaksi vie voiman esineiltä tai loitsuilta. Jokaisella on oma kuva.
Vaikeus mitattiin koko kierroksen jälkeen, tulos on [BALANCE-001](BRDC-BALANCE-001.md):ssä.
