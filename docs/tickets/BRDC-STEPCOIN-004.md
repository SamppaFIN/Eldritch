# BRDC-STEPCOIN-004 — Kortin osto askelmittarista

| | |
|---|---|
| **Alue** | `features/tale/StepBuy.tsx` (uusi), `TaleTerms.tsx`, `TaleHud.tsx`, `WalkBar.tsx`, `features/hud/settings.ts` |
| **Effort** | S |
| **Lähde** | Infinite 2027-01-01: *"Hyvin toimii, nyt testi kortinnottaminen pois ja kortin osto mekaniikka askelmittaria klikkaamalla.. siitä voi nostaa nyt 750 askeleella kortin"* |
| **Riippuvuudet** | STEPCOIN-003 |
| **Status** | `done` 2027-01-01 — kentällä kokeilematta |

## 🔴 RED

Kortin osto oli kokeilussa asetuskytkimen takana ja kävelypalkin omana nappina (STEPCOIN-003).

## 🟢 GREEN

- [x] Kokeilukytkin *Test · take a card for 750 steps* ja kävelypalkin nappi ovat poissa
- [x] Steps-ruudun napautus avaa sivun, jonka ensimmäinen asia on kortin osto 750 askeleella
- [x] Sivu kertoo ennen ostoa, paljonko jää tai paljonko jäisi velkaa ja montako metriä se on
- [x] Jos askeleet eivät riitä, nappi on lupaus: *I promise · buy for 750*
- [x] Kun osto ei käy, sivu sanoo miksi: ei kävelyä, kortti pöydällä, kortteja taskussa tai tarina lopussa
- [x] Ruudussa on plus, kun askeleet riittävät ja ostaa voi heti
- [x] Opas ja Steps-sivun teksti kertovat ostosta

## Toteutus

Hinta, velka ja sen maksu ovat samat kuin STEPCOIN-003:ssa (`credit.ts`, `takeCard`). Testitila jää
ennalleen: se antaa kortit ilmaiseksi ja vaihtaa päivän (SIM-004). Demossa ei osteta.
