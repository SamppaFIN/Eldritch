# BRDC-WINTER-001 — Talvi kauden päälle: lumimyrsky, revontulet, jäätyneet portit

| | |
|---|---|
| **Alue** | `packages/core/src/cards/winter.ts`, `rules/season.ts` (kenttä), `rules/gate.ts` (luku) |
| **Vaihe** | 4 — Season 4: korttipeli (haara `season-4`) |
| **Effort** | M |
| **Riippuvuudet** | FAST-001, MOON-001, DOOM-002 |
| **Lähde** | issue #4 |
| **Status** | `in-progress` — 2026-12-05 (v0.13.0): myrsky, revontulet ja kerroin korteissa (`cards/winter.ts`); kartan näkyvyys ja jäätyneet portit kytkemättä |

## 🔴 RED

Kausi ei tiedä vuodenajasta. Issue #4: talvikausi overlayna. Nykyinen kierros (open →
reckoning → sealed → interregnum) ja Doom-kello säilyvät, talvi vain muuttaa niitä.

## 🟢 GREEN

- [x] Overlay on kauden kenttä `Season.overlay?: 'winter'`, ei kovakoodattu kalenteri. Worker
      ottaa sen `/season/open`issa, `season-admin.ps1` kysyy. 🟡 `?s4`-esikatselu kävelee talvessa
- [~] Lumimyrsky: `winterWeather(seed, now)` cards-kansiossa. `weather.ts`:n tyyppi pysyy
      ennallaan. Myrskyssä näkyvyys putoaa kuten sumussa ja kohtauksen testi vaatii yhden
      menestyksen lisää
- [x] Revontulet: kuuden päivän sykli siemenestä ja päivästä. Huippupäivinä loitsukortit
      saavat +1 nopan, hiljaisina −1. Päivä luetaan MOON-001:n päiväkierrosta, ei uudesta kellosta
- [~] Jäätyneet portit: portti avautuu jäätyneenä ja sulaa kolmessa päivässä. Jäätynyttä ei voi
      sulkea, eikä se lisää Doomia ennen sulamista
- [x] Perintökerroin 1,3 talvikaudelle, kauden kenttänä (`legacyMult?`): `legacyOf(…, seasonMult)`
- [x] Vitest: myrskyn vaikutus testiin, revontulisykli, sulaminen 72 h, kerroin (`winter.test.ts`,
      `season4.test.ts`, `legacy.test.ts`)
- Kesken: myrsky toimii korteissa (+1 menestys), mutta kartan sumu (`winterSight`) ei vielä lue
  kauden overlayta. Portin sulaminen on sääntöfunktio (`gateCounts`); Workerin Doom-siirrot ja
  portin sulkeminen eivät vielä kysy sitä
- [ ] `pnpm test && pnpm typecheck && pnpm lint:lines`

## Todennus

Vitest kellon kelauksella; Keepin Season-välilehti näyttää talven tilan sanoin.

## Ei tässä

Muut vuodenajat.
