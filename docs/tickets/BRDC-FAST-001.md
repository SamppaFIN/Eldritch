# BRDC-FAST-001 — Fast mode: yksi kävely on kokonainen istunto (oletus)

| | |
|---|---|
| **Alue** | `packages/core/src/cards/pace.ts`, `packages/core/src/cards/routeMemory.ts`, reunakorttijono (UX-002), asetukset |
| **Vaihe** | 4 — Season 4: korttipeli (haara `season-4`) |
| **Effort** | L |
| **Riippuvuudet** | HAND-001, ADVENTURER-001, ROUTESEED-001, STEPCOIN-001 |
| **Lähde** | issue #7 (tupla #10) · Infinite 2026-12-01: fast mode on oletus |
| **Status** | `in-progress` — esikatselu 2026-12-01 `?s4`-lipun takana (`features/tale/`): tahdistus, värinä + 432/648 Hz merkkiääni, e2e 360 px. 2026-12-05 (v0.13.0) reittimuisti ja *rauhallinen tahti*. Puuttuu oikea ulkokävely |

## 🔴 RED

Yksi kävely ei ole peli-istunto. Kohtaamiset ovat harvinaisia ja sidottuja paikkaan
(`encounter.ts`), ja pitkä lenkki voi kulkea ilman yhtään yllätystä. Issue #7: 12 minuutin
kävely tuottaa vähintään 3 kohtaamista, 30 minuutin vähintään 8.

## 🟢 GREEN

- [x] Tahdistus (pelitestattu, [`SEASON4-RULES.md`](../../files/SEASON4-RULES.md) §3 ja §8):
      esinäytös alussa; ensimmäinen kohtaus 1 min ja 50 m jälkeen; sitten kun on kulunut
      ≥ 2¾ min **ja** kävelty ≥ 130 m; loppukortti aina, ilman testiä. Simuloitu: 12 min →
      4,9 korttia (min 3), 30 min → 10,6 (alle 8 vain 0,01 %:ssa). Paikallaan seisominen ei
      tuota kohtauksia
- [x] Asetus *rauhallinen tahti*: matkaraja 80 m alle 2,8 km/h kävelijöille. Kytkin repussa
      (`TalePack`), koska Season 3:n asetusvalikko on piilossa tarinan aikana (v0.13.0)
- [ ] Turvallisuus: kortti odottaa ilman aikarajaa, saapumisesta värinä ja ääni; enintään
      45 sanaa ja yksi napautus; mikään ei vaadi juoksemista eikä ruudun katsomista liikkeessä
- [ ] Kohtaus on kuvaus, valinta ja seuraus (`BRDC-HAND-001`), luettavissa alle 30 sekunnissa,
      yksi kerrallaan reunakorttina (`BRDC-UX-002`)
- [x] Askelvaluutta kuluu nopeammin: myytoskortin hinta × 1,5 fast modessa (oletus)
- [x] Reittimuisti: sama reitti eri päivinä nostaa myytoskortin todennäköisyyttä.
      🟡 Myytoskortti tulee käteen ilmaisena (enintään 2) ja pelataan ennen askelia (`cards/route.ts`).
      Päällekkäisyys edellisten 7 päivän res 9 -soluihin; +10 %-yksikköä per toistopäivä,
      katto 50 % (oletukset)
- [x] Sanity laskee normaalisti; tiheys tekee pelistä intensiivisemmän, ei kertoimet
- [~] Fast mode on `cards`-kauden oletus. Normaalia tilaa ei ole: sääntösetti ei kerro, mitä
      se korttipelissä tekisi (Infinite päättää)
- [x] Testit: 12 min → ≥ 3, 30 min → ≥ 8, paikallaan → 0, rauhallinen tahti hitaalle
      (`winter.test.ts`); sama reitti kahtena päivänä → ilmainen myytos (`route.ts`, `season4.test.ts`)
- [x] e2e 360 px: kohtauskortti aukeaa ja sulkeutuu yhdellä peukalolla (`season4-tale.spec.ts`)
- [ ] `pnpm test && pnpm typecheck && pnpm lint:lines`

## Todennus

Vitest ja `sim/playback`; e2e reitin toistolla (`BRDC-SIM-002`); yksi oikea 12 minuutin
kävely ulkona puhelimella ennen kuin tiketti on `done`.

## Ei tässä

Kortit ja niiden sisältö (`BRDC-HAND-001`, `BRDC-LORE-001`). Ankkurit (`BRDC-ANCHOR-001`).
