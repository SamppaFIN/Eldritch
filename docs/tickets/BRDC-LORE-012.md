# BRDC-LORE-012 — Kaksikymmentä uutta korttia sinne, missä pakka on ohuin

| | |
|---|---|
| **Alue** | `core/src/cards/content/nightcards.ts`, `beats-night.ts`, `foefx.ts`, `public/art` |
| **Effort** | M–L |
| **Lähde** | Infinite 2026-12-29: *"Tee pelitesti, kirjoita 20 uutta korttia ja julkaise"* |
| **Riippuvuudet** | LORE-011, MONSTER-002, STORY-011 |
| **Status** | `done` 2026-12-29 — kentällä kokeilematta |

## 🔴 RED

Pelitesti v0.44.0 (`files/playtest/reports/2026-12-29-season4-v0440.md`): pakka toistaa itseään.
Kahdeksalla kortilla päivässä 18 % seitsemän päivän tarinan korteista on jo nähty, kohtauksista
23 %, hirviöistä 21 % ja löydöistä 19 %. Kaikki kahdeksan löytöä antavat saman valinnan kolmesta,
ja kauhuilla ja ikkunoilla on vain lajinsa yhteiset toiset hetket.

## 🟢 GREEN

- [x] 20 korttia, jotka kuuluvat jokaiseen vyöhykkeeseen, jokaisella oma kuva ja oma enne
- [x] Jokaisella uudella kohtauksella, kauhulla ja ikkunalla oma toinen hetki
- [x] Viisi löytöä, joista jokainen antaa eri asian
- [x] Kolme pientä hirviötä, joista jokaisella on sääntö, jota muilla ei ole
- [x] Mitattu: saman tarinan aikana tuttuja kortteja tulee vähemmän
- [x] Mitattu: vaikeus ennen ja jälkeen; peli saa helpottua enintään hiukan

## Toteutus

| Laji | Kortit |
|---|---|
| Kohtaus (7) | *The Lost Minute*, *A Street Without Its Shadows*, *Washing, Frozen Stiff*, *The Track Nobody Skied*, *The Twenty-Fifth Door*, *End of Speed Limit*, *The Forecast, Street by Street* |
| Kauhu (3) | *Snow, on One Person*, *The Light on the Stairs*, *A Photograph of Tonight* |
| Ikkuna (2) | *The Machine That Takes Bottles*, *A Door, Going Round* |
| Löytö (5) | *Warm Air From Below* (+2 Mieltä), *A Note Under a Stone* (yksi kauhu pois), *A Card in the Ice* (myytoskortti), *Arrows, in Chalk* (+2 johtolankaa), *A Lantern on a Nail* (Yövartijan lyhty) |
| Hirviö (3) | *The Glove That Picks Pockets* (vie johtolangan Mielen sijaan), *The One Who Says After You* (ei lyö ensimmäisellä kierroksella), *The Snow Lantern Nobody Built* (palaa itsestään osuman kierroksessa) |

Mikään kortti ei väitä tosiasiaa, joten yhdelläkään ei ole *True thing* -riviä.

**Mitattu, toisto** (300 tarinaa, 7 päivää, 8 korttia päivässä): jo nähtyjä 18 % → 15 %, hirviöistä
21 → 16 %, löydöistä 19 → 13 %, kohtauksista 23 → 21 %. Kahdellatoista kortilla 26 % → 22 %.

**Mitattu, vaikeus** (500 kävelijää, 8 korttia päivässä): peli helpottuu hiukan, koska löydöt parantavat.

| | v0.44.0 | 0.45.0 |
|---|---:|---:|
| Varovainen: voitetut päivät | 66,0 % | 68,0 % |
| Varovainen: kuolee ennen lukua 7 tai siinä | 32,0 % | 28,8 % |
| Aina varma tie: voitetut päivät | 46,0 % | 49,9 % |
| Aina varma tie: kuolee ennen lukua 7 tai siinä | 49,2 % | 40,8 % |

Pakka unohti tässä versiossa yhä edellisen päivän kortit. Korjattu 0.45.1:ssä (`BRDC-CARD-008`).
