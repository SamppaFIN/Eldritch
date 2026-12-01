# BRDC-STEPCOIN-001 — Askeleet valuuttana myytoskorteille

| | |
|---|---|
| **Alue** | `packages/core/src/cards/steps.ts`, trail-tilitys, HUD |
| **Vaihe** | 4 — Season 4: korttipeli (haara `season-4`) |
| **Effort** | S–M |
| **Riippuvuudet** | HAND-001, ADVENTURER-001 |
| **Lähde** | issue #3 |
| **Status** | `todo` |

## 🔴 RED

Askelia ei lasketa. PWA:ssa ei ole askelmittaria, ja APK anturineen on Vaihe 4. Issue #3:
askeleet ovat valuuttaa, jolla myytoskortteja ostetaan ja aktivoidaan; yksin pelaavan sanity
laskee hitaammin; klaanissa bossin voima skaalautuu pelaajamäärällä.

## 🟢 GREEN

- [ ] Askeleet = hyväksytty GPS-matka ÷ askelpituus 0,75 m (oletus). Vain `claude.md` §15:n
      suodattimen läpäisseet pisteet kerryttävät, joten väärennetty reitti ei tuota askelia
- [ ] Askelkukkaro kertyy kävellessä ja kuluu myytoskortin ostoon tai aktivointiin (`Card.cost`).
      Hinta 500 askelta, fast modessa 750: +2 noppaa testiin, Varjo +1. Pelitesti: 1,3 korttia
      per 12 min kävely ([`SEASON4-RULES.md`](../../files/SEASON4-RULES.md) §3)
- [ ] Yksin pelaavan sanity-menetys kerrotaan 0,75:llä (oletus)
- [ ] Klaanissa Reckoningin Muinainen skaalautuu jo pelaajamäärällä (`bossMaxHp`, 900 per
      valtakunta). Tarkistetaan, että `cards`-säännöt käyttävät samaa kaavaa, ei uutta
- [ ] Laskenta on yksi funktio, jonka APK:n askelmittari korvaa myöhemmin
- [ ] Vitest: 750 m → 1 000 askelta; hylätyt pisteet eivät kerrytä; solo-kerroin
- [ ] `pnpm test && pnpm typecheck && pnpm lint:lines`

## Todennus

Vitest; `sim`-reitti GPS-kohinalla (`gps-noise.json`) ei kerrytä hylättyjä pisteitä.

## Ei tässä

Laitteen askelmittari (Vaihe 4, `BRDC-APK-001`).
