# BRDC-MODE-004 — Vain seikkailumoodi: valinta pois

| | |
|---|---|
| **Alue** | `apps/game/src/app/App.tsx`, `apps/game/src/features/mode/` (poistettu), `apps/game/e2e/hearth.ts` |
| **Vaihe** | Season 4 |
| **Effort** | S |
| **Riippuvuudet** | `BRDC-MODE-001` (valinta), `BRDC-SEASON-009` (nollaus siivoaa vanhat reittitallennukset) |
| **Status** | `done` — 2026-12-02 (v0.12.2) |

## 🔴 RED

Infinite 2026-12-02: *"Poistetaan Adventure-mode ja Route-mode valinta, vain pelkästään
seikkailumoodi."*

## 🟢 GREEN

- [x] Otsikkoruudusta suoraan Hearthiin: ei "Choose Your Path" -ruutua. Tallennus ilman
      moodia merkitään seikkailuksi matkalla (`App.nextView`), eikä ketään kysytä
- [x] `ModeSelect.tsx` ja `mode-select.css` poistettu
- [x] Ennen muutosta tehty reittitallennus pitää merkkinsä ja portituksensa, kunnes kauden
      nollaus (`BRDC-SEASON-009`) tyhjentää kausiavaimet; sen jälkeen kaikki ovat seikkailussa
- [x] e2e: `openMap(…, 'route')` kirjoittaa reittimerkin valmiiksi kuin vanha tallennus;
      `mode-select.spec.ts` todistaa, ettei valintaa näy ja tallennus on `adventure`

## 🔵 REFACTOR

Reittimoodin koodipolut (`isRoute`, Route Ledger) jäävät, kunnes nollaus on ajettu; sitten
ne voi purkaa omana tikettinään.
