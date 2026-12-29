# BRDC-CARD-008 — Pakka muistaa, mitkä kortit olet jo nähnyt

| | |
|---|---|
| **Alue** | `core/src/cards/draw.ts`, `features/tale/taleFlow.ts`, `core/src/sim/taleSim.ts` |
| **Effort** | S |
| **Lähde** | Pelitesti v0.44.0, löydös 2 · Infinite 2026-12-29: *"korjaa korttien toisto"* |
| **Riippuvuudet** | LORE-012, JOURNAL-001 |
| **Status** | `done` 2026-12-29 (v0.46.0) — kentällä kokeilematta |

## 🔴 RED

Pakka muistaa vain saman päivän kortit (`TaleState.seen`). Seitsemän päivän tarinassa joka
kuudes kortti on jo nähty (17 %, kun kortteja on 8 päivässä; 25 %, kun niitä on 12), ja yli puolet
toistoista tulee kahden päivän sisällä. Kortteja kyllä riittäisi: kohtauksia on 48 pohjoisessa, ja
viikossa niitä kuluu noin 31.

## 🟢 GREEN

- [x] Pakka antaa ensin kortteja, joita kävelijä ei ole vielä nähnyt
- [x] Kun lajin kaikki kortit on nähty, tulee niistä kauimmin sitten nähty puolikas
- [x] Muisti kestää päivästä toiseen ja myös hahmon vaihtuessa, ja se toimii jo kesken olevissa tarinoissa
- [x] Mitattu: toisto seitsemän päivän tarinassa ennen ja jälkeen
- [x] Mitattu: vaikeus ennen ja jälkeen

## Tulos

Muistina on Päiväkirja (300 viimeistä korttia), joten uutta tallennettavaa ei tarvittu. Pakka saa
siitä nähdyt kortit nostohetkellä (`Where.met`) ja valitsee ensin näkemättömistä (`unworn`).

**Toisto seitsemän päivän tarinassa** (300 tarinaa, akti joka kolmannella kortilla):

| Korttia päivässä | 0.45.0 | 0.46.0 |
|---|---:|---:|
| 8 | 17 % | 0 % |
| 8, kaupungissa | 20 % | 0 % |
| 12 | 25 % | alle 1 % |
| 12, kaupungissa | 29 % | alle 1 % |

Ikkunoita on vain kahdeksan, joten ne loppuvat ensimmäisinä: 12 kortilla niistä toistuu noin 1 %.
`pnpm sim:tale` näyttää toiston nyt sarakkeessa *met before*, ja `taleSim.test.ts` pitää sen alle 3 %:ssa.

**Vaikeus** (1 000 kävelijää, 8 korttia päivässä): erot ovat enintään kaksi prosenttiyksikköä.

| | 0.45.0 | 0.46.0 |
|---|---:|---:|
| Varovainen: voitetut päivät | 67,6 % | 67,1 % |
| Varovainen: kuolee ennen lukua 7 tai siinä | 28,7 % | 29,7 % |
| Aina varma tie: voitetut päivät | 50,0 % | 50,0 % |
| Aina varma tie: kuolee ennen lukua 7 tai siinä | 41,2 % | 42,9 % |
| Varovainen myrskyssä: voitetut päivät | 53,5 % | 52,4 % |

**Jäi tekemättä:** kauhujen, ikkunoiden ja maamerkkien yhteiset toiset hetket (`TaleState.beats`)
muistetaan yhä vain saman päivän ajan.
