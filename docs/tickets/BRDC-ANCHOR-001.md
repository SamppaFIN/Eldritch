# BRDC-ANCHOR-001 — Vanhat ankkurit kiinteinä kohtauksina

| | |
|---|---|
| **Alue** | `packages/core/src/cards/anchors.ts`, `data/questSites.ts` (luku), `rules/cityState.ts` (luku) |
| **Vaihe** | 4 — Season 4: korttipeli (haara `season-4`) |
| **Effort** | S–M |
| **Riippuvuudet** | FAST-001, LORE-001 |
| **Lähde** | issue #5 |
| **Status** | `todo` |

## 🔴 RED

Uusi sisältö syntyy reitistä, ja vanhat kiinteät paikat — Statue of the Boy, Fuming Lake,
kaupunkivaltiot, Finlaysonin piiput, Härmälän lentokenttä — hukkuvat satunnaisten kohtausten
alle. Ne, joiden ainoa toiminto on 4X:ää, katoaisivat `cards`-säännöillä kokonaan.

## 🟢 GREEN

- [ ] Ankkurit pysyvät kiinteinä pisteinä kaikille: `anchorQuestSites(null)` ja
      `anchorCityStates(null)` ennallaan
- [ ] Ankkurin säteellä (40 m, oletus) fast moden seuraava kohtaus on ankkurin oma kortti eikä
      reittisiemenen. Kerran päivässä per ankkuri
- [ ] Jokaisella ankkurilla vähintään yksi oma kohtauskortti; lore `BRDC-LORE-001`:stä (#9:
      "syvemmät tarinat")
- [ ] Ankkuri, jonka toiminto on 4X:ää (esim. kaupunkivaltion kauppa), näkyy kartalla ja toimii
      kohtauksena; 4X-toiminnon piilottaa `BRDC-RULESET-001`
- [ ] Vitest: ankkurin säteellä nostettu kortti on ankkurin; toinen kerta samana päivänä → reittisiemen
- [ ] `pnpm test && pnpm typecheck && pnpm lint:lines`

## Todennus

Vitest; e2e reitillä, joka kulkee Statue of the Boyn ohi.

## Ei tässä

Uudet ankkurit Härmälän ulkopuolelle.
