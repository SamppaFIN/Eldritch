# BRDC-WINTER-001 — Talvi kauden päälle: lumimyrsky, revontulet, jäätyneet portit

| | |
|---|---|
| **Alue** | `packages/core/src/cards/winter.ts`, `rules/season.ts` (kenttä), `rules/gate.ts` (luku) |
| **Vaihe** | 4 — Season 4: korttipeli (haara `season-4`) |
| **Effort** | M |
| **Riippuvuudet** | FAST-001, MOON-001, DOOM-002 |
| **Lähde** | issue #4 |
| **Status** | `todo` |

## 🔴 RED

Kausi ei tiedä vuodenajasta. Issue #4: talvikausi overlayna. Nykyinen kierros (open →
reckoning → sealed → interregnum) ja Doom-kello säilyvät, talvi vain muuttaa niitä.

## 🟢 GREEN

- [ ] Overlay on kauden kenttä `Season.overlay?: 'winter'`, ei kovakoodattu kalenteri
- [ ] Lumimyrsky: `winterWeather(seed, now)` cards-kansiossa. `weather.ts`:n tyyppi pysyy
      ennallaan. Myrskyssä näkyvyys putoaa kuten sumussa ja kohtauksen testi vaatii yhden
      menestyksen lisää
- [ ] Revontulet: kuuden päivän sykli siemenestä ja päivästä. Huippupäivinä loitsukortit
      saavat +1 nopan, hiljaisina −1. Päivä luetaan MOON-001:n päiväkierrosta, ei uudesta kellosta
- [ ] Jäätyneet portit: portti avautuu jäätyneenä ja sulaa kolmessa päivässä. Jäätynyttä ei voi
      sulkea, eikä se lisää Doomia ennen sulamista
- [ ] Perintökerroin 1,3 talvikaudelle, kauden kenttänä (`legacyMult?`)
- [ ] Vitest: myrskyn vaikutus testiin, revontulisykli, sulaminen 72 h, kerroin
- [ ] `pnpm test && pnpm typecheck && pnpm lint:lines`

## Todennus

Vitest kellon kelauksella; Keepin Season-välilehti näyttää talven tilan sanoin.

## Ei tässä

Muut vuodenajat.
