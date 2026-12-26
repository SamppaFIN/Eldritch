# BRDC-SIM-004 — Testitila: kortti ilman kävelyä

| | |
|---|---|
| **Alue** | `features/tale/WalkBar.tsx`, `TaleLayer.tsx`, `features/hud/settings.ts` |
| **Effort** | S |
| **Lähde** | Infinite 2026-12-26 (puhe): tätä alkuvaihetta varten nappi, jolla saa nostettua kortin kävelemättä, testausta varten |
| **Riippuvuudet** | — |
| **Status** | `done` 2026-12-26 — kentällä kokeilematta |

## 🔴 RED

*Next card →* on olemassa, mutta oikealla kävelyllä se näkyy vain, jos laite on avattu joskus
osoitteella `?s4` (`TaleLayer`: `canSkip={demo || previewOn()}`). Muuten ensimmäinen kortti vaatii
60 s ja 50 m, seuraavat 165 s ja 130 m.

## 🟢 GREEN

- [x] Settingsissä kytkin **Test mode: cards without walking**, oletuksena pois
- [x] Päällä: *Next card →* näkyy oikealla kävelyllä, ja luku saa vaihtua joka tarinassa, jotta
      koko kaaren voi testata yhdeltä istumalta (FAST-006 rajaa sen muuten kerran päivään)
- [x] Palkissa lukee *Test mode*, ettei testiä luulla kävelyksi
- [x] Pois päältä mikään ei muutu

## Sivulöydös

Kaksi paikallaan aloitettua tarinaa sai saman tunnuksen, joten toisen illan esiluku jäi näyttämättä.
Tunnus sisältää nyt myös kerrottujen tarinoiden määrän (`begin.ts`).
