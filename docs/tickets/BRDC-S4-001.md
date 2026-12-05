# BRDC-S4-001 — Pelitestin korjaukset: korttipeli kertoo omat sääntönsä

| | |
|---|---|
| **Alue** | `packages/core/src/cards/` (`hints.ts`, `tale.ts`, `ending.ts`) · `apps/game/src/features/tale/` · `features/help/helpTale.ts` · `features/hud/SettingsMenu.tsx` · `features/hearth/Hearth.tsx` · `app/MapView.tsx` |
| **Vaihe** | Season 4 |
| **Effort** | M |
| **Riippuvuudet** | `BRDC-FAST-001`, `BRDC-RULESET-001` |
| **Lähde** | Pelitestaaja 2026-12-05, `files/playtest/reports/2026-12-05-season4-v0132.md` (2,9/5) · Infinite 2026-12-05: *"nyt sitten korjaukset, että saadaan pelin arvosana lähemmäks 5/5"* |
| **Status** | `done` — v0.13.4 (2026-12-05) |

Raportin kymmenen löydöstä yhdessä tiketissä; raportin ehdottamat tunnukset suluissa.

## 🔴 RED → 🟢 GREEN

1. **Peli opettaa 4X:ää** (ONBOARD-007). Guiden etusivu on Season 4:ssä *The tale*: viisi sivua
   (*How the Tale Plays, Dice and What Helps, The Shadow and the Acts, Mind, Horror and Insanity,
   Your Pack*), luvut luetaan säännöistä. 4X-sivut ja Reference eivät näy. Hearth-nappi on
   *Begin the tale here* ja teksti kertoo tarinasta. Prelude kertoo kilpajuoksun säännön.
2. **Kartta** (MAP-010). Anchor Stone -laikku ja temppelimerkit pois (`NO_PLACES`), demo piirtää
   kävelynsä viivan (`useDemoTrail`). Guide kertoo, mitä maastomerkit tarkoittavat.
3. **☰-valikko** (HUD-007). Korttikaudella näkyvät Sound, Vibration, Calm pace, Daylight, Guide
   (*How the tale plays*), What's new, Report a bug ja Delete progress. Valikko ja Guide
   avautuvat kortin ja laattojen päälle.
4. **Valintahetki** (CARD-007). Vaihtoehto näyttää noppamäärän, *need N* ja palkinnon
   (*+N clues*); mahdoton vaihtoehto on harmaa. Ensimmäinen kortti kertoo, että 5 tai 6 on
   menestys. *Deeper?* kertoo hinnan ja palkinnon. Toinen tuuli näkyy.
5. **Tulos** (CARD-008). Tuloslista näyttää vain valinnan jälkeiset muutokset; *"no Mind lost"*
   korvaa *"−1 Mind"* -rivin. Seuraaja näkyy HUD:ssa. Löytö ja perintö kertovat vaikutuksensa
   (`cardEffect`). Steps-palkki täyttyy kohti seuraavaa Mythos-korttia.
6. **Next card →** (FAST-002). Vain demossa ja `?s4`-esikatselussa; oikea kävely odottaa jalkoja.
7. **Loppukortti** (S4-001). Ensimmäinen rivi on tuomio (`verdictOf`), epilogi valitaan sen
   mukaan. Huomisen otsikko tulee paikallisesta siemenestä, jos Worker ei vastaa.
8. **Epäonnistumiset** (S4-002). Uuden seikkailijan kaksi ensimmäistä korttia vaativat yhden
   menestyksen (`GENTLE_CARDS`), ilman lumimyrskyä.
9. **Walk on piiloon** (HUD-008). Kortin ja repun pääpainike on kiinnitetty alareunaan; *True
   thing* on taitettu.
10. **Luettavuus** (HUD-009). Laatoilla ja siruilla peittävä tausta; laattojen numerot
    leipätekstin fontilla, jotta 7 ei näytä sulkeelta.

## Testit

- `packages/core`: *play-test 2026-12-05: the card says what it means* (`tale.test.ts`)
- `apps/game`: *the tale pages* (`help.test.ts`) — sivut selittävät kortin sanat eivätkä puhu
  hekseistä, Keepistä tai resursseista
- e2e: `season4-tale`, `tale`, `guide`, `standards`, `map`, `trail`, `opening`

## Avoimet päätökset Infinitelle

Raportin kysymykset: tarkoittaako *Next card →* esikatselussa jäädä, Hearth-ruutu kokonaan pois,
maastomerkit, demon kiinteä järjestys, tervetuloruutu esikatselussa.
