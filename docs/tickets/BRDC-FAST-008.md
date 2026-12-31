# BRDC-FAST-008 — Päivästä seuraavaan: unohtunut kävely päättyy yöhön

| | |
|---|---|
| **Alue** | `features/tale/taleFlow.ts` (`nightfall`), `useTale.ts`, `TaleEpilogue.tsx` (uusi), `TaleDays.tsx`, `WalkBar.tsx`, `core/src/cards/story.ts` |
| **Effort** | S–M |
| **Lähde** | Infinite 2026-12-31: *"mitä toi testmode tuossa nyt tarkoittaa? Mä en nyt pääse omasta mielestä eteenpäin, tai toi jotenkin ei transitio päivien välillä tuntunut luontevalta."* |
| **Riippuvuudet** | FAST-007, STATS-002, SIM-004 |
| **Status** | `done` 2026-12-31 — kentällä kokeilematta |

## 🔴 RED

Toistettu v0.47.0:lla selaimessa, akti 4, 2/5 johtolankaa:

| Mitä pelaaja tekee | Mitä tapahtui |
|---|---|
| Jättää kävelyn päättämättä ja avaa pelin seuraavana aamuna | luku 1 jatkuu, akti 4. Uusi päivä ei ala koskaan, eikä peli sano siitä mitään |
| Päättää sen kävelyn aamulla | *Tomorrow · Chapter 2*, vaikka luku 2 on jo auki |
| Päättää kävelyn testitilassa | sivu sulkeutuu kartalle, ja *Begin now* ei kerro, mikä alkaa |
| Lukee kytkimen *cards without walking* | ei selviä, että testitila myös vaihtaa päivän |

## 🟢 GREEN

- [x] Kävely, jota kukaan ei päätä, päättyy yöhön: uusi päivä ja kolme tuntia ilman askelta tai korttia
- [x] Aamulla näkyy eilisen loppu, ja siitä pääsee suoraan uuteen päivään: *Next day*
- [x] Kävely yli puolenyön on yhä yksi kävely, ja pöydällä oleva kortti pelataan ensin
- [x] Tarina, jossa ei tullut yhtään korttia, ei kulu: sama luku alkaa uudestaan
- [x] *Tomorrow* lukee vain, kun luku todella aukeaa huomenna
- [x] Kartan nappi nimeää luvun: *Begin Chapter 2*
- [x] Testitila: *free cards, every walk a new day*, ja nappi on *End the day*
- [ ] Oikea yö: jätä kävely päättämättä ja avaa peli aamulla

## Toteutus

`seenAt` muistaa, milloin pelaaja viimeksi käveli tai otti kortin. `nightfall` katsoo sitä, kun peli
avataan, kun siihen palataan, kerran minuutissa ja jokaisella sijainnilla.

Sivut ovat järjestyksessä eilisen loppu, luvut päivien välissä ja uusi luku. Kun ne luetaan peräkkäin, luvut ovat vain
keskimmäisellä sivulla eikä tervetulotoivotusta toisteta.
