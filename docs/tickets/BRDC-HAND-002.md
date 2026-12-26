# BRDC-HAND-002 — Valitse, mikä on mukana: enintään 10

| | |
|---|---|
| **Alue** | `core/src/cards/adventurer.ts`, `offer.ts`, `itemfx.ts`, `features/tale/TalePack.tsx` |
| **Effort** | M |
| **Lähde** | Infinite 2026-12-26 (puhe): pelaaja saa valita vain 10 omaa esinettä ja loitsua kerrallaan käyttöön · *"vahvempi hahmo tai eri hahmoilla on eri määrä kykyjä, mitä voi valita"* · *"mun hahmo on täynnä"* |
| **Riippuvuudet** | BRDC-HAND-001 |
| **Status** | `todo` |

## 🔴 RED

Kaikki kannettu on aina käytössä: 10 esinettä, 6 loitsua ja 8 taitoa, yhteensä 24. Täysi reppu
pudottaa vanhimman kortin kysymättä. Pelaaja ei valitse mitään, ja kahdenkymmenen kortin edut
tekevät pelistä helpon.

## 🟢 GREEN

- [ ] Reppu jakautuu kahtia: **With you** (käytössä) ja **At home** (tallessa, ei vaikuta)
- [ ] Yksi yhteinen raja esineille, loitsuille ja taidoille. Raja riippuu hahmosta ja tasosta ja on
      enintään 10
- [ ] Raja näkyy: *With you 6 of 7 · level 2 brings the next place*
- [ ] Vaihto yhdellä napautuksella, kun kortti ei ole auki
- [ ] Mitään ei katoa kysymättä: uusi kortti menee kotiin, jos mukana ei ole tilaa
- [ ] Vanha tallennus: kaikki säilyy, paras osa mukana, loput kotona
- [ ] Vaikeus mitataan uudestaan (BALANCE-001)
