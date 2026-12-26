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
- [x] Noin puolet kävelijöistä kuolee ennen seitsemännen luvun loppua (tavoite 40–60 %)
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

## Uusi mittaus HAND-002:n jälkeen

200 kävelijää, 21 iltaa, 8 korttia illassa. Kädessä on nyt raja, ja kauppa on käytössä.

| Pelaaja | Voitti illan | Hävisi | Mieli murtui | Kuoli 1. iltana | Kuoli luvun 7 loppuun | Kuoli 21 päivässä |
|---|---:|---:|---:|---:|---:|---:|
| harkitseva | 64 % | 16 % | 32 % | 0 % | 45 % | 68 % |
| aina varma tie | 35 % | 28 % | 35 % | 0 % | 66 % | 86 % |
| aina rohkea tie | 19 % | 62 % | 77 % | 0 % | 93 % | 100 % |
| arpoo | 9 % | 63 % | 79 % | 0 % | 97 % | 100 % |

Kaikki tavoitteet täyttyvät keskimäärin, häviöt niukasti (15,5 %). **Hahmot eivät ole tasaisia:**
luvun 7 loppuun mennessä kuolee tohtoreista 4 % ja salakuljettajista 71 %, muista 24–55 %. Tohtori
kestää mutta ei voita muita useammin (55 % illoista), ja salakuljettaja on vaikea hahmo.

Muuttuneet luvut: aktit 4, 4, 5 johtolankaa (oli 3, 5, 7), loppuhirviö 8 osumaa (5), murtunut Mieli
palautuu kolmannekseen (puoleen), Maltti leventää Mieltä pisteillä 1, 3 ja 5 (joka pisteellä),
lääkärinlaukku antaa 1 Mielen (2) ja tohtori parantaa itseään joka neljännellä kortilla (kolmannella).

## Kolmas mittaus: uudet hirviöt, kohtaukset ja välitapahtumat

Kevyt hetki kovan kortin tilalla, ilman Varjon askelta, pudotti kuolemat luvun 7 loppuun mennessä
26 prosenttiin. Mielen pohja on siksi 3 (oli 4). 200 kävelijää, 21 iltaa, 8 korttia illassa:

| Pelaaja | Voitti illan | Hävisi | Mieli murtui | Kuoli 1. iltana | Kuoli luvun 7 loppuun | Kuoli 21 päivässä |
|---|---:|---:|---:|---:|---:|---:|
| harkitseva | 64 % | 13 % | 33 % | 0 % | 45 % | 73 % |
| aina varma tie | 46 % | 19 % | 33 % | 0 % | 52 % | 83 % |
| aina rohkea tie | 24 % | 54 % | 77 % | 0 % | 96 % | 99 % |
| arpoo | 10 % | 65 % | 77 % | 0 % | 99 % | 100 % |

**Häviöitä on nyt alle 15 %:n tavoitteen** (13 %), muut tavoitteet täyttyvät. Hahmot ovat yhä
epätasaisia (120 kävelijää kutakin): luvun 7 loppuun mennessä kuolee tohtoreista 3 %, vartijoista ja
okkultisteista 25 %, salakuljettajista 65 % ja sotilaista 80 %. Tasoittaminen on oma työnsä.
