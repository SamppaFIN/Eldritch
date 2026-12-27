# BRDC-FAST-007 — Päätetty kävely jatkuu samasta aktista

| | |
|---|---|
| **Alue** | `core/src/cards/resume.ts` (uusi), `ending.ts`, `peril.ts`, `features/tale/taleFlow.ts`, `useTale.ts`, `WalkBar.tsx`, `TaleSince.tsx` |
| **Effort** | S–M |
| **Lähde** | Infinite 2026-12-27: *"Jos laitan End Walk, niin peli jotenkin tuntuu alkavan alusta eikä mene seuraavaan aktiin."* |
| **Riippuvuudet** | LORE-010 |
| **Status** | `done` 2026-12-27 — kentällä kokeilematta |

## 🔴 RED

Toistettu v0.43.0:lla, akti 2, 2 johtolankaa, Varjo 3:

| Mitä pelaaja tekee | Mitä tapahtui |
|---|---|
| *End the walk*, sitten *Begin now* samana päivänä | sama luku, mutta akti 1, 0 johtolankaa, Varjo 0 |
| *End the walk*, sitten 20 m kotiin päin | uusi tarina alkoi itsestään |
| Seuraavana aamuna *Begin now* ennen ensimmäistä askelta | luku 1 uudestaan: peli luki päivän eilisen reitin viimeisestä pisteestä |

Esiluku lupasi *Same day, same chapter*, mutta vain luvun numero säilyi. Samalla päättäminen oli
porsaanreikä: se nollasi Varjon ja maksoi yön kokemuksen joka kerta.

## 🟢 GREEN

- [x] Saman päivän seuraava kävely jatkaa samasta aktista: johtolangat, Varjo, haavat, Seuraaja,
  nähdyt kortit ja käytetyt kyvyt säilyvät
- [x] Päättäminen maksaa vain uuden osan: ei toista palkintoa, yötä eikä kauhukorttia samasta
- [x] Epilogi sanoo, mitä jää odottamaan: *Later today · Act 2 goes on from 2/4 clues*
- [x] Kävelypalkki sanoo *Walk ended*, *Act 2 waits at 2/4 clues*, ja nappi *Go on with Act 2*
- [x] Päätetty kävely ei jatku itsestään 30 minuuttiin
- [x] Uusi päivä avaa seuraavan luvun, myös ennen ensimmäistä askelta, ja esiluku sanoo sen:
  *A new day, a new chapter, from its first act.*
- [x] Testitila avaa yhä luvun joka tarinalle; uusi peli ja uusi hahmo eivät peri vanhaa tarinaa
- [ ] Oikea kävely: päätä, kävele kotiin, jatka illalla

## Toteutus

`endTale` palauttaa `paused`-tarinan, jonka `settled` muistaa jo maksetut. `goesOn` ratkaisee,
jatkuuko se: sama päivä, sama hahmo, sama luku, ei testitilaa, eikä loppuhirviötä ole kohdattu.
Kesken jäänyt tarina ei kasvata kerrottujen määrää, ennen kuin se päätetään uudestaan.
Napautukset lukevat seinäkelloa (`now`), eivät reitin viimeistä pistettä (`at`).
