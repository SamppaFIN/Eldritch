# BRDC-STORY-011 — Jokaisella tiellä oma hinta ja palkinto

| | |
|---|---|
| **Alue** | `core/src/cards/tale.ts` (`optionNeed`), `hints.ts` (`clueReward`), `features/tale/TaleHand.tsx` |
| **Effort** | M |
| **Lähde** | play-test v0.42.0, löydös 1 |
| **Riippuvuudet** | HUD-022 |
| **Status** | `done` 2026-12-26 — kentällä kokeilematta |

## 🔴 RED

28:lla 43 kortista yksi tie oli vähintään yhtä hyvä kuin muut sekä todennäköisyydeltään että
palkinnoltaan. Syy on säännössä: tiet 2 ja 3 vaativat aina saman verran ja maksavat aina saman
verran (38/38 kolmen tien korttia), ja kauhukortin tiet eivät maksa mitään. Kultainen nappi
osoittaa vielä oikean vastauksen.

## 🟢 GREEN

- [x] Tie 1 on varma, tie 2 antaa enemmän, tie 3 ottaa ja antaa jotain muuta kuin johtolankoja
- [x] Kauhukortillakin on syy valita vaikeampi tie
- [x] Kortti kertoo hinnan ja palkinnon samalla rivillä
- [x] Kultaa ei käytetä neuvomaan: kaikki tiet ovat samanarvoisia nappeja
- [x] Mitattu: enintään 40 %:lla kohtaamisista yksi tie voittaa sekä sanassa että palkinnossa (nyt 65 %)

## Tulos

`pnpm sim:tale`: 300 kävelijää, 21 iltaa, 8 korttia illassa, pelin oma moottori. Yksi tie voitti sekä sanassa että palkinnossa 1,4 %:lla korteista (tavoite enintään 40 %).
Harkitseva pelaaja otti varman tien 42 %, rohkean 48 % ja kaupan 10 %. Aina varman ottava voitti
40 % illoista ja aina rohkean ottava 20 %, harkitseva 58 %. Säännöt ovat tiedostossa `deals.ts`.
Kauppa jää muita harvemmaksi: katsotaan uudestaan, kun HAND-002 on tehty.
