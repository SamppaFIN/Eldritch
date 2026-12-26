# BRDC-SIM-004 — Testitila: kortti ilman kävelyä

| | |
|---|---|
| **Alue** | `features/tale/WalkBar.tsx`, `TaleLayer.tsx`, `features/hud/settings.ts` |
| **Effort** | S |
| **Lähde** | Infinite 2026-12-26 (puhe): tätä alkuvaihetta varten nappi, jolla saa nostettua kortin kävelemättä, testausta varten |
| **Riippuvuudet** | — |
| **Status** | `todo` |

## 🔴 RED

*Next card →* on olemassa, mutta oikealla kävelyllä se näkyy vain, jos laite on avattu joskus
osoitteella `?s4` (`TaleLayer`: `canSkip={demo || previewOn()}`). Muuten ensimmäinen kortti vaatii
60 s ja 50 m, seuraavat 165 s ja 130 m.

## 🟢 GREEN

- [ ] Settingsissä kytkin **Test mode: cards without walking**, oletuksena pois
- [ ] Päällä: *Next card →* näkyy oikealla kävelyllä, ja luku saa vaihtua joka tarinassa, jotta
      koko kaaren voi testata yhdeltä istumalta (FAST-006 rajaa sen muuten kerran päivään)
- [ ] Palkissa lukee *Test mode*, ettei testiä luulla kävelyksi
- [ ] Pois päältä mikään ei muutu
