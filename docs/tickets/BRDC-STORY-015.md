# BRDC-STORY-015 — Punainen lanka: kortti vastaa aiempaan

| | |
|---|---|
| **Alue** | `core/src/cards/thread.ts`, `content/threads.ts`, `features/tale/thread.ts`, `scripts/card-pairs.mjs` |
| **Effort** | M |
| **Lähde** | Infinite 2026-12-29: *"mitenkäs saayais tuo kevyt rag tatinamoottoriksi?"* |
| **Riippuvuudet** | CARD-008, JOURNAL-004, `SamppaFIN/RAGPlayground` (vain kortteja kirjoitettaessa) |
| **Status** | `done` 2026-12-29 — kentällä kokeilematta |

## 🔴 RED

Kortit tulevat toisistaan tietämättä. Kortti saattaa jatkaa eilistä, mutta peli ei huomaa sitä eikä
sano sitä.

## 🟢 GREEN

- [x] Joka kolmas pakan kortti haetaan niistä, jotka vastaavat tässä tarinassa jo nähtyyn korttiin
- [x] Kortti sanoo yhteyden: oma rivi, päivä, aiemman kortin nimi, valittu tie ja miten kävi
- [x] Päivä ja lopputulos tulevat vain pelaajan omasta päiväkirjasta
- [x] Peli ei lataa mallia eikä tarvitse verkkoa
- [x] Sama rivi ei tule kahdesti samassa tarinassa, eikä kortti vastaa juuri edelliseen
- [x] Tiet näkyvät yhtä hyvin kuin ilman riviä (360 px), 320 px:llä enintään 13 px alempana
- [x] Vaikeus ei muutu mitattavasti

## Toteutus

RAGin haku tehdään etukäteen. `pnpm cards:pairs` laskee jokaisen kortin merkityksen RAGPlaygroundin
moottorilla (EmbeddingGemma) ja listaa lähimmät parit. Kun 116 kortista löytyi 143 paria, niistä 113 sai
käsin kirjoitetun rivin. 30 jäi pois, koska yhteyttä ei näe lukemalla. Uusien korttien jälkeen sama
skripti merkitsee puuttuvat parit sanalla NEW.

Kielimallia kertojana kokeiltiin (Qwen3 0.6B, kolme pelattua päivää). Se toisti ohjeen lauseita ja
sekoitti tapahtumat, joten tekstit kirjoitetaan käsin.

| 300 tarinaa, 7 päivää | Sattumalta | Haettuna |
|---|---:|---:|
| Vastaa aiempaan, 5 korttia päivässä | 3,7 / 35 | 8,5 / 35 |
| Vastaa aiempaan, 8 korttia päivässä | 10,9 / 56 | 18,6 / 56 |
| Vastaa aiempaan, 12 korttia päivässä | 25,7 / 84 | 34,0 / 84 |

Kahdeksalla kortilla 83 % vastauksista viittaa aiempaan päivään.

**Vaikeus** (2 000 varovaista kävelijää): lukuun 7 mennessä kuolee 28,6 %, 0.44.0:ssa 31,1 %. Ero on
virhemarginaalin sisällä (±2,8). Taso on silti alle BALANCE-001:n tavoitteen (40–60 %), eikä sitä säädetty
tässä. `taleSim.test.ts` mittaa nyt 400 kävelijää 150:n sijaan samoilla rajoilla, koska 150:n tulos heilui
±7 prosenttiyksikköä.
