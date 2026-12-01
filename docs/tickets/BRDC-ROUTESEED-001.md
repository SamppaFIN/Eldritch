# BRDC-ROUTESEED-001 — GPS-reitti siemenenä: sisältö mihin tahansa paikkaan

| | |
|---|---|
| **Alue** | `packages/core/src/cards/routeSeed.ts` |
| **Vaihe** | 4 — Season 4: korttipeli (haara `season-4`) |
| **Effort** | M |
| **Riippuvuudet** | HAND-001 |
| **Lähde** | issue #2 |
| **Status** | `todo` |

## 🔴 RED

Sisältö on sidottu Härmälään: worldseed, ankkurit ja kaupunkivaltiot seisovat Statue of the
Boyn ympärillä. Kävelijä Alaskassa tai Australiassa ei saa mitään. Issue #2: reitti on
siemen, ja ympäristö, kohtaamiset ja myytoskorttien sävy tulevat sijainnista.

## 🟢 GREEN

- [ ] `routeSeed(seasonSeed, day, cells)` johdetaan reitin kävellyistä res 9 -soluista.
      Sama reitti samana päivänä antaa saman siemenen kaikille pelaajille
- [ ] Sävy sijainnista ilman verkkoa: leveyspiirin vyöhyke (arktinen, pohjoinen, lauhkea,
      trooppinen, eteläinen) ja heksan maasto, jos se tunnetaan (`TerrainKind`), muuten
      `plain`. Sävy painottaa pakkaa, ei vaihda sitä
- [ ] Ei uutta verkkokutsua eikä avainta (`claude.md` §6 sääntö 9)
- [ ] Vitest: Härmälä (61,5 N), Anchorage (61,2 N, eri pituuspiiri) ja Alice Springs
      (23,7 S) tuottavat odotetun sävyn; sama syöte → sama tulos
- [ ] `pnpm test && pnpm typecheck && pnpm lint:lines`

## Todennus

Vitest kiinteillä koordinaateilla ja `sim/fixtures`-reiteillä.

## Ei tässä

Maaston haku verkosta Härmälän ulkopuolella. Ankkurit (`BRDC-ANCHOR-001`).
