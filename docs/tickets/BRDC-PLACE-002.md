# BRDC-PLACE-002 — Sama paikka ei aloita joka päivää

| | |
|---|---|
| **Alue** | `core/src/cards/{places,anchors}.ts`, `features/tale/{taleFlow,pocket}.ts`, `WalkBar.tsx` |
| **Effort** | S–M |
| **Lähde** | Pelitesti v0.44.0, löydös 1 · Infinite 2026-12-29: *"korjaa korttien toisto"* |
| **Riippuvuudet** | PLACE-001, ANCHOR-001 |
| **Status** | `done` 2026-12-29 (v0.45.2) — kentällä kokeilematta |

## 🔴 RED

Kun kävelyn aloittaa joka päivä samasta paikasta maamerkin läheltä, päivän kaksi ensimmäistä
korttia ovat joka päivä samat (15/15 päivänä), kolmannesta päivästä alkaen kolmaskin (9/9).
*"Poika kysyi minulta samaa asiaa viidettä päivää. Olin vastannut."*

Taskutilassa sama löydetty paikka pinoutuu lisäksi kahdesti samana päivänä, jos sen ohi kävelee
mennen tullen: maamerkki merkitään käydyksi pinottaessa, löydetty paikka ei.

## 🟢 GREEN

- [x] Paikka, joka on antanut korttinsa, ei anna sitä itsestään seitsemään päivään
- [x] Places-listasta sen saa yhä perillä kerran päivässä, kuten ennenkin
- [x] Kävelypalkin Places-nappi kertoo, kun seisot paikassa, jolla on vielä annettavaa
- [x] Taskutilassa sama paikka ei pinoudu kahdesti
- [x] Pinoon jäänyt paikka, jota ei käännetty, ei hiljene viikoksi
- [x] Ohje kertoo säännön

## Tulos

`speaksUp` (`places.ts`) on sama sääntö maamerkeille ja löydetyille paikoille: `PLACE_QUIET_DAYS` = 7,
yhden tarinan pituus. Käsin avatessa raja on yhä yksi kortti päivässä (`placeRows`, `visit`).

- **Seitsemän päivää Pojan patsaan vierestä** (`samestart.test.ts`): päivän ensimmäinen kortti oli
  0.45.0:ssa sama 7/7 päivänä. Nyt päivän kolme ensimmäistä korttia ovat joka päivä eri, eikä yksikään
  viikon 56 kortista toistu.
- **Kävelypalkki:** Places-napissa lukee *here*, kun paikalla on vielä annettavaa. Tarkistettu
  kuvasta leveyksillä 360 ja 320 px.
- **Tasku:** pinossa oleva paikka estää toisen pinoamisen (`QueuedCard.place`), ja paikka merkitään
  käydyksi vasta, kun kortti käännetään.

**Valinta:** pelitesti ehdotti parin päivän taukoa tai uutta tekstiä toiselle käynnille. Teksti on
yhä sama, joten tauko on koko tarinan mittainen. Toisen käynnin tekstit 19 maamerkille ovat oma
tikettinsä, jos niitä halutaan.
