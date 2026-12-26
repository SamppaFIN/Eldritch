# BRDC-HAND-002 — Valitse, mikä on mukana: enintään 10

| | |
|---|---|
| **Alue** | `core/src/cards/adventurer.ts`, `offer.ts`, `itemfx.ts`, `features/tale/TalePack.tsx` |
| **Effort** | M |
| **Lähde** | Infinite 2026-12-26 (puhe): pelaaja saa valita vain 10 omaa esinettä ja loitsua kerrallaan käyttöön · *"vahvempi hahmo tai eri hahmoilla on eri määrä kykyjä, mitä voi valita"* · *"mun hahmo on täynnä"* |
| **Riippuvuudet** | BRDC-HAND-001 |
| **Status** | `done` 2026-12-26 — kentällä kokeilematta |

## 🔴 RED

Kaikki kannettu on aina käytössä: 10 esinettä, 6 loitsua ja 8 taitoa, yhteensä 24. Täysi reppu
pudottaa vanhimman kortin kysymättä. Pelaaja ei valitse mitään, ja kahdenkymmenen kortin edut
tekevät pelistä helpon.

## 🟢 GREEN

- [x] Reppu jakautuu kahtia: **With you** (käytössä) ja **At home** (tallessa, ei vaikuta)
- [x] Yksi yhteinen raja esineille, loitsuille ja taidoille. Raja riippuu hahmosta ja tasosta ja on
      enintään 10
- [x] Raja näkyy: *With you 6 of 7 · level 2 brings the next place*
- [x] Vaihto yhdellä napautuksella, kun kortti ei ole auki
- [x] Mitään ei katoa kysymättä: uusi kortti menee kotiin, jos mukana ei ole tilaa
- [x] Vanha tallennus: kaikki säilyy, paras osa mukana, loput kotona
- [x] Vaikeus mitataan uudestaan (BALANCE-001)

## Tulos

Raja aluksi: kirjastonhoitaja ja meedio 5, tohtori, toimittaja, maanmittari ja yövartija 6, sotilas,
okkultisti, satamatyöläinen ja salakuljettaja 7. Tasot 1, 3, 5… tuovat kukin yhden paikan, enintään 10.
Vanhassa tallennuksessa mukaan jää paras yhdistelmä (`bestHand`), ja loput siirtyvät kotiin.

Pelitestaus selaimessa: vaihto, täysi reppu ja uudelleenlataus toimivat 360 ja 320 pikselin
näytöllä. Vaikeuden uudet luvut ovat tiketissä BALANCE-001.
