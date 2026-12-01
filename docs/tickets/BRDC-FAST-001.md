# BRDC-FAST-001 — Fast mode: yksi kävely on kokonainen istunto (oletus)

| | |
|---|---|
| **Alue** | `packages/core/src/cards/pace.ts`, `packages/core/src/cards/routeMemory.ts`, reunakorttijono (UX-002), asetukset |
| **Vaihe** | 4 — Season 4: korttipeli (haara `season-4`) |
| **Effort** | L |
| **Riippuvuudet** | HAND-001, ADVENTURER-001, ROUTESEED-001, STEPCOIN-001 |
| **Lähde** | issue #7 (tupla #10) · Infinite 2026-12-01: fast mode on oletus |
| **Status** | `todo` |

## 🔴 RED

Yksi kävely ei ole peli-istunto. Kohtaamiset ovat harvinaisia ja sidottuja paikkaan
(`encounter.ts`), ja pitkä lenkki voi kulkea ilman yhtään yllätystä. Issue #7: 12 minuutin
kävely tuottaa vähintään 3 kohtaamista, 30 minuutin vähintään 8.

## 🟢 GREEN

- [ ] Tahdistus: uusi kohtaus, kun edellisestä on kulunut vähintään 3 min **ja** kävelty
      vähintään 150 m (oletukset). 12 min → 4, 30 min → 10 myös 3 km/h vauhdilla.
      Paikallaan seisominen ei tuota kohtauksia
- [ ] Kohtaus on kuvaus, valinta ja seuraus (`BRDC-HAND-001`), luettavissa alle 30 sekunnissa,
      yksi kerrallaan reunakorttina (`BRDC-UX-002`)
- [ ] Askelvaluutta kuluu nopeammin: myytoskortin hinta × 1,5 fast modessa (oletus)
- [ ] Reittimuisti: sama reitti eri päivinä nostaa myytoskortin todennäköisyyttä.
      Päällekkäisyys edellisten 7 päivän res 9 -soluihin; +10 %-yksikköä per toistopäivä,
      katto 50 % (oletukset)
- [ ] Sanity laskee normaalisti; tiheys tekee pelistä intensiivisemmän, ei kertoimet
- [ ] Fast mode on `cards`-kauden oletus; normaali tila valitaan asetuksista
- [ ] Testit `sim`-reiteillä: 12 min → ≥ 3, 30 min → ≥ 8, paikallaan → 0; sama GPX kahtena
      päivänä → toisena suurempi myytostodennäköisyys
- [ ] e2e 360 px: kohtauskortti aukeaa ja sulkeutuu yhdellä peukalolla
- [ ] `pnpm test && pnpm typecheck && pnpm lint:lines`

## Todennus

Vitest ja `sim/playback`; e2e reitin toistolla (`BRDC-SIM-002`); yksi oikea 12 minuutin
kävely ulkona puhelimella ennen kuin tiketti on `done`.

## Ei tässä

Kortit ja niiden sisältö (`BRDC-HAND-001`, `BRDC-LORE-001`). Ankkurit (`BRDC-ANCHOR-001`).
