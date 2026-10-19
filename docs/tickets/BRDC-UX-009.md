# BRDC-UX-009 — Kenttäkorjaukset: ei More-nappia, anomalia avautuu napautuksella, portit näkyvät sumussa

| | |
|---|---|
| **Alue** | `features/territory/CellActions.tsx`, `useAnomaly.ts`, `CellPanel.tsx`, `useShownCells.ts`; `data/gateStore.ts` (`gates.open()`) |
| **Vaihe** | 3 — Season 3, kenttäpalaute ennen uusia designeja |
| **Effort** | S |
| **Riippuvuudet** | BRDC-UX-005 (More-taitto, nyt purettu), BRDC-EVENT-001 (anomaliat), BRDC-DOOM-002 (portit) |
| **Lähde** | Infinite 2026-10-19: *"ainakin nuo more napit on jotenkin turhia. Tee anomaliesista sellainen minkä tutkiminen aloitetaan suoraan klikkaamalla heksaa. Lisäksi haluan nähdä joka portaalin kartalla vaikka ei olisikaan minun mailla."* |
| **Status** | `done` — 2026-10-19 (v0.11.14) |

## 🔴 RED

1. Heksakortti näytti kolme toimintoa ja piilotti loput *More · N* -napin taakse (UX-005).
   Paina, etsi, paina — turha välivaihe.
2. Anomalian tutkiminen vaati kolme painallusta: heksa → *Anomaly* → *Investigate*.
3. Portti avautuu 1–3 renkaan päähän omasta rajasta, mutta sumu peitti sen heksan:
   sitä ei piirretty eikä sitä voinut napauttaa.

## 🟢 GREEN

- [x] *More*-taitto poistettu: kaikki heksan toiminnot näkyvät suoraan rivissä
      (e2e `cell-actions.spec.ts`: Ward näkyy heti, More-nappia ei ole; `opening`/`guide` päivitetty)
- [x] Napautus on teko: heksan valinta aloittaa nukkuvan anomalian tutkimuksen, ja valmiin
      tutkimuksen löytö otetaan samalla napautuksella. Kortti avautuu anomalia-osioon, jossa
      näkyy edistyminen tai syy (esim. ruokaa liian vähän). Tarinan valinnat odottavat yhä
      korttia. Kerran per napautus: kortin sulkeminen ja uusi napautus toimii uudestaan
      (e2e `anomaly-tap.spec.ts`: seisot anomaliaheksalla, *Here* → *Studying it…*)
- [x] Avoin portti nostaa sumun omalta heksaltaan, missä tahansa se seisoo:
      `gates.open()` lukee porttien paikat yhdellä luvulla (ei pussia, ei lukkoa) —
      `gates.view` oli niin hidas, että kartan päivitys hylkäsi sen tuloksen joka kolmannella
      kerralla (e2e `fog.spec.ts` +1, toistettu 6/6; `gate.repo.test.ts` +1)
- [x] `pnpm test` (2123) · `pnpm typecheck` · `pnpm lint:lines` · build

## Ei tässä

Muiden pelaajien portit: portit ovat valtakuntakohtaisia eivätkä kulje jaetussa
maailmassa. Käyttöliittymän kokonaisuudistus odottaa Infiniten uusia designeja.
