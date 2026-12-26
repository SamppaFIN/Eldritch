# BRDC-STORY-009 — Loppuhirviö näyttäytyy pikkuhiljaa

| | |
|---|---|
| **Alue** | `core/src/cards/bosses.ts`, `nemesis.ts`, `content/nemeses.ts` |
| **Effort** | M |
| **Lähde** | Infinite 2026-12-26 (puhe): *"loppuhirviö alkaa näyttäytyä pikkuhiljaa"* · play-test v0.42.0 |
| **Riippuvuudet** | LORE-010, BALANCE-001 |
| **Status** | `todo` |

## 🔴 RED

Tervetulo lupaa *On the seventh, it wakes*, mutta loppuhirviö tulee missä luvussa tahansa kahden
aktin jälkeen. Simuloinnissa se kohdattiin 96 %:ssa kahdeksan kortin illoista, eli käytännössä joka
ilta. Pelitestissä se tuli luvuissa 1 ja 2. Seitsemäs luku ei tunnu miltään, kun sama hirviö on jo
lyöty kuudesti.

## 🟢 GREEN

- [ ] Luvut 1–6: kahden aktin jälkeen tulee **merkki** tai **airut**, joka kasvaa luku luvulta:
      ääni, jälki, varjo, käsi, kasvot, ääneen sanottu nimi
- [ ] Jokaisella kolmesta loppuhirviöstä omat kuusi merkkiä omasta mytologiasta
- [ ] Merkin voi kestää tai haastaa. Voitettu merkki opettaa jotain ja auttaa luvussa 7
- [ ] *LAST MONSTER* vain luvussa 7
- [ ] Kuva tulee pimeästä vaiheittain samassa tahdissa (`nemesis.ts` tekee tätä jo)
- [ ] Simuloitu: luvuissa 1–6 loppuhirviö tulee 0 kertaa
