# BRDC-SEASON-009 — Puhdas pöytä: Season 3:n tulokset nollataan Season 4:n avauksessa

| | |
|---|---|
| **Alue** | `apps/worker` (`/season/archive`, `/season/open`), `SeasonGate` (pakotettu retire), `scripts/season-admin.ps1` |
| **Vaihe** | Season 4 |
| **Effort** | S (koodi on jo olemassa: `BRDC-SEASON-002/004/007`) |
| **Riippuvuudet** | `BRDC-RULESET-001` (kausi `ruleset: 'cards'`), `BRDC-FAST-001` (esikatselulippu pois), `BRDC-MODE-004` |
| **Status** | `todo` — ajetaan, kun Season 4:n toteutus on valmis (Infinite 2026-12-02) |

## 🔴 RED

Infinite 2026-12-02: *"edellisen kauden tulokset voisi resetoida, että kaikki aloittaa
puhtaalta pöydältä"* ja *"Nollataan kun implementointi on valmis"*.

## Mitä nollautuu, mitä jää

- **Nollautuu:** jokaisen pelaajan kausiavaimet (maa, Keep, resurssit, taso, moodi) pakotetun
  retiren kautta (`retireKingdom` → `resetForSeason`), ja Workerin `player:*` ja shardit
  arkistoinnin `wipe:true`-ajossa. Kartta vapautuu kokonaan
- **Jää:** Chronicles ja Hall of Fame (Season 3:n tulokset näkyvät historiana), `FOREVER_KEYS`,
  asetukset ja Season 4:n esikatselutarina (`es3:tale-*`)

## Ajo-ohje (Infinite omalla koneella, `scripts/season-admin.bat`)

Admin-avain on `%USERPROFILE%\.es3-admin-key`; tässä ympäristössä ei ole Cloudflare-tunnuksia.

1. **2 Deploy the Worker** — viimeisin Worker käyttöön
2. **3 Status** — tarkista, että `/season` vastaa ja kausi on se, jonka luulet
3. **4 Archive** (kartta säilyy), era `Season 3` — kokeile ensin ja katso Chronicles
4. **5 Archive AND wipe**, era `Season 3`, kirjoita `WIPE` — kartta tyhjenee
5. **6 Open a season**: numero `4`, nimi `The Call of the Aurora`, siemen `s4-PÄIVÄYS`
6. Avaa peli: SeasonGate huomaa uuden kauden, tekee retiren ja tarjoaa uuden alun

Jos jotain menee pieleen: **8 Remove archived rows** poistaa arkistoajon rivit
(`archive-season-3-…`), ja ajo on idempotentti.

## 🟢 GREEN

- [ ] Season 4 valmis: säännöt Workerilla (`ruleset: 'cards'`), `?s4`-lippu pois
- [ ] Ajo-ohjeen vaiheet 1–6 ajettu
- [ ] Oma ja yhden kaverin puhelin: uusi alku, Season 3 näkyy Chroniclesissa
