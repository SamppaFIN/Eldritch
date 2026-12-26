# BRDC-LORE-011 — Lisää tarinoita: uusia kohtauksia ja toisia hetkiä

| | |
|---|---|
| **Alue** | `core/src/cards/content/scenes.ts`, `thens.ts` |
| **Effort** | M–L |
| **Lähde** | Infinite 2026-12-26 (puhe): lisää hirviöitä ja lisää tarinoita |
| **Riippuvuudet** | STORY-011 |
| **Status** | `done` 2026-12-26 — kentällä kokeilematta |

## 🔴 RED

Kohtauksia on 31, kauhuja 11, löytöjä 8 ja ikkunoita 6. Pelitestissä 43 toisella hetkellä oli vain
16 eri lopetusta, joten sama lause tulee vastaan samana iltana.

## 🟢 GREEN

- [x] 15 uutta kohtausta, joilla on oma toinen hetki ja omat lopetukset
- [x] Vanhojen kohtausten toiset hetket kortin omasta maailmasta
- [x] Mitattu: kahdeksan kortin illassa sama lopetus enintään kerran

## Tulos

15 uutta kohtausta (`content/townscenes.ts`), nyt niitä on 46. Jokaisella kohtauksella, vanhoilla ja
uusilla, on oma toinen hetki osuman ja hudin jälkeen (`content/beats.ts`, `beats-town.ts`): 92
hetkeä ja 184 eri lopetusta, joista mikään ei toistu.

Kauhuilla ja ikkunoilla on yhä lajinsa yhteiset neljä hetkeä. Kävely muistaa niistä näytetyt, ja
seuraava kortti ottaa niistä uuden (`pickThen`).

**Mitattu:** 300 kahdeksan kortin iltaa, sama hetki tai lopetus ei toistunut yhtenäkään iltana
(`beats.test.ts`). Pelitestissä 43 hetkellä oli 16 eri lopetusta.
