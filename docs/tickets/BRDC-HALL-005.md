# BRDC-HALL-005 — Kronikka omalla laitteella

| | |
|---|---|
| **Alue** | `apps/game/src/data/localStoryteller.ts`, `features/hall/` |
| **Vaihe** | 4 |
| **Effort** | S |
| **Riippuvuudet** | `BRDC-HALL-002`, `SamppaFIN/RAGPlayground` (`moottori/kipina.js`) |
| **Status** | `in review` — koodi ja testit valmiina, odottaa että RAGPlaygroundin GitHub Pages on päällä |

## 🔴 RED

Kun Workerin tekoäly ei vastaa, jokainen kuningaskunta saa saman lauserungon. Infiniten pyyntö
2026-12-26: selaimessa pyörivä pieni malli käyttöön kaikissa JavaScript-peleissä.

## 🟢 GREEN

- [x] Varatarinan alla on nappi *Have it told on this device*. Se kertoo latauksen koon ennen latausta
- [x] Mitään ei ladata ennen painallusta, eikä kuningaskunnan tietoja lähetetä minnekään
- [x] Malli saa vain kronikan luvut ja yhden esimerkin; tarina tallentuu samaa polkua kuin ennen
- [x] Jos moottoria tai mallia ei saada, vanha tarina jää ja nappia voi painaa uudelleen
- [x] Workerin kirjoittamaa tarinaa ei tarjouduta korvaamaan
- [x] Portti: `lint:lines`, `typecheck`, `test`, `build`

Avainta ei tarvita, joten `claude.md` §6.9 ei muutu. Verkkoa käytetään vain pelaajan pyynnöstä.

## Todennus

`e2e/hall-storyteller.spec.ts`: mitään ei ladata ennen painallusta, katkennut lataus jättää vanhan tarinan,
uusi yritys onnistuu, ja nappi katoaa. Moottori on testissä sijainen. Oikealla mallilla (Qwen3 0.6B) samaa
kehotetta kokeiltiin kolmella kuningaskunnalla: luvut pysyivät oikeina. Isompi Qwen3.5 0.8B keksi lukuja,
joten sitä ei käytetä.

`hall-of-fame.spec.ts` "retiring archives the kingdom" kaatuu tässä ympäristössä myös ilman tätä muutosta
(`es3:hud-size` ja `es3:settings` jäävät localStorageen).
