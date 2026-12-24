# BRDC-ONBOARD-010 — Tervetuloa, seikkailija: kolme sivua ja missä olet menossa

| | |
|---|---|
| **Alue** | `apps/game/src/features/tale/` (TaleWelcome, TalePrelude, TaleSince) |
| **Lähde** | Infinite 2026-12-24: *"kunnon onboardingi, joka tervetuloa seikkailijan ja kertoo progressista"* · play-test v0.40.0, havainto 7 (tavoite ≤ 150 sanaa ennen ensimmäistä valintaa) |
| **Riippuvuudet** | BRDC-ONBOARD-008, BRDC-STORY-006, BRDC-UI2030-005 |
| **Status** | `done` — kentällä kokeilematta |

## 🔴 RED

Mitattu v0.41.1:stä: tervetuloruutu 223 sanaa ja esiluku 345 sanaa, 3,9 ruudullista 320 × 568
-puhelimessa, ennen ensimmäistä askelta. Kampanjan eteneminen (luku, taso) ei ole tervetuloruudussa
lainkaan, eikä palaavaa pelaajaa tervehditä.

## 🟢 GREEN

- [x] Kolme lyhyttä sivua: kuka olet · miten kävely menee · missä olet menossa (luku, act, taso).
      Next, Back ja Skip; säännöt lopuista *More*-taitteessa
- [x] Uusi seikkailija toisen jälkeen näkee vain ensimmäisen sivun
- [x] Esiluku: luku ja sen teksti, hirviö yhdellä rivillä (auki yönä, jona se herää), millainen
      kävely. Muu *More about tonight* -taitteessa
- [x] Palaavaa tervehditään nimellä, ja esiluku kertoo viime kävelyn, tason ja kävelypäivät
- [x] Epilogi kertoo seuraavan luvun
- [~] Näkyviä sanoja: sivut 55, 52 ja 81 (tavoite 75), ensimmäinen esiluku 109 (tavoite 120).
      Palaavan esiluku 171, ja yönä jona hirviö herää 254, koska hirviö on silloin auki

Ennen ensimmäistä askelta luetaan nyt noin 420 sanaa, ennen 690 (hahmonvalinta 122 mukana).
Skip vie suoraan esilukuun. e2e: `season4-tale.spec.ts`.
