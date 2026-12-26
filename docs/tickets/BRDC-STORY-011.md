# BRDC-STORY-011 — Jokaisella tiellä oma hinta ja palkinto

| | |
|---|---|
| **Alue** | `core/src/cards/tale.ts` (`optionNeed`), `hints.ts` (`clueReward`), `features/tale/TaleHand.tsx` |
| **Effort** | M |
| **Lähde** | play-test v0.42.0, löydös 1 |
| **Riippuvuudet** | HUD-022 |
| **Status** | `todo` |

## 🔴 RED

28:lla 43 kortista yksi tie oli vähintään yhtä hyvä kuin muut sekä todennäköisyydeltään että
palkinnoltaan. Syy on säännössä: tiet 2 ja 3 vaativat aina saman verran ja maksavat aina saman
verran (38/38 kolmen tien korttia), ja kauhukortin tiet eivät maksa mitään. Kultainen nappi
osoittaa vielä oikean vastauksen.

## 🟢 GREEN

- [ ] Tie 1 on varma, tie 2 antaa enemmän, tie 3 ottaa ja antaa jotain muuta kuin johtolankoja
- [ ] Kauhukortillakin on syy valita vaikeampi tie
- [ ] Kortti kertoo hinnan ja palkinnon samalla rivillä
- [ ] Kultaa ei käytetä neuvomaan: kaikki tiet ovat samanarvoisia nappeja
- [ ] Mitattu: enintään 40 %:lla kohtaamisista yksi tie voittaa sekä sanassa että palkinnossa (nyt 65 %)
