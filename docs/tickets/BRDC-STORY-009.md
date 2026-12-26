# BRDC-STORY-009 — Loppuhirviö näyttäytyy pikkuhiljaa

| | |
|---|---|
| **Alue** | `core/src/cards/bosses.ts`, `nemesis.ts`, `content/nemeses.ts` |
| **Effort** | M |
| **Lähde** | Infinite 2026-12-26 (puhe): *"loppuhirviö alkaa näyttäytyä pikkuhiljaa"* · play-test v0.42.0 |
| **Riippuvuudet** | LORE-010, BALANCE-001 |
| **Status** | `done` 2026-12-26 — kentällä kokeilematta |

## 🔴 RED

Tervetulo lupaa *On the seventh, it wakes*, mutta loppuhirviö tulee missä luvussa tahansa kahden
aktin jälkeen. Simuloinnissa se kohdattiin 96 %:ssa kahdeksan kortin illoista, eli käytännössä joka
ilta. Pelitestissä se tuli luvuissa 1 ja 2. Seitsemäs luku ei tunnu miltään, kun sama hirviö on jo
lyöty kuudesti.

## 🟢 GREEN

- [x] Luvut 1–6: aktin jälkeen tulee **merkki** tai **airut**, joka kasvaa luku luvulta:
      ääni, jälki, varjo, käsi, kasvot, ääneen sanottu nimi
- [x] Jokaisella kolmesta loppuhirviöstä omat kuusi merkkiä omasta mytologiasta
- [x] Merkin voi kestää tai haastaa. Voitettu merkki opettaa jotain ja auttaa luvussa 7
- [x] *LAST MONSTER* vain luvussa 7
- [x] Kuva tulee pimeästä vaiheittain samassa tahdissa (`nemesis.ts` tekee tätä jo)
- [x] Simuloitu: luvuissa 1–6 loppuhirviö tulee 0 kertaa

## Tulos

18 merkkiä (`content/signs.ts`), kuusi kullekin loppuhirviölle. Merkki tulee ensimmäisen aktin
jälkeen tai viimeistään viidentenä korttina: kahta aktia ei enää ehdi joka ilta. Kaksi voitettua
merkkiä antaa yhden nopan lisää luvun 7 taisteluun, ja hirviön sivu näyttää, mitä on opittu.
`pnpm sim:tale`: 300 kävelijää, 21 iltaa, 8 korttia illassa, pelin oma moottori. Luvuissa 1–6 loppuhirviö tuli 0 kertaa, ja harkitseva voitti kohdatun loppuhirviön 82 %.
