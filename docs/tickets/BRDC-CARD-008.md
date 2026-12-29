# BRDC-CARD-008 — Pakka muistaa koko tarinan kortit

| | |
|---|---|
| **Alue** | `packages/core/src/cards/memory.ts`, `draw.ts` |
| **Effort** | S |
| **Lähde** | Pelitesti v0.44.0, löydös 2. Infinite 2026-12-29: *"Juu"* |
| **Riippuvuudet** | LORE-012 |
| **Status** | `done` 2026-12-29 — kentällä kokeilematta |

## 🔴 RED

Pakka muisti vain saman päivän kortit. Kahdeksalla kortilla päivässä 15 % seitsemän päivän tarinan
korteista oli jo nähty (0.45.0), vaikka pakassa oli kortteja, joita ei ollut nostettu kertaakaan.

## 🟢 GREEN

- [x] Kortti, jota ei ole nähty tässä tarinassa, tulee ennen nähtyä
- [x] Kun kaikki lajin kortit on nähty, palaavat ne, joiden näkemisestä on pisin aika
- [x] Uusi hahmo avaa uuden pakan. Vanha tallennus toimii ilman muunnosta
- [x] Paikat, enteet, loppuhirviö ja välitapahtumat eivät kuulu pakan muistiin
- [x] Mitattu: toisto ja vaikeus ennen ja jälkeen

## Toteutus

`Adventurer.met` on lista nostetuista korteista, uusin viimeisenä. `unmetFirst` rajaa sillä pakan.

| 300 tarinaa, 7 päivää | 0.45.0 | 0.45.1 |
|---|---:|---:|
| Jo nähtyjä, 8 korttia päivässä | 15 % | 0 % |
| Jo nähtyjä, 12 korttia päivässä | 22 % | 0 % |

Vaikeus ei muutu mitattavasti (500 kävelijää): varovainen voittaa 68 → 67 % päivistä ja kuolee lukuun 7
mennessä 29 → 30 %.

Samat paikat tulevat yhä vastaan samalla tekstillä. Se on eri löydös (`BRDC-PLACE-002`, ehdotus).
