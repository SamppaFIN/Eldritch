# BRDC-STATS-002 — Välitilastot päivien väliin

| | |
|---|---|
| **Alue** | `features/tale/days.ts` (uusi), `TaleDays.tsx` (uusi), `taleFlow.ts`, `TaleLayer.tsx`, `TaleSince.tsx`, `TalePrelude.tsx`, `core/src/cards/growth.ts` |
| **Effort** | S–M |
| **Lähde** | Infinite 2026-12-27: *"Tehdään välitilastot päivien väliin. Montako oot käynyt, päässyt läpi, mitä oot saanut?"* |
| **Riippuvuudet** | FAST-007 |
| **Status** | `done` 2026-12-27 — kentällä kokeilematta |

## 🔴 RED

Uusi päivä kertoo edellisestä yhden rivin: tuomion, kokemuksen ja saadut kortit. Missään ei näy,
montako korttia on kohdattu, montako testiä läpäisty tai mitä koko tarina on tähän mennessä antanut.
Päiväkirja tietää sen, mutta vain kortti kerrallaan.

## 🟢 GREEN

- [x] Uuden päivän ensimmäinen kävely avaa sivun *Between the days* ennen lukua
- [x] Edellinen päivä ja koko tarina vierekkäin: kohdatut kortit, läpäistyt testit, voitetut
  hirviöt, käydyt paikat, aktit, saadut kortit, kokemus
- [x] Eilisen saadut kortit nimeltä
- [x] Epilogi sanoo päivän kortit ja läpäistyt testit
- [x] Vanha tallennus saa päivänsä päiväkirjasta
- [x] Saman päivän jatkettu kävely on yksi päivä, ei kaksi; kortiton kävely ei avaa nollasivua
- [x] Luvun esiluku ei toista tervehdystä eikä eilistä sivun jälkeen
- [x] Eilisen saadut kortit näkyvät vierittämättä 320 ja 360 pikselin näytöillä
- [ ] Oikea kävely kahtena päivänä

## Toteutus

Rivi per kävelypäivä (`DayRow`) kirjoitetaan, kun kävely päättyy, sen omista päiväkirjan korteista.
Päiväkirja pitää vain 300 uusinta korttia, joten summat lasketaan riveistä. Aktit ja kokemus
koko tarinalta tulevat hahmolta itseltään (`xpInAll` laskee mukaan tasoihin käytetyn).
Ennen tätä versiota kävellyiltä päiviltä aktit ja kokemus tiedetään vain viimeisestä.
