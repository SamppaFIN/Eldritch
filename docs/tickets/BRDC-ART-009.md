# BRDC-ART-009 — Korttiteema ja äänet: oma ilme kaavoista

| | |
|---|---|
| **Alue** | Claude Design -artefakti (teema) · `packages/ui/src/styles/tokens.css` · uusi `CardFace.tsx` · `features/fx` |
| **Vaihe** | 4 — Season 4: korttipeli (haara `season-4`) |
| **Effort** | M–L |
| **Riippuvuudet** | teema: — · kytkentä peliin: HAND-001 |
| **Lähde** | Infinite 2026-12-01: korttiteema Claude Designilla, hienot ääniefektit, viivoja ja matemaattisia kaavoja; tekniikat Infinite-portfoliosta |
| **Status** | `in-progress` — teema Claude Designissa 2026-12-01 (*Kävelijän tarinat — korttiteema*, https://claude.ai/artifact/LQtxTxh5Nuh6sqEFXVMFt6), odottaa Infiniten hyväksyntää |

## 🔴 RED

Korttipelillä ei ole omaa ilmettä. Infinite haluaa Lovecraft-lautapelien tunnelman, hienot
ääniefektit ja viivagrafiikkaa matemaattisista kaavoista, mutta ei kopioitua grafiikkaa eikä
tavaramerkittyjä nimiä.

## 🟢 GREEN

- [ ] Teema Claude Designissa: kortin anatomia jokaiselle `kind`ille (kohtaus, esine, taito,
      loitsu, myytos, hulluus): kehys, otsikko, lore-teksti, hinta askelina ja testirivi
- [ ] Grafiikka koodista: viivat ja kuviot generoidaan kaavoista (Metatronin kuutio,
      ruusukäyrät, Lissajous-käyrät, kultainen spiraali) stroke-SVG:nä, `claude.md` §12:n mukaisesti
- [ ] Värit vain `tokens.css`:stä (§13). Uudet korttivärit lisätään tokeneiksi OKLCH:na.
      Ehdotus kankaalla: `--card-spell: oklch(0.78 0.12 300)`, `--card-horror: oklch(0.66 0.17 318)`,
      `--card-madness: oklch(0.74 0.17 350)`. Kaikki lajivärit ovat mitattuna ≥ 4,9:1 kortin pinnalla
- [ ] Äänet syntetisoidaan `AudioContext`illa: kortin nosto, käännös, testin onnistuminen ja
      epäonnistuminen sekä sanity-isku. Ei äänitiedostoja; mykistys asetuksista
      (`BRDC-S4-000` kohta 7)
- [ ] Lisenssi: ei nimeä "Arkham Horror", ei Fantasy Flightin tai Asmodeen grafiikkaa,
      korttikehyksiä eikä hahmoja, ei niiden jäljitelmiä
- [ ] Kytkentä peliin `BRDC-HAND-001`:n jälkeen: `CardFace.tsx` alle 400 riviä, kuvakaappaus
      360 px:ssä, kontrasti 4.5:1 mitattuna, `prefers-reduced-motion` kunnioitettu
- [ ] `pnpm test && pnpm typecheck && pnpm lint:lines`

## Todennus

Infinite hyväksyy teeman Claude Designissa ennen kytkentää; e2e-kuvakaappaus jokaisesta korttityypistä.

## Ei tässä

Korttien sisältö (`BRDC-LORE-001`).
