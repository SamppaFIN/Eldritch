# BRDC-RULESET-001 — Sääntösetti on kauden kenttä: 4X tauolle, koodi säilyy

| | |
|---|---|
| **Alue** | `rules/season.ts`, `rules/surfaces.ts`, `apps/worker/src/seasonState.ts`, `features/territory/HearthPanel.tsx`, `scripts/season-admin.ps1` |
| **Vaihe** | 4 — Season 4: korttipeli (haara `season-4`) |
| **Effort** | M |
| **Riippuvuudet** | SEASON-002, ONBOARD-005 |
| **Lähde** | `BRDC-S4-000` kohdat 2–3 · Infinite 2026-12-01 |
| **Status** | `in-progress` — 2026-12-05 (v0.13.0): `Season.ruleset`, Worker, admin ja client-kytkin; 4X-pintojen suodatus ja talouden jäädytys tekemättä |

## 🔴 RED

Pelillä on yksi sääntösetti. Season 4 vaihtaa sen, mutta koodissa mikään ei kerro, millä
säännöillä kausi pelataan. 4X-pinnat näkyvät aina: `BuildPanel`, `ResearchPanel` ja
`ResearchDialog`, `SpellPanel`, `ManaPanel`, `TempleSchoolPanel` sekä Keepin
`KeepMasterworks`, `KeepCitizens`, `KeepGreat` ja `KeepResources`. Jos ne poistetaan,
palattavaa ei ole. Jos ne jätetään, uusi kausi on sama sekava peli kuin ennen.

## 🟢 GREEN

- [ ] Tagi `season-3-final` commitissa `bb71ebb` (v0.11.14). Vanha peli rakentuu tagista
- [x] `Season.ruleset?: Ruleset`, `type Ruleset = 'civ' | 'cards'`. Puuttuva kenttä on `'civ'`,
      joten Season 1–3 -tallennukset ja Workerin KV aukeavat ennallaan. `openSeason(…, ruleset)`
- [x] Worker `POST /season/open` hyväksyy `ruleset`in. `season-admin.ps1` kysyy sen (oletus
      `cards`, kun kauden numero on 4 tai suurempi)
- [ ] `rulesetAllows(ruleset, surface)` puhtaana funktiona, Vitest. `Surface` laajenee
      4X-pinnoilla: `works`, `research`, `rites`, `mana`, `wonders`, `citizens`,
      `masterworks`, `great`, `trade`, `yields`. Sama sauma kuin ONBOARD-005, ei uutta mekanismia
- [~] Client: `useTaleOn` avaa korttipelin, kun jaettu kausi on `cards` (tai `?s4`), ja
      korttipeli piilottaa jo Season 3:n HUDin, valikot ja kehotteet. v0.13.2 (Infinite 2026-12-05,
      *"disabloi heksat ja keep"*): kartta näyttää vain kävellyn maaston (`groundOnly`), heksa ei ole
      nappi, Keep, rajat, tuotot, rakennukset ja valtausefektit piilossa, valikosta pois Retire,
      Codex, Hall ja Clan. Valtaus pyörii yhä taustalla sumun avaajana. `shown`-suodatus puuttuu.
      Alkuperäinen: client suodattaa saman `shown`-funktion kautta: `cards`-säännöillä 4X-pinnat eivät näy
      Keepissä, heksakortissa eivätkä kartalla
- [ ] Talous jäätyy, ei nollaudu: tuotanto, varastot, rakennukset ja tutkimus jäävät
      IndexedDB:hen koskematta, eikä tilitys kerrytä 4X-resursseja `cards`-säännöillä.
      Ei `SAVE_VERSION`-nostoa, muutokset ovat lisääviä
- [ ] e2e: `civ`-kausi näyttää kaiken kuten v0.11.14; `cards`-kausi piilottaa 4X-pinnat;
      paluu `civ`iin näyttää vanhan valtakunnan ennallaan
- [ ] `pnpm test && pnpm typecheck && pnpm lint:lines` + `MSYS_NO_PATHCONV=1 pnpm build`

## Todennus

Vitest `rulesetAllows`ille ja `openSeason`ille; e2e molemmilla sääntöseteillä 360 px:ssä;
Season 3 -tallennus aukeaa `cards`-kaudella ilman virhettä.

## Ei tässä

Korttipeli itse (`BRDC-HAND-001` eteenpäin). Vanhan sääntösetin pelattavuus omana moodina:
Infinite 2026-12-01, ei nyt.
