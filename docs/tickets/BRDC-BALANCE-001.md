# BRDC-BALANCE-001 — Peli saa tappaa: vaikeus ja kuolema

| | |
|---|---|
| **Alue** | `core/src/cards/` (`adventurer.ts`, `tale.ts`, `ending.ts`), `tools/` |
| **Effort** | M |
| **Lähde** | Infinite 2026-12-26 (puhe): peli tuntuu vähän liian helpolta; esikuva *"on luonteeltaan vaikea peli ja siinä kuolee usein"* |
| **Riippuvuudet** | STORY-011, WINTER-002 |
| **Status** | `todo` |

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

- [ ] Simulaattori repossa, ajettavissa yhdellä komennolla, pelin oma moottori alla
- [ ] Harkitseva pelaaja, 8 korttia illassa: voittaa 55–70 % illoista, häviää vähintään 15 %
- [ ] Noin puolet kävelijöistä kuolee ennen seitsemännen luvun loppua (tavoite 40–60 %)
- [ ] Arpova pelaaja kuolee selvästi useammin kuin harkitseva: taito ratkaisee
- [ ] Ensimmäinen ilta on lempeä: kuolema enintään 1 %
- [ ] Kuolema näkyy tulevan: kortti varoittaa, kun yksi huti voi päättää tarinan
- [ ] Kuollut kävelijä jää Chroniclesiin, ja seuraava perii yhden esineen (toimii jo)

## Oletus

*Kuolema* = kävelijän tarina päättyy ja seuraava valitaan. Peli ei nollaudu: Chronicles, paikat ja
perintöesine jäävät.
