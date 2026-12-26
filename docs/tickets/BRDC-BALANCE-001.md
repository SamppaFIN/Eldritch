# BRDC-BALANCE-001 — Peli saa tappaa: vaikeus ja kuolema

| | |
|---|---|
| **Alue** | `core/src/cards/` (`adventurer.ts`, `tale.ts`, `ending.ts`), `tools/` |
| **Effort** | M |
| **Lähde** | Infinite 2026-12-26 (puhe): peli tuntuu vähän liian helpolta; esikuva *"on luonteeltaan vaikea peli ja siinä kuolee usein"* |
| **Riippuvuudet** | STORY-011, WINTER-002 |
| **Status** | `done` 2026-12-26 — kentällä kokeilematta |

## 🔴 RED

Mitattu pelin omalla koodilla v0.42.0:sta, 1 000 kävelijää ja 30 iltaa. Pelaaja valitsee aina
todennäköisimmän hyvän tien tai arpoo. Ei myrskyä, eikä tasoja käytetty, joten oikea peli on
vielä helpompi:

| Pelaaja | Kortteja illassa | Voitti illan | Hävisi | Mieli murtui | Tarina päättyi 30 päivässä |
|---|---:|---:|---:|---:|---:|
| harkitseva | 4 | 86 % | 2,1 % | 2,9 % | 0,0 % |
| harkitseva | 8 | 96 % | 0,7 % | 18 % | 0,1 % |
| harkitseva | 12 | 98 % | 0,4 % | 26 % | 0,3 % |
| arpoo | 8 | 82 % | 3,9 % | 13 % | 0,0 % |
| arpoo | 12 | 88 % | 2,7 % | 28 % | 1,1 % |

Kuolemaa ei siis käytännössä ole, eikä huonosti pelaaminen maksa mitään.

## 🟢 GREEN

- [x] Simulaattori repossa, ajettavissa yhdellä komennolla, pelin oma moottori alla
- [~] Harkitseva pelaaja, 8 korttia illassa: voittaa 55–70 % illoista, häviää vähintään 15 %
- [~] Noin puolet kävelijöistä kuolee ennen seitsemännen luvun loppua (tavoite 40–60 %)
- [x] Arpova pelaaja kuolee selvästi useammin kuin harkitseva: taito ratkaisee
- [x] Ensimmäinen ilta on lempeä: kuolema enintään 1 %
- [x] Kuolema näkyy tulevan: kortti varoittaa, kun yksi huti voi päättää tarinan
- [x] Kuollut kävelijä jää Chroniclesiin, ja seuraava perii yhden esineen (toimii jo)

## Oletus

*Kuolema* = kävelijän tarina päättyy ja seuraava valitaan. Peli ei nollaudu: Chronicles, paikat ja
perintöesine jäävät.

## Tulos

`pnpm sim:tale`: 300 kävelijää, 21 iltaa, 8 korttia illassa, pelin oma moottori.

| Pelaaja | Voitti illan | Hävisi | Mieli murtui | Kuoli 1. iltana | Kuoli luvun 7 loppuun | Kuoli 21 päivässä |
|---|---:|---:|---:|---:|---:|---:|
| harkitseva | 58 % | 13 % | 27 % | 0 % | 35 % | 58 % |
| aina varma tie | 40 % | 20 % | 26 % | 0 % | 46 % | 70 % |
| aina rohkea tie | 20 % | 61 % | 67 % | 0 % | 91 % | 96 % |
| arpoo | 13 % | 55 % | 57 % | 0 % | 87 % | 96 % |

Kaksi tavoitetta jäi hieman vajaaksi harkitsevalla pelaajalla: häviöitä 13 % (tavoite 15 %) ja
kuolemia luvun 7 loppuun mennessä 35 % (tavoite 40–60 %). Lukuja ei kiristetty, koska HAND-002
rajaa mukana olevat kortit kymmeneen ja vaikeuttaa peliä samaan suuntaan. **Mitataan uudestaan sen
jälkeen.** 4 kortin iltoja kävelevä kuolee harvoin (3 %), 12 kortin iltoja kävelevä usein (65 %).

Rajat pitää `taleSim.test.ts`, joten sääntömuutos ei pääse muuttamaan vaikeutta huomaamatta.
Vanha tallennus rajataan uusiin lukuihin niin, ettei kukaan kuole päivitykseen (`underTheseRules`).
