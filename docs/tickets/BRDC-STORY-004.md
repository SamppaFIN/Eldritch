# BRDC-STORY-004 — Kaksivaiheinen kohtaaminen ja nouseva paha

| | |
|---|---|
| **Alue** | `packages/core/src/cards/` (`twostage.ts`, `content/thens.ts`, `content/omens.ts`), `TaleCard.tsx` |
| **Vaihe** | Season 4 — kohti hauskuus 5/5 |
| **Effort** | L |
| **Lähde** | Infinite 2026-12-11: *"Mites sit mennään eteenpäin 5/5 hauskuus olis mielenkiintonen.. tee joka kortti encountterista 2 vaiheinen, lopputulos kortilla. Lisää lorea, joka kortti kertoo vähän nousevasta pahasta."* Valinta: **A — valinta → jatko → lopputulos**. |
| **Status** | `done` — v0.30.0 |

## 🔴 RED

Kohtaaminen on yksi valinta ja yksi heitto, ja tulos on rivi. Hauskuus 3,7/5 on pelin heikoin
mittari: kortti loppuu juuri, kun se alkaa kiinnostaa. Kortit kertovat kukin oman juttunsa,
mutta mikään ei kerro, että jokin nousee.

## 🟢 GREEN

- [x] Kohtaus, kauhu ja ikkuna ovat kaksivaiheisia:
  1. **Valinta.** Kortin oma valinta ja heitto, kuten ennen.
  2. **Jatko.** Tulos avaa jatkon, jossa on kaksi tapaa:
     - Varma tapa tarvitsee 1 onnistumisen, rohkea 2.
     - **Onnistuit:** *paina eteenpäin*. Onnistuminen tuo lisää vihjeitä (varma +1, rohkea +2) ja mahdollisen löydön. Epäonnistuminen nostaa Varjoa yhdellä, ja ensimmäisen vaiheen palkinto säilyy.
     - **Epäonnistuit:** *pelasta tilanne*. Ensimmäisen vaiheen vahinko odottaa. Onnistuminen torjuu sen kokonaan, epäonnistuminen tuo sen.
  3. **Lopputulos.** Oma lopputulossivu: jatkon tarina, palkinnot ja nousevan pahan rivi.
- [x] Hirviöt (taistelu kierroksittain) ja löydöt (ei testiä) pysyvät ennallaan.
- [x] *Deeper?* poistuu kaksivaiheisilta korteilta: jatko korvaa sen.
- [x] Jokaisella kortilla, myös hirviöillä ja löydöillä, on **enne**: yksi rivi nousevasta pahasta (Varjokuningas, jono, numero 1882, osasto, Hukkunut kuoro). Enne näkyy lopputuloksessa ja kartalta avautuvassa kortissa.
- [x] Päiväkirja ja jälkikäteen uudelleenyritys toimivat kaksivaiheisten korttien kanssa.
- [x] Testit: vaiheet, molemmat haarat, vahingon torjunta, Varjo, jokaisella kortilla enne.
