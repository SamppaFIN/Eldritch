# 🎫 Toteutustiketit — Eldritch Sanctuary v3

Lähde: `files/MASTERPLAN.md` · `files/CLAUDE.md` · `files/EXTRACTION.md` · `files/PROMPTS.md`
Luotu: 2026-08-26

**Tämä on tikettien totuuden lähde.** `claude.md` (repon juuri) on projektin
työskentelysääntöjen totuuden lähde. Ne on yhdistetty 2026-08-26 — ristiriitoja ei ole,
ja jos sellainen syntyy, se korjataan heti eikä kirjata muistiin.

---

## Rajaus: ensin GitHub-hostattava versio

Vaiheet **0–2** tuottavat pelattavan pelin, joka toimii **staattisena sivuna GitHub
Pagesissa ilman backendia**. Ei Supabasea, ei tilejä, ei verkkoa. Kaikki tila selaimessa
(IndexedDB + localStorage).

> **Vaiheen 2 hyväksymisportti on projektin tärkein hetki:**
> kävele korttelin ympäri → alue täyttyy. Kävele sama reitti huomenna → alue vahvistuu.
> Kelaa aikaa 20 vrk → alue vapautuu. **Peli on olemassa.**

Vaihe 2 on läpi selaimessa, ja Infinite avasi jatkon 2026-08-31: **4X-sisältö ennen
Supabasea.** Vaihe 3 on nyt Sivilisaatio — rakennukset, teknologia, mana, ihmeet — ja se
ajetaan yhä ilman backendia. Datan jako hoidetaan cronilla ja `world.json`illa
(`BRDC-SHARE-001`). Supabase kutistuu tilausmallin dataan ja chattien persistointiin,
ja se on nyt Vaihe 5.

Ennen sitä on yksi portti, joka ei ole neuvoteltavissa: **`BRDC-MOBILE-001`.** Peli on
todennettu selaimessa ja simuloidulla GPS:llä, eikä kukaan ole vielä kävellyt korttelia
puhelin taskussa. 15 viikkoa sisältöä sellaisen rungon päälle on täsmälleen v2:n virhe.

---

## Tiketit

### ⏸️ Jäissä

| ID | Nimi | Effort | Riippuvuudet | Huom |
|---|---|:---:|---|---|
| [BRDC-SEC-000](BRDC-SEC-000.md) | Vuotaneiden avainten rotaatio | S | — | ⏸️ **siirretty Vaiheeseen 3** — Vaiheet 0–2 eivät käytä yhtään avainta |

### 🧱 Vaihe 0 — Perustus (GitHub Pages pystyyn)

| ID | Nimi | Effort | Riippuvuudet |
|---|---|:---:|---|
| [BRDC-SETUP-001](BRDC-SETUP-001.md) | Monorepo, pnpm workspaces, TS strict | M | — |
| [BRDC-SETUP-002](BRDC-SETUP-002.md) | Design-tokenit ja fontit — yksi tiedosto | M | SETUP-001 |
| [BRDC-SETUP-003](BRDC-SETUP-003.md) | `GameRepository`-rajapinta ja tyypit | S | SETUP-001 |
| [BRDC-SETUP-004](BRDC-SETUP-004.md) | Aloitusnäkymä — "Begin the Awakening" | S | SETUP-002 |
| [BRDC-SETUP-005](BRDC-SETUP-005.md) | GitHub Pages -deploy (CI) | S | SETUP-004 |
| [BRDC-PERSIST-001](BRDC-PERSIST-001.md) | `es3:*`-nimiavaruus ja `SAVE_VERSION` | S | SETUP-003 |

**Portti V0:** ✅ **läpi** — https://samppafin.github.io/Eldritch/

### 🗺️ Vaihe 1 — Kartta ja ley-line

| ID | Nimi | Effort | Riippuvuudet |
|---|---|:---:|---|
| [BRDC-GEO-001](BRDC-GEO-001.md) | Geometriaydin: haversine, nopeus, suodatus | M | SETUP-001 |
| [BRDC-SIM-001](BRDC-SIM-001.md) | GPS-simulaattori ja reittifixturet | M | GEO-001 |
| [BRDC-MOCK-001](BRDC-MOCK-001.md) | `MockRepository` — IndexedDB + siemendata | M | SETUP-003, PERSIST-001 |
| [BRDC-MAP-001](BRDC-MAP-001.md) | MapLibre, tumma karttatyyli | M | SETUP-002 |
| [BRDC-TRAIL-001](BRDC-TRAIL-001.md) | Sijainnin seuranta ja jäljen tallennus | M | GEO-001, MOCK-001, MAP-001 |
| [BRDC-TRAIL-002](BRDC-TRAIL-002.md) | Ley-linen renderöinti hehkulla | S | TRAIL-001 |
| [BRDC-HUD-001](BRDC-HUD-001.md) | HUD: taso, XP, matka, GPS-tarkkuus | S | TRAIL-001 |

**Portti V1:** ⏳ **odottaa** — kävele ulkona 10 min **lentokonetilassa**. Jälki seuraa ja
säilyy reloadin yli. *Tätä ei voi ajaa koneelta: se vaatii puhelimen ja ulko-oven.*
Kaikki seitsemän tikettiä on koodattu ja todennettu siltä osin kuin selain voi todentaa.

### 🔷 Vaihe 2 — Aluevaltaus

| ID | Nimi | Effort | Riippuvuudet |
|---|---|:---:|---|
| [BRDC-CLAIM-001](BRDC-CLAIM-001.md) | Lenkin tunnistus (`loopDetection`) | L | GEO-001, SIM-001 |
| [BRDC-CLAIM-002](BRDC-CLAIM-002.md) | Polygoni → H3-solut (res 11) | S | CLAIM-001 |
| [BRDC-CLAIM-003](BRDC-CLAIM-003.md) | Valtaus ja piiritysmalli (`capture`) | L | CLAIM-002 |
| [BRDC-CLAIM-004](BRDC-CLAIM-004.md) | Rappeutuminen ja vapautuminen (`decay`) | M | CLAIM-003 |
| [BRDC-CLAIM-005](BRDC-CLAIM-005.md) | `MockRepository`: closeLoop, getCells, aikakelaus | M | CLAIM-004, MOCK-001 |
| [BRDC-CLAIM-006](BRDC-CLAIM-006.md) | Heksojen renderöinti kartalle | M | CLAIM-005, MAP-001 |
| [BRDC-HUD-002](BRDC-HUD-002.md) | HUD: omistetut solut, vahvin alue | S | CLAIM-006, HUD-001 |

**Portti V2:** ✅ **läpi selaimessa** — kortteli täyttyy (`claim.spec.ts`), huominen
vahvistaa ja 16 vrk vapauttaa (`decay.spec.ts`, kellon kelauksella). **Peli on olemassa.**
Ulkona kävelty todennus on yhä tekemättä, kuten V1:kin.

### 🔀 Vaihe 2.5 — suunnanmuutos (`PIVOT-2026-08-27.md`)

Uusista suunnittelumuistiinpanoista ja ensimmäisestä ulkotestistä. Perustelut ja
hylätyt vaihtoehdot: [PIVOT-2026-08-27.md](PIVOT-2026-08-27.md).

| ID | Nimi | Effort | Riippuvuudet |
|---|---|:---:|---|
| [BRDC-HEARTH-001](BRDC-HEARTH-001.md) | Seikkailu alkaa kotipesän hyväksymisestä | M | GROW-001, DWELL-001 |
| [BRDC-GROW-001](BRDC-GROW-001.md) | Vierekkäisyyskasvu: alue laajenee askelittain | M | CLAIM-003, CLAIM-005 |
| [BRDC-DWELL-001](BRDC-DWELL-001.md) | Vietetty aika → Ankkurikivi ja temppelit | M | GROW-001 |
| [BRDC-VIGIL-001](BRDC-VIGIL-001.md) | Vigil: raja pysyy totena taskussa | M | GROW-001, DWELL-001 |
| [BRDC-AWAKEN-001](BRDC-AWAKEN-001.md) | Sulkeutuminen on tapahtuma: ilmoitus + heksojen paljastus | S | CLAIM-006 |
| [BRDC-TERRAIN-001](BRDC-TERRAIN-001.md) | Maasto → resurssit → alueen kehitys | L | GROW-001 |
| [BRDC-WARD-001](BRDC-WARD-001.md) | Resurssien käyttö: solun vahvistaminen | M | TERRAIN-001, CLAIM-004 |
| [BRDC-WAGER-JSON-001](BRDC-WAGER-JSON-001.md) | Haasta kaveri: moninpeli ilman palvelinta | M | CLAIM-005, HEARTH-001 |
| [BRDC-WAGER-BATTLE-001](BRDC-WAGER-BATTLE-001.md) | Taistelu clientillä · muuri vai örkit | M | WAGER-JSON-001 |
| [BRDC-INSPECT-001](BRDC-INSPECT-001.md) | Maan tieto: heksan popup ja klikattava kotipesä | M | WARD-001, TERRAIN-001 |

### 📱 Vaihe 2.6 — Mobiili ja jaettu maailma

Infiniten linjaus 2026-08-31: *"tällä hetkellä tärkeintä on saada mobiilikokemus
täydelliseksi"*. Tämä vaihe menee kaiken 4X-sisällön edelle.

| ID | Nimi | Effort | Riippuvuudet |
|---|---|:---:|---|
| [BRDC-MOBILE-001](BRDC-MOBILE-001.md) | Mobiilikokemus täydelliseksi | L | koko Vaihe 2.5 |
| [BRDC-SHARE-001](BRDC-SHARE-001.md) | Cron ja `world.json` — jaettu maailma ilman palvelinta | M | WAGER-JSON-001 |
| [BRDC-CASTLE-001](BRDC-CASTLE-001.md) | Linna: julkinen kasvo, joka ei ole kotiovi | M | HEARTH-001, SHARE-001 |
| [BRDC-ASCII-001](BRDC-ASCII-001.md) | Kartta ASCII-merkkeinä | M | TERRAIN-002, SHARE-001 |
| [BRDC-SCALE-001](BRDC-SCALE-001.md) | Lukupolku on täysi skannaus — korjaus ennen jakamista | L | MOCK-001, CLAIM-005, CLAIM-006 |

**Portti V2.6:** ⬜ kävele kortteli ympäri oikealla GPS:llä, näyttö välillä pois, ja
kirjaa mitattu akunkulutus. Tämä on Vaiheiden 1 ja 2 ulkoportti, jota ei ole vielä ajettu.

### 🏛️ Vaihe 3 — Sivilisaatio

Lähde: **Infiniten kehityssuunnitelma 2026-08-31** (Eldritch 4X). Jokainen suunnitelman
osio on alla tikettinä; suunnitelman omat tunnukset (R1–R3, M1–M4, …) on merkitty
tikettien `Lähde`-riveille, jotta mitään ei katoa matkalla.

**Perusta** — nämä ensin, tai kaikki muu kirjoitetaan kahdesti:

| ID | Nimi | Effort | Riippuvuudet |
|---|---|:---:|---|
| [BRDC-ECON-001](BRDC-ECON-001.md) | ✅ Yhdeksän resurssia ja tuotannon katto | L | TERRAIN-001, WARD-001 |
| [BRDC-TERRAIN-002](BRDC-TERRAIN-002.md) | 🔨 Maastokirjo 4 → 7, ja oikea data vektoritiilistä | L | TERRAIN-001, ECON-001 |
| [BRDC-HEX-001](BRDC-HEX-001.md) | ✅ Heksan muisti: löytäjä, historia, päivittäinen omistajuus | M | CLAIM-003, INSPECT-001 |

**Rakentaminen ja eteneminen:**

| ID | Nimi | Effort | Riippuvuudet |
|---|---|:---:|---|
| [BRDC-TECH-001](BRDC-TECH-001.md) | 🔨 Teknologiapuu ja aikakaudet | M | ECON-001 |
| [BRDC-BUILD-001](BRDC-BUILD-001.md) | ✅ Rakennusjärjestelmän ydin ja perusrakennukset | L | ECON-001, TERRAIN-002, TECH-001 |
| [BRDC-BUILD-002](BRDC-BUILD-002.md) | ✅ Aluekohtaiset parannukset ja päivitysketjut | M | BUILD-001, TERRAIN-002 |
| [BRDC-BUILD-003](BRDC-BUILD-003.md) | Vaikutusalueen rakennukset ja uskollisuus | M | BUILD-001, HEX-001, DWELL-001 |
| [BRDC-BUILD-014](BRDC-BUILD-014.md) | ✅ Vanha rakennuskatalogi pois kartalta ja pelaajilta | S | — |

**Mystiikka:**

| ID | Nimi | Effort | Riippuvuudet |
|---|---|:---:|---|
| [BRDC-MANA-001](BRDC-MANA-001.md) | Mana ja temppelin laajennus | M | ECON-001, DWELL-001 |
| [BRDC-SPELL-001](BRDC-SPELL-001.md) | Loitsut: tutkimus, valta, esto, suoja | L | MANA-001, WAGER-JSON-001 |

**Maailma ja löytäminen:**

| ID | Nimi | Effort | Riippuvuudet |
|---|---|:---:|---|
| [BRDC-REVEAL-001](BRDC-REVEAL-001.md) | Heksan paljastus: sumu, kortti, harvinaisuus | M | AWAKEN-001, TERRAIN-002, HEX-001 |
| [BRDC-WONDER-001](BRDC-WONDER-001.md) | Cthulhu-mytologian 12 ihmettä | M | REVEAL-001, TERRAIN-002, SPELL-001 |
| [BRDC-CITY-001](BRDC-CITY-001.md) | Kaupunkivaltiot, kauppa ja liittoutumat | L | TERRAIN-002, ECON-001, HEX-001 |
| [BRDC-EVENT-001](BRDC-EVENT-001.md) | Tapahtumaketjut, anomaliat, pimeät ajat | M | REVEAL-001, HEX-001 |
| [BRDC-QUEST-001](BRDC-QUEST-001.md) | Seikkailut: järvenpuhdistus ja dialogi | M | EVENT-001, ART-001 |
| [BRDC-ATLAS-001](BRDC-ATLAS-001.md) | Koko Suomi: kaupungit, rajat ja laajeneminen | L | SHARE-001, CASTLE-001, SCALE-001 |
| [BRDC-MODE-001](BRDC-MODE-001.md) | ✅ Reittimoodi vs. Seikkailumoodi: valinta, tallennus, portitus | M | — |
| [BRDC-MODE-002](BRDC-MODE-002.md) | ✅ Reittimoodin oma sääntöpolku ja tulostaulu | L | MODE-001 |

**Pelaajalle näkyvä:**

| ID | Nimi | Effort | Riippuvuudet |
|---|---|:---:|---|
| [BRDC-ART-001](BRDC-ART-001.md) | Lovecraft-grafiikka: heksat, liput, loitsuefektit | L | REVEAL-001, TERRAIN-002 |
| [BRDC-TRAIL-003](BRDC-TRAIL-003.md) | Kävellyt ley-linet jäävät jäljiksi ja kuluvat tieksi | L | TRAIL-001, TRAIL-002, CLAIM-001 |
| [BRDC-STATS-001](BRDC-STATS-001.md) | Tilastot ja tuotantoennuste | M | ECON-001, BUILD-002, INSPECT-001 |
| [BRDC-WIKI-001](BRDC-WIKI-001.md) | Pelinsisäinen tietokirja | M | BUILD-001, TECH-001 |
| [BRDC-TUTOR-001](BRDC-TUTOR-001.md) | Asteittainen opetus | M | BUILD-001, REVEAL-001, WIKI-001 |
| [BRDC-ACHIEVE-001](BRDC-ACHIEVE-001.md) | Saavutukset ja ilmoitukset | S | HEX-001, WONDER-001 |
| [BRDC-HALL-001](BRDC-HALL-001.md) | ✅ Retire Kingdom: arkistoi ennen pyyhkäisyä, Hall of Fame | L | PERSIST-002, CODEX-001, NATION-001 |
| [BRDC-HALL-002](BRDC-HALL-002.md) | ✅ Retiroinnin palkinto: AI-tarina Workerista, paikallinen varatarina aina | M | HALL-001, SHARE-003 |

**Multiplayer: klaanit ja identiteetti (2026-09-17, suunnitelmavaihe):** Infiniten pyyntö
— käyttäjien itse sopimat klaanit, klaanit keskenään, ja identiteetin säilyminen laitteen
vaihdon yli — kaikki ilman uutta tietokantaa, samalla Cloudflare Workerilla joka jo ajaa
jaettua maailmaa (`BRDC-SHARE-003`). Järjestys: CLAN-001 (perusta) → CLAN-004 (klaanien
oma alue näkyy, tehty tässä järjestyksessä CLAN-002:n sijaan koska Infinite pyysi sen
suoraan heti klaanikoodin saatuaan) → CLAN-002 (klaani-Codex) → CLAN-003 (hallinta);
IDENTITY-001 on itsenäinen, ei riipu CLAN-sarjasta.

| ID | Nimi | Effort | Riippuvuudet |
|---|---|:---:|---|
| [BRDC-CLAN-001](BRDC-CLAN-001.md) | ✅ Klaanin luonti, liittyminen, `clanId` julkaisussa | M | SHARE-003 |
| [BRDC-CLAN-004](BRDC-CLAN-004.md) | ✅ Klaanikaverin alue näkyy kartalla, väri erottaa rivaalista | M | CLAN-001 |
| [BRDC-CLAN-002](BRDC-CLAN-002.md) | ⬜ Luonnos: klaani-Codex — klaanit keskenään | M | CLAN-001 |
| [BRDC-CLAN-003](BRDC-CLAN-003.md) | ⬜ Luonnos: klaanihallinta — perustajan token, nimeäminen, poisto | S–M | CLAN-001 |
| [BRDC-IDENTITY-001](BRDC-IDENTITY-001.md) | ⬜ Luonnos: palautuskoodi — sama nimi ja klaani uudella laitteella | S | SHARE-003 |

**Worldseed-integraatio (2026-09-16):** Infiniten päivitetyt design-dokumentit
(`Eldritch-pelin uusi design systeemi/handoff/`) tuovat Härmälänrannan siemendatan,
7 maastolajia, 28 bonusresurssia, kaksi uutta rakennusta ja yhdeksän paikallista ihmettä.
Järjestys: SEED-000 (päätökset) → SEED-001 (kohdistus) → SEED-002/003 (maamerkit,
jako) → SEED-004 (HexSeed) → loput rinnakkain.

| ID | Nimi | Effort | Riippuvuudet |
|---|---|:---:|---|
| [BRDC-SEED-000](BRDC-SEED-000.md) | Päätökset: Worldseed pelin siemeneksi | — | — |
| [BRDC-SEED-001](BRDC-SEED-001.md) | ✅ Worldseedin koordinaattien kohdistus | S | SEED-000 |
| [BRDC-SEED-002](BRDC-SEED-002.md) | ✅ Maamerkit ja pisteet OpenStreetMapista | M | SEED-001 |
| [BRDC-SEED-003](BRDC-SEED-003.md) | ✅ Vyöhykkeiden jako heksoiksi: maasto, bonusresurssit | L | SEED-001, TERRAIN-005 |
| [BRDC-SEED-004](BRDC-SEED-004.md) | ✅ HexSeed: Härmälänrannan heksojen esiarvot | M | SEED-001–003 |
| [BRDC-SEED-005](BRDC-SEED-005.md) | ✅ Siemenen muuttuessa vanhentuneet paljastukset avautuvat uudelleen | M | SEED-003/004, CLAIM-009 |
| [BRDC-TERRAIN-005](BRDC-TERRAIN-005.md) | ✅ Yhdeksän maastolajia, vanhat ja uudet rinnakkain | L | SEED-000 |
| [BRDC-RES-001](BRDC-RES-001.md) | ✅ 38 bonusresurssia, alueittain | M–L | TERRAIN-005, SEED-003 |
| [BRDC-RES-002](BRDC-RES-002.md) | 🔶 28/28 bonusresurssia kartalla; maamerkki/ihme/"?" toisten tikettien päätöksiä | M | RES-001, TERRAIN-005 |
| [BRDC-LANDMARK-001](BRDC-LANDMARK-001.md) | 🔶 Maamerkit: talous ja kortti tehty, kartan merkki auki | M | SEED-002, SEED-001 |
| [BRDC-TAVERN-001](BRDC-TAVERN-001.md) | 🔶 Taverna ja tehtävätaulu toimivat; Ale Cellar -synergia auki | M | TERRAIN-005, QUEST-006, RES-001 |
| [BRDC-BUILD-013](BRDC-BUILD-013.md) | 🔶 Forge rakennettavissa; Watchtower ei — kaksi puuttuvaa mekaniikkaa | M | TERRAIN-005, BUILD-012 |
| [BRDC-WORKS-001](BRDC-WORKS-001.md) | ⬜ Luonnos: rakennuksen oma sivu (Works Codex -PDF) | L | WORKS-002, WORKS-003 |
| [BRDC-WORKS-002](BRDC-WORKS-002.md) | ⬜ Luonnos: rakennuksen tutkimuspuu — tyypitetty malli ja säännöt | L | — |
| [BRDC-WORKS-003](BRDC-WORKS-003.md) | ⬜ Luonnos: yhdeksän rakennuksen sisältö, 57 solmua | M | WORKS-002 |
| [BRDC-DETAIL-003](BRDC-DETAIL-003.md) | ⬜ Luonnos: heksan toiminnot yläreunaan, yhteen riviin | M | DETAIL-002 |
| [BRDC-WONDER-002](BRDC-WONDER-002.md) | 🔶 Härmälän 9 ihmettä: perusta + sijoitus (5/9), vaikutukset auki | L | SEED-003, TERRAIN-005, LANDMARK-001 |
| [BRDC-WONDER-003](BRDC-WONDER-003.md) | ⬜ Luonnos: ihmeen oma bonus maksaa vihdoin (yhteinen perusta) | S | WONDER-001, WONDER-002 |
| [BRDC-WONDER-004](BRDC-WONDER-004.md) | ⬜ Luonnos: Thousand Masks Road | S | WONDER-003 |
| [BRDC-WONDER-005](BRDC-WONDER-005.md) | ⬜ Luonnos: Carcosa Foundry | S | WONDER-003 |
| [BRDC-WONDER-006](BRDC-WONDER-006.md) | ⬜ Luonnos: Yuggoth Lens | S | WONDER-003 |
| [BRDC-WONDER-007](BRDC-WONDER-007.md) | ⬜ Luonnos: He Who Waits at the Shore | M | WONDER-003, LANDMARK-001 |
| [BRDC-WONDER-008](BRDC-WONDER-008.md) | ⬜ Luonnos: The Dunwich Grove | M | WONDER-003 |
| [BRDC-WONDER-009](BRDC-WONDER-009.md) | ⬜ Luonnos: The Ancient Löyly | M | WONDER-003 |
| [BRDC-WONDER-010](BRDC-WONDER-010.md) | ⬜ Luonnos: Y'ha-nthlei's Bell | L | WONDER-003, WONDER-007 |
| [BRDC-WONDER-011](BRDC-WONDER-011.md) | ⬜ Luonnos: The Dagon Spire — paljastuksen skaalautuvuus mitattava | L | WONDER-003 |
| [BRDC-WONDER-012](BRDC-WONDER-012.md) | ⬜ Luonnos: The Drowned Eye — kallein, kolme erillistä estettä | XL | WONDER-003, WONDER-011, SHARE-001 |
| [BRDC-QUEST-006](BRDC-QUEST-006.md) | 🔶 Seikkailu heksan parametrina (pikakorjaus tehty) | M | SEED-004 (pikakorjaus ei vaadi) |
| [BRDC-CARD-001](BRDC-CARD-001.md) | 🔶 4 korjausta: luottamus-siru, Linnoitus-bugi, resurssilaatikko, seikkailunappi ensin | M | SEED-004 |
| [BRDC-CARD-002](BRDC-CARD-002.md) | 🔶 Aarrelista täysi, rappiolista lisätty; välilehdet ennallaan | M | — |
| [BRDC-CARD-003](BRDC-CARD-003.md) | 🔶 Aikakausipalkki ja punainen puute-huomautus tehty; riitit erillään | M | — |
| [BRDC-CARD-004](BRDC-CARD-004.md) | 🔶 Tietoisuusrengas tehty; elinikäiset luvut vaativat uutta tilaa | S–M | — |
| [BRDC-CODEX-004](BRDC-CODEX-004.md) | ✅ Kunnianimet johtaville mittareille, Codexissa ja You-ruudulla | S | CODEX-001 |
| [BRDC-CARD-005](BRDC-CARD-005.md) | 🔶 Kokonaissija ja vertailupalkki tehty — sarjan valmein | S–M | — |

**Portti V3:** ⬜ rakenna saha kotimetsään, tutki teknologia, löydä ihme, ja **selitä
kaikki kolme pelistä käsin** ilman että kukaan lukee koodia.

#### Suunnitelman sprintit tikkeiksi

Infiniten §7 antaa seitsemän sprinttiä. Alla sama järjestys, kaksi muutosta:
**Sprint 0** on lisätty (mobiiliportti ensin), ja **perusta on siirretty Sprint 1:een**,
koska talous ja maasto ovat kaiken muun alla.

| Suunnitelman sprintti | Tiketit | Muutos |
|---|---|---|
| — | MOBILE-001, SHARE-001 | **lisätty:** ulkoportti ja jako ennen sisältöä |
| 1 · B1, H1–H2 | ECON-001, TERRAIN-002, HEX-001 | **B1 poistettu — bugia ei ole**, ks. REGRESSION-000 #13. Tilalle talouden ja maaston perusta |
| 2 · R1–R3, M1–M2 | TECH-001, BUILD-001…003, MANA-001 | ennallaan, + teknologiapuu joka avaa rakennukset |
| 3 · P1–P3, G1–G2 | REVEAL-001, ART-001 | ennallaan |
| 4 · C1–C4, M3–M4 | CITY-001, SPELL-001 | ennallaan |
| 5 · I1–I12, A1–A2 | WONDER-001, ACHIEVE-001 | ennallaan |
| 6 · S1–S2, W1–W2 | EVENT-001, QUEST-001, WIKI-001 | + tapahtumarunko, jota seikkailut tarvitsevat |
| 7 · T1–T3 | STATS-001, TUTOR-001 | opetus viimeisenä, koska se opettaa kaiken edellisen |

#### Päätökset — kaksi ratkaistu 2026-08-31, yksi auki

| Kysymys | Missä | Tila |
|---|---|---|
| Kolme legendaarista ihmettä vaatii maastoa, jota Tampereella ei ole | `BRDC-WONDER-001` | ✅ **Vastineet.** Pyhäjärvi Härmälässä ajaa valtameren virkaa — R'lyeh on kävelymatkan päässä |
| `world.json` julkaisisi oikeiden ihmisten kotiosoitteet | `BRDC-CASTLE-001` | ✅ **Linna.** Arvotaan kerran laitteella, koti ei poistu puhelimesta. Kaksi tarkkuustasoa |
| Tuottaako ~20 rakennusta "+X/tunti" idle-pelin? | `BRDC-ECON-001` | ✅ **Varastokatto + 48 h lepotila**, tehty ja testattu |
| Onko ASCII näkymä vai siirtomuoto? | `BRDC-ASCII-001` | 🔴 **auki.** Suositus: näkymä. Kuva ihmiselle, JSON pelille, samassa viestissä |
| Palvelinta ei tarvita ihmeiden ainutkertaisuuteen — miten? | `BRDC-WONDER-001` | ✅ **Rajattu argmax.** 12 ihmettä, 3 626 res 5 -solua, 107 ms, 0 törmäystä — mitattu |

Lisäksi kaksi pienempää: asumiskapasiteetti ilman väestöä (`BRDC-BUILD-001`) ja
Majakan liikkumisnopeus pelissä, jossa liikkuminen on omat jalat (`BRDC-BUILD-003`).

### 🧪 Läpileikkaava

| ID | Nimi | Effort | Riippuvuudet |
|---|---|:---:|---|
| [BRDC-REGRESSION-000](BRDC-REGRESSION-000.md) | v2:n bugit regressiotesteiksi | M | SETUP-001 |
| [BRDC-PERSIST-002](BRDC-PERSIST-002.md) | ✅ IndexedDB:lle skeemaversio | M | PERSIST-001, MOCK-001 |
| [BRDC-E2E-001](BRDC-E2E-001.md) | Suite kuntoon kahden ajautuman jäljiltä | M | **done v0.5.29** · Menu + lenkki päälle · fokus- ja Wager-kilpa-ajobugi · decay.spec.ts: Hearth on ikuinen, ei bugi · Pouch tiiviimmäksi, HUD 31,7 % → alle 30 % |

**Sääntö:** REGRESSION-000 ei ole erillinen työvaihe vaan **rekisteri**. Sen 12 testiä
kirjoitetaan niissä tiketeissä, jotka rekisteri nimeää — **ennen** vastaavaa ominaisuutta,
ei jälkeen.

**PERSIST-002 avattiin `BRDC-ECON-001`:n sivulöydöstä 2026-08-31, tehty samana päivänä.**
`SAVE_VERSION` suojaa vain `localStorage`a, ja IndexedDB — jossa suurin osa pelin tilasta
oikeasti asuu — ei ollut koskaan saanut vastaavaa. `schema.ts`:n `versioned()`-kääre antaa
sille oman `SCHEMA_VERSION`in; tunnistamaton versio tyhjentää storen ja `MapView` kertoo
sen. `pouch.ts#isCurrentShape` poistettu.

**PERSIST-002:n turvin `BRDC-SCALE-001`:n rajattu kysely tehtiin heti perään** (85 %):
avain on nyt `cell:${regionOf(h3)}:${h3}` (`SCHEMA_VERSION` 1 → 2), ja `getCells(bbox)`
lukee vain viewportin peittämät res 6 -alueet, ei koko storea. `getOwnedCells` ja
`claim.spec.ts`-perftesti jäivät tarkoituksella jäljelle.

---

## Vaiheet 4–6 — ei vielä auki kirjoitettuna

Uudelleennumeroitu 2026-08-31. **Supabase ei ole enää Vaihe 3** vaan kutistuu siihen,
mihin Infinite sen rajasi: *"tilausmallin datan ja chattien persistointiin"*. Kaikki
muu — alueet, rakennukset, jaettu maailma — hoituu ilman sitä (`BRDC-SHARE-001`).

| Vaihe | Sisältö | Tiketti | Avataan kun |
|---|---|---|---|
| **4** | Capacitor, foreground service, allekirjoitettu APK, `version.json` | `BRDC-ANDROID-004` | V3-portti läpi |
| **5** | Supabase: tilausmallin data, chat, tilien persistointi. Golden fixture -testit | `BRDC-MULTI-005` + `BRDC-SEC-000` | V4 tuotannossa |
| **6** | Lore takaisin: codex, löydöt, Fuming Lake, Anchor, teemat, audio | `docs/backlog/` | V5 tuotannossa |

**Vaihe 4 nousi Vaiheen 5 tilalle tarkoituksella.** APK ratkaisee taustaseurannan, ja
`BRDC-MOBILE-001` mittaa juuri sen, kuinka pitkälle selaimella pääsee. Jos vastaus on
"ei tarpeeksi pitkälle", APK on kiireellisempi kuin mikään 4X-sisältö — ja se tieto
saadaan Vaiheessa 2.6, ei vuoden päästä.

Vaiheen 6 sisältö on **jäissä**, ei peruttu. Se on `docs/backlog/`issa datana valmiina.
Tämä on ainoa asia, joka erottaa v3:n v2:sta rakenteellisesti — ja `BRDC-EVENT-001`
on ensimmäinen paikka, jossa sitä aineistoa saa käyttää: valmiiseen mekaniikkaan
sisältönä, ei ominaisuutena.

---

## Edistyminen 2026-08-31

| Vaihe | Tila | Tikettejä |
|---|---|---|
| **0** Perustus | ✅ portti läpi | 6/6 |
| **1** Kartta ja ley-line | 🔨 koodattu, ulkoportti odottaa | 7/7 |
| **2** Aluevaltaus | 🔨 portti läpi selaimessa, ulkoportti odottaa | 7/7 |
| **2.5** Suunnanmuutos | ✅ kaikki `done` | 10/10 |
| **2.6** Mobiili ja jaettu maailma | 🔨 SCALE-001 85 % · SHARE-001 80 % · CASTLE-001 90 %; MOBILE-001 ja ASCII-001 auki | 0/5 |
| **3** Sivilisaatio | ⬜ tiketit kirjoitettu, ei aloitettu | 0/18 |

**Ulkoportti on yhä auki.** Kaikki on todennettu selaimessa ja simuloidulla GPS:llä,
mutta kukaan ei ole vielä kävellyt korttelin ympäri puhelin taskussa. Se on Vaiheiden
1 ja 2 oikea hyväksymiskriteeri, eikä sitä voi ajaa koneelta — ja se on nyt oma
tikettinsä (`BRDC-MOBILE-001`) sen sijaan että se olisi alaviite.

Testejä: **547 yksikkö** (41 tiedostoa, ajettu 2026-09-01) + Playwright
(360 px ajetaan ensin). `pnpm typecheck` ja `pnpm lint:lines` vihreitä samalla ajolla.

**Valmiusasteet** — `[x]` vasta kun ajettu ja todennettu (`claude.md` §4.5):

```
100 %  SETUP-001..005 · GEO-001 · SIM-001 · MAP-001 · CLAIM-001..004
 95 %  MOCK-001 · TRAIL-001 · HUD-001 · CLAIM-005
 90 %  HUD-002
 90 %  PERSIST-001
 95 %  CLAIM-006 · PERSIST-002
 85 %  TRAIL-002 · SCALE-001
 80 %  SHARE-001
 90 %  HEX-001
 80 %  TECH-001
 95 %  BUILD-001
 95 %  BUILD-002
 75 %  TERRAIN-002
```

Auki jääneet kohdat on merkitty tiketteihin `[ ]` tai `[~]` perusteluineen — ei
piilotettu prosenttilukuun.

---

## Yhteenveto

```
Yhteensä 58 tikettiä
  Valmiit:       32   (Vaiheet 0, 1, 2, 2.5 · + ECON-001 · + PERSIST-002)
  Kesken:         4   (REGRESSION-000 10/12 · SCALE-001 85 % · CASTLE-001 90 % · SHARE-001 80 %)
  Jäissä:         1   (SEC-000 → Vaihe 5, kun Supabase kytketään)
  Vaihe 2.6:      5   (L×2, M×3, joista SCALE-001 ja CASTLE-001 jo liikkeellä)
  Vaihe 3:       17   (ECON-001 ✅ · HEX-001 ✅ · TERRAIN-002 75 % · TECH-001 80 % · BUILD-001 95 % · BUILD-002 95 % · loput 11)
  Läpileikkaava:  2   (REGRESSION-000 · PERSIST-002 done 2026-08-31)
Arvio Vaiheelle 3: ~15 viikkoa (Infiniten §7 sprintit, +1 sprintti perustalle)
```

**Kriittinen polku Vaiheessa 3** — mikään rakennus ei ole toteutettavissa ennen kuin
lompakossa on oikeat kentät ja maastossa oikeat tyypit:

```
MOBILE-001 ──(ulkoportti)──┐
                           ▼
        ECON-001 → TERRAIN-002 ──┬─→ BUILD-001 → BUILD-002
             │         │          │       └────→ BUILD-003
             │         │          └─→ REVEAL-001 → WONDER-001
             ├─→ TECH-001 ────────────→ BUILD-001         ↑
             └─→ MANA-001 → SPELL-001 ────────────────────┘
   HEX-001 ─────→ BUILD-003 · REVEAL-001 · EVENT-001 · STATS-001
```

`ART-001`, `WIKI-001`, `TUTOR-001`, `ACHIEVE-001`, `CITY-001` ja `QUEST-001` ovat polun
ulkopuolella. `SHARE-001` on täysin riippumaton 4X-sisällöstä ja voi edetä rinnalla.

**Kaksi tiedossa olevaa jakoa ennen ensimmäistä ominaisuutta:** `MockRepository.ts` on
395/400 riviä ja `MapView.tsx` 359/400. Sääntö on jakaa, ei nostaa rajaa — ja se tehdään
etukäteen, ei siinä vaiheessa kun portti kaatuu kesken tiketin.

**Effort:** S = tunteja · M = päivä · L = 2–3 päivää

---

## Ideapankki — 2026-09-02

Infiniten ideasessio kenttätestin jälkeen. Kirjattu tiketeiksi, **ei aikataulutettu** —
`BRDC-MOBILE-001` (ulkolenkki) menee näiden edelle. Halpoja, olemassa olevien systeemien
päälle rakentuvia.

| ID | Nimi | Effort | Ydin |
|---|---|:---:|---|
| [BRDC-ART-002](BRDC-ART-002.md) | Rakennukset kartalla grafiikkana | S–M | stroke-SVG-glyfi per `BuildingId`, symbol-layer |
| [BRDC-CIPHER-001](BRDC-CIPHER-001.md) | Sirpaleet → koottu kirjoitus → repeämä | M | uusi hash-tier, found-items-kokoaminen, chain-event |
| [BRDC-BLIGHT-001](BRDC-BLIGHT-001.md) | Rappio näkyväksi: leviävä turmelus | S–M | decayn ilmiasu, ei uutta tilaa; kävely puhdistaa |
| [BRDC-WEATHER-001](BRDC-WEATHER-001.md) | Säät kalenterista | S | `weatherAt(now)` → fog-säde, reveal, GPS-toleranssi |
| [BRDC-MIND-001](BRDC-MIND-001.md) | Perkki per Consciousness-virstanpylväs | S | 5 pientä kytkentää olemassa oleviin systeemeihin |
| [BRDC-WAGER-JSON-003](BRDC-WAGER-JSON-003.md) | Voitetun Wagerin rappiomajakka | S | 48 h nopeampi decay yhdellä rajaruudulla |
| [BRDC-RAID-001](BRDC-RAID-001.md) | Partio: kevyt strateginen kerros | M | token joka projisoi voimaa naapureihin, ei liiku · **MOBILE-001 ensin** |

---

## Kenttätesti 2026-09-02 — korjaukset ensin, sitten moduulit

Infiniten kenttätesti puhelimella. Linjaus hänen sanoillaan: *"tehdään nää korjaukset eka
ja lähdetään sitten parantaan moduuleita"* ja *"Kaikki backend ja multiplayer asiat tehdään
sit, kun saadaan lokaali versio toimiin."*

Kaksi havaintoa tarkistettiin koodista ennen tikettien kirjoittamista, ja ne muuttivat
diagnoosia: **Keepin välilehdet ovat olemassa** (`HearthPanel.tsx`, KEEP-002 `done`) —
ongelma on reitti, ei puuttuva ominaisuus. Ja **`CLAIM_YIELD` on vihreä ytimessä**
(`resources.test.ts`) — pouchin vika on sovelluskerroksessa tai datassa, ei säännössä.

### 🔧 Korjaukset — nämä ensin

| ID | Nimi | Effort | Ydin |
|---|---|:---:|---|
| [BRDC-ECON-003](BRDC-ECON-003.md) | Pouch ei täyty, valtaus ei kilise, versiolahja | M | juurisyy mitataan · pling valtauksesta · 100/res + 30 mana + 30 wisdom versiota vaihtaessa |
| [BRDC-DWELL-002](BRDC-DWELL-002.md) | Dwell-kello hyppää refreshissä | S | 1,4 h → 6 min. Rankaisee juuri siitä mitä mekaniikka pyytää |
| [BRDC-QUEST-003](BRDC-QUEST-003.md) | Seikkailu etenee vain oikealla heksalla | S | `canAct` katsoo valittua, ei seisottua — koko tarinan voi klikata sohvalta |
| [BRDC-KEEP-003](BRDC-KEEP-003.md) | Keep löytyy, ja Rites sen mukana | S | välilehdet ovat olemassa, kukaan ei löydä niitä. Tutkimus on näkymätön |
| [BRDC-BUILD-005](BRDC-BUILD-005.md) | Heksa näyttää vain sen mitä voi tehdä | M | `+`-nappi loppuihin. Temppeli-osa irrotettu → BRDC-TEMPLE-001 |
| [BRDC-MAP-003](BRDC-MAP-003.md) | Sumu peittää myös maaston | S | `?` paljastamattomalle — sumu vuotaa maastotyypin |
| [BRDC-WIKI-002](BRDC-WIKI-002.md) | Kirja täyttyy kohdatessa, You näyttää vain nähdyn | M | rekisteri kohdatuista aiheista; tasot vain saavutettuun asti |
| [BRDC-WAGER-JSON-004](BRDC-WAGER-JSON-004.md) | Vastaanotettu kartta päivittää omistajuudet | S | **done v0.5.23** · maasto+rakennus+lippu jsoniin · detail kertoo lähteen, ei rappeudu |
| [BRDC-WAGER-JSON-005](BRDC-WAGER-JSON-005.md) | Jaettu maa näkyy jaettuna, tuonti näkyy heti | M | **done v0.5.31** · `shared`-kenttä oli jo datassa, ei koskaan piirretty · ruudukko-`fill-pattern` · tuonti virkistää kartan |
| [BRDC-VIGIL-002](BRDC-VIGIL-002.md) | Keepalive kuolee lukitussa puhelimessa | M+L | **mittaus, ei arvaus.** Jos vastaus on APK, se nousee kaiken edelle |

### 🧩 Moduulit — korjausten jälkeen

| ID | Nimi | Effort | Ydin |
|---|---|:---:|---|
| [BRDC-EVENT-002](BRDC-EVENT-002.md) | Heksaan astuminen arpoo tapahtuman | L | *"kuljin pitkän matkan"* eikä mitään tapahtunut · 30+ kohtaamista · päiväarpa |
| [BRDC-CITY-002](BRDC-CITY-002.md) | Kalastuskylä: ensimmäinen kaupunkivaltio | M | vartijat, kauppapaikka, resurssien vaihto · CITY-001:n pienin pala |
| [BRDC-BUILD-006](BRDC-BUILD-006.md) | Vartiotorni näkee, muuri pitää | M | 2 rengasta paljastusta, ei vallattavissa ilman joukkoja · muuri heksan reunalle |
| [BRDC-TRADE-001](BRDC-TRADE-001.md) | Taverna: kulta kulttuuriksi | S | avaa monumenttien umpisolmun |
| [BRDC-TEMPLE-001](BRDC-TEMPLE-001.md) | Temppeli resursseilla, dwell antaa alennusta | M | **done v0.5.21** · vihi solu temppeliksi stone+gold, dwell alentaa |
| [BRDC-TEMPLE-002](BRDC-TEMPLE-002.md) | Temppeli = tutkimusrakennus, koulukunnat | L–XL | valitse koulukunta, opi sen riitit sieltä · tutkimus Keepistä temppeliin |
| [BRDC-SPELL-002](BRDC-SPELL-002.md) | Scrying, ja loput koulukunnat | M | SPELL-001 lupasi tämän nimeltä · taika näyttää ja unohtaa, kävely muistaa |
| [BRDC-TRAIL-004](BRDC-TRAIL-004.md) | Käyntikerrat kantana: polku → junarata | M | viisi porrasta, kerran per kalenteripäivä |
| [BRDC-TRAIL-005](BRDC-TRAIL-005.md) | Miksi ley-line näytti katoavan | S | **done v0.5.27** · havaintokatkon harmaa viiva oli lähes näkymätön · data selviää reloadista, todennettu |
| [BRDC-FX-001](BRDC-FX-001.md) | Kun jotain tapahtuu, ruutu näyttää sen | M | §12:n pyhä geometria hetkinä · katto per minuutti |
| [BRDC-CLAIM-008](BRDC-CLAIM-008.md) | Vallattu heksa avautuu kuin lahjapaketti | M | **done v0.5.22** · kansi nousee keskeltä, sigili purkautuu · reduced-motion staattinen |
| [BRDC-CLAIM-009](BRDC-CLAIM-009.md) | Askel-valtaus: astut heksaan, se on sinun | L | **done v0.5.24** · lenkki asetuksen taakse · löytömodaali + paljasta-nappi · klikkausbugi + nimikenttä |
| [BRDC-CLAIM-010](BRDC-CLAIM-010.md) | Lenkki takaisin opetettuna, löytöruudun rytmi | M | N ekaa modaali → toast · lenkin ehdotus kun alue kasvaa |
| [BRDC-CLAIM-011](BRDC-CLAIM-011.md) | Jo omistettu maa näkyviin ennen 1. askelta, e2e kävelee sen | S | **done v0.5.25** · lenkki pois → `useTerritory` ei kutsunut `refresh()`iä · `step-claim.spec.ts` |
| [BRDC-CLAIM-012](BRDC-CLAIM-012.md) | Perustamiskierros: kamera kävelee Hearthin 6 naapuria | S | **done v0.5.26** · kerran, juuri perustettu Hearth · raahaus keskeyttää · `hearth-tour.spec.ts` |

### 🏰 Keep-ohjaamo — Infiniten spec 2026-09-02

Kenttätestin jälkeen: Keep-paneelista (`HearthPanel`) tehdään se paikka josta *kaikkea*
hallitaan — valtion identiteetti, resurssit vauhteineen, rakennukset, mana, tutkimus.
Neljä tikettiä, koska yksi olisi 600 riviä. `BRDC-ECON-003` korjasi jo footerin pouchin
näyttämään kaikki 9 lajia; sama 3-lajin bugi on yhä `HearthPanel`in omalla pouch-rivillä,
ja se korjaantuu `BRDC-ECON-004`:n Resources-osiossa.

| ID | Nimi | Effort | Ydin |
|---|---|:---:|---|
| [BRDC-NATION-001](BRDC-NATION-001.md) | Valtion nimi, lippu, tilastot | M | `es3:nation` · lääni = res 6 -alueet · asukasmäärä johdettu luku |
| [BRDC-BANNER-001](BRDC-BANNER-001.md) | Esivalitut bannerit + lippu heksoilla | M | 6–8 stroke-SVG:tä · symbol-layer `buildingGlyphs`in malliin |
| [BRDC-KEEP-004](BRDC-KEEP-004.md) | Keep on ohjaamo: nimetyt osiot | M–L | 6 osiota, taitettavat · rakennus→Guide-linkit · `HearthPanel` < 400 r |
| [BRDC-KEEP-005](BRDC-KEEP-005.md) | "Ei ole tapaa tutkia teknologioita" | S | **done v0.5.30** · "Rites" → "Research" · nappi vastaa heti, ei 1–3 s hiljaisuutta |
| [BRDC-ECON-004](BRDC-ECON-004.md) | Resurssit: määrä, /h, Collect-nappi | S–M | **suositus: kosmeettinen Collect** — ei riskiä ECON-001:lle |

### Tietoisesti siirretty

| Havainto | Minne | Miksi |
|---|---|---|
| Nimen muokkaus nykii, kontrolli menettää fokuksen | hahmocustomointi | Infiniten oma rajaus: *"eipä tuo vielä niin oleellista"* |
| Kulkutapavalinta (kävely / pyörä / auto) | oma tikettinsä VIGIL-002:n mittauksen jälkeen | muuttaa anti-cheatin mallin — `claude.md` §15: älä heikennä ilman pyyntöä |
| Debug-nappi `+200 joka resurssia` | poistetaan kun ECON-003 on kentällä todettu | *"jos ton saa toimiin, niin ei tartte"* |

---

## Suhde muihin dokumentteihin

| Tiedosto | Rooli |
|---|---|
| `claude.md` | Työskentelysäännöt, stack, vakiot, design-tokenit, UI/UX-standardi |
| `docs/tickets/` | **Toteutussuunnitelma** — tämä hakemisto |
| `files/MASTERPLAN.md` | Strategia ja lukitut päätökset |
| `files/EXTRACTION.md` | Mitä v2:sta poimitaan ja mitä ei |
| `ANALYSIS.md` | v2:n mitattu tila — lähdeviite, ei suunnitelma |

Uusia status- tai yhteenvetodokumentteja **ei luoda**. Edistyminen merkitään tikettien
`Status`- ja `Valmius`-kenttiin.

---

## Ideapankki — 2026-09-23

Infiniten viesti MODE-002:n valmistuttua: *"Viimeistele niin paljon listatuista
asioista samalla, minkä näet oleelliseksi. Tehdään sitten taas isompia muutoksia
ensviikon alusta."* Neljä pyyntöä kirjattu tiketeiksi (kolme) tai tähän riviin
(yksi liian pieni omaksi tiketiksi vielä), **ei aikataulutettu, ei toteutettu.**

| ID | Nimi | Effort | Ydin |
|---|---|:---:|---|
| [BRDC-HALL-003](BRDC-HALL-003.md) | ✅ Chronicles: jaettu Hall of Fame, aikakaudella | M | `POST/GET /legacy`, `era?: string` vapaana tekstinä, + "Share to the Chronicles" -nappi vanhoille kuningaskunnille |
| [BRDC-MODE-003](BRDC-MODE-003.md) | ⏭️ Seikkailumoodi pakottaa uuden kuningaskunnan kerran — superseded | M | ei toteutettu: SEASON-001:n liittymis-malli ja HALL-003:n vapaaehtoinen retirointi kattavat saman tarpeen |
| [BRDC-CLAIM-017](BRDC-CLAIM-017.md) | ✅ "Viimeisin käynti omistaa" — korvaa piirityksen step-claimissa, Wager parkkeerattu | L | `claude.md` §11 päivitetty; laajuus supistui merkittävästi vahvistavien vastausten myötä |
| [BRDC-SEASON-001](BRDC-SEASON-001.md) | ✅ Viikon kilpailu — "Join the Weekly Tournament", oma lähtöviiva per pelaaja, päivittäin seurattuna | M | "The Season" -paneeli molemmissa moodeissa; jokainen liittyy omana hetkenään |

**CLAIM-017 on Infiniten oma sana "tärkein"**, mutta se on myös laajin ja eniten
auki — kolme muuta pistettä osuvat kaikki siihen (Wager, MODE-002:n juuri annettu
"ei rappiota/varastamista" -lupaus reittimoodille, anti-cheat). Ei aloiteta ilman
että avoimet kysymykset tiketissä on käyty läpi ensin.

---

## Kartan suorituskyky ja uusi grafiikka — 2026-09-28

Infinite: *"Nyt testeissä 1000 heksan omistaminen sai pelin flickeröimään ja päivitys
muuttui todella hitaaksi."* Tavoite on **5 000 heksaa sulavana**, ja sen jälkeen Claude
Designin uudet rakennukset kartalle. **Kirjoitettu, ei aloitettu.** Järjestys on taulukon
järjestys; seuraava ei ala ennen kuin edellisen portti on vihreä.

| ID | Nimi | Effort | Ydin |
|---|---|:---:|---|
| [BRDC-PERF-001](BRDC-PERF-001.md) | ✅ Kartan suorituskyky mitataan oikeaa polkua pitkin | M | jaettu seed-apuri ilman CDN:ää, `perf-map.spec.ts` 4× CPU, dev-painike "seed 1000 hexes" |
| [BRDC-PERF-002](BRDC-PERF-002.md) | 🔶 Kartta rakennetaan uudelleen joka renderöinnillä | M | `now` minuuttitikiksi, `withFogOfWar`-flicker, vakaat identiteetit, kameran kuollut alue |
| [BRDC-PERF-003](BRDC-PERF-003.md) | 🔶 Yksi valtaus ei lähetä tuhansia heksoja | L | geometriavälimuisti coressa, `updateData`-diffit + `promoteId`, SCALE-001:n `owned:`-indeksi |
| [BRDC-PERF-004](BRDC-PERF-004.md) | 🔶 Tarkkuus zoomin mukaan | M | alle 14 ääriviiva, 14–16 kiekot, 16+ spritet — pelkillä tasojen zoomrajoilla |
| [BRDC-ART-006](BRDC-ART-006.md) | 🔶 Works Codexin rakennukset kartalle atlaksen kautta | L | SVG lähteenä, build-skripti hexeiksi, laiska `setMissingStyleImageResolver`, jalusta erikseen |
| [BRDC-FX-003](BRDC-FX-003.md) | 🔶 Syke vain sille, mikä on vaarassa | M | yksi ~10 fps:n syke rapautuville ja kiistellyille, kellunta vain fokussolulle |
| [BRDC-MAP-007](BRDC-MAP-007.md) | ✅ Paikan ja questin napautus ei koskaan laukea | S | MapLibre `parseInt`taa merkkijono-id:t; korjautuu `promoteId`llä |
| [BRDC-S2-000](BRDC-S2-000.md) | ✅ Ennen Season 2:ta: trade routet pois, anomaliat, Watchtower, Keep-näkymä, Hearth kalliimmaksi | M | — |

**Juurisyy ei ole grafiikassa.** Kartta ei piirrä heksoja DOM-elementteinä, vaan koko
alue rakennetaan alusta ja lähetetään kartalle noin 3–4 kertaa sekunnissa kävellessä
(`now={clock.now()}` joka renderöinnillä, kamera jokaisella fixillä). Hinta per kerta
moninkertaistui 2026-09-15 (`BRDC-SIGIL-006`), mikä selittää, miksi se näkyi vasta nyt.
Lasibudjetti liikkeen aikana jatkuu `BRDC-SIGIL-001`:ssä suunnittelijan hyväksynnän jälkeen.

## Season 2 — Progression + Season Codex (2026-09-29)

Järjestys: SEASON-002 → PROG-001…005 → PROG-007 → PROG-006 → PROG-008 → DOOM-001…004 → SEASON-003…008 → COUNSEL-001 → v0.7.0. Kaikki valmiina ennen Season 2:n avausta (Infinite 2026-09-29); faktiot parkissa, kauden pituus päätetään myöhemmin.

| Tiketti | Mitä | Effort | Riippuu |
|---|---|---|---|
| [BRDC-SEASON-002](BRDC-SEASON-002.md) | Kausi on olio: vaihe, siemen ja mikä nollautuu | M | BRDC-SEASON-001 |
| [BRDC-PROG-001](BRDC-PROG-001.md) | Kansalaiset syntyvät ruoasta | M | SEASON-002 |
| [BRDC-PROG-002](BRDC-PROG-002.md) | Ei käsiä, ei satoa | M | PROG-001 |
| [BRDC-PROG-003](BRDC-PROG-003.md) | Kulttuuri ostaa maan, kopiot kallistuvat | S | PROG-001 |
| [BRDC-PROG-004](BRDC-PROG-004.md) | Lore: viisi aikakautta, neljä polkua | L | SEASON-002 |
| [BRDC-PROG-005](BRDC-PROG-005.md) | Rakennusten tasot aikakauden katon alla | M | PROG-004, PROG-002 |
| [BRDC-PROG-006](BRDC-PROG-006.md) | Masterworkit: monesta tulee yksi | L | PROG-005, PROG-007 |
| [BRDC-PROG-007](BRDC-PROG-007.md) | Kolme koulua: Ward, Tide, Whisper | L | PROG-004 |
| [BRDC-PROG-008](BRDC-PROG-008.md) | Sanity: valtakunnan mieliala | S | PROG-001, PROG-002 |
| [BRDC-DOOM-001](BRDC-DOOM-001.md) | Doom-rata ja Mythos-kortti | M | SEASON-002 |
| [BRDC-DOOM-002](BRDC-DOOM-002.md) | Portit, vihjeet ja tutkija | L | DOOM-001, PROG-008 |
| [BRDC-DOOM-003](BRDC-DOOM-003.md) | Maaston kohtaamispakat | M | DOOM-002 |
| [BRDC-DOOM-004](BRDC-DOOM-004.md) | The Reckoning: kaikki yhtä vastaan | L | DOOM-001, DOOM-002, PROG-006, PROG-007 |
| [BRDC-SEASON-003](BRDC-SEASON-003.md) | Legacy-tilinpäätös | M | SEASON-002 |
| [BRDC-SEASON-004](BRDC-SEASON-004.md) | Kausi sinetöidään: pakotettu retire ja historia | M | SEASON-003 |
| [BRDC-SEASON-005](BRDC-SEASON-005.md) | Tulostaulut, Hall of Records ja Hall of Ages | M | SEASON-003 |
| [BRDC-SEASON-006](BRDC-SEASON-006.md) | Perintökalu ja uusi kausi | M | SEASON-004, SEASON-005 |
| [BRDC-COUNSEL-001](BRDC-COUNSEL-001.md) | Pitäjän neuvo: peli selittää itsensä | M | PROG-001…008, DOOM-002 |
| [BRDC-SEASON-007](BRDC-SEASON-007.md) | Uusi kausi: maa vapautuu, Fortressit raunioiksi | M | SEASON-004, SEASON-002 |
| [BRDC-SEASON-008](BRDC-SEASON-008.md) | Maailmanihmeet jäävät kartalle ja saavat erikoistoiminnot | M | SEASON-007 |

**Tehty heti 2026-09-29 (v0.6.67):** valtauksen kertamaksu `CLAIM_YIELD` (+10 heksan resurssia jokaisesta askeleesta) poistettu — *"tekee pelistä aivan liian nopean"*. `awardClaims` vain tilittää trickle-kertymän; `CLAIM_YIELD` jää paljastuspalkkion yksiköksi.

## Ominaisuuskierros lokakuu 2026 (handoff 2026-10-05) → v0.9.0

Kausi jatkuu: ei `SAVE_VERSION`-nostoa, kaikki tallennusmuutokset lisääviä. Päätökset 2026-10-05: lippu = *Plant your standard*, taitokokeet olemassa olevalla noppapoolilla, yksi iso julkaisu, `html-to-image` sallittu. Järjestys: YIELD-001 → CARD-006, QUEST-008 → MAP-008, MAP-009, STANDARD-001 → LEDGER-001…004 → BUGREPORT-002, HALL-004 → INVEST-001, QUEST-009 → ART-007, FX-004.

| Tiketti | Mitä | Effort | Riippuu |
|---|---|---|---|
| [BRDC-YIELD-001](BRDC-YIELD-001.md) | Heksan tuotto eriteltynä: yksi funktio, kolme kuluttajaa | L | — |
| [BRDC-CARD-006](BRDC-CARD-006.md) | Kortti näyttää, mistä tuotto tulee | M | YIELD-001 |
| [BRDC-QUEST-008](BRDC-QUEST-008.md) | Tehtävän lopputulos jää kortille | S | — |
| [BRDC-TERRAIN-006](BRDC-TERRAIN-006.md) | Maatyypin läpikuultava pinta | M | — |
| [BRDC-MAP-008](BRDC-MAP-008.md) | Tuotto kartalla, Civ-tyyliin | M | YIELD-001 |
| [BRDC-MAP-009](BRDC-MAP-009.md) | Asukas näkyy työpaikallaan | S | PROG-002 |
| [BRDC-STANDARD-001](BRDC-STANDARD-001.md) | Pystytä viiri sinne missä seisot | M | — |
| [BRDC-LEDGER-001](BRDC-LEDGER-001.md) | Yhteinen kokoelmalista (Ledger) | M | LANDS-001 |
| [BRDC-LEDGER-002](BRDC-LEDGER-002.md) | Työt-välilehti ja miehitys listalta | M | LEDGER-001, YIELD-001 |
| [BRDC-LEDGER-003](BRDC-LEDGER-003.md) | Temppelit-välilehti ja kierros | S | LEDGER-001 |
| [BRDC-LEDGER-004](BRDC-LEDGER-004.md) | Anomaliat ja rauniot -välilehdet | S | LEDGER-001 |
| [BRDC-BUGREPORT-002](BRDC-BUGREPORT-002.md) | Raportti suoraan GitHub-issueksi | S | BUGREPORT-001 |
| [BRDC-HALL-004](BRDC-HALL-004.md) | Eläköityessä kuva Chroniclesiin | M | HALL-001 |
| [BRDC-HALL-005](BRDC-HALL-005.md) | ✅ Kronikka omalla laitteella: pieni malli selaimessa | S | HALL-002, RAGPlayground |
| [BRDC-INVEST-001](BRDC-INVEST-001.md) | Tutkija valitaan: muotokuva, tarina, arvot, kyky | L | DOOM-002 |
| [BRDC-QUEST-009](BRDC-QUEST-009.md) | Tehtävät ja mysteerit: moottori ja sisältö | L | QUEST-008, INVEST-001 |
| [BRDC-ART-007](BRDC-ART-007.md) | Ikonien ja korttien visuaalinen nosto | M | — |
| [BRDC-FX-004](BRDC-FX-004.md) | SVG-animaatiot | M | ART-007 |

## Season 3: 4X + Arkham (ideointi 2026-10-06) → haara `season-3`

Infinite hyväksyi kaikki 24 ehdotusta: *"Nämä julkaistaan vasta Season kolmoselle"*. Työ tehdään
haarassa `season-3`; v0.9.0:n hotfixit menevät suoraan `main`iin ja `main` yhdistetään haaraan.
Numerot tiketeissä ovat oletuksia (merkitty), Infinite säätää.

Järjestys: **1** ADJ-001, NEXT-001, EUREKA-001, ALLY-001, MYTHOS-001 →
**2** CONDITION-001, INVEST-002, AMBITION-001, ERA-001, AGE-001, DREAM-001, MOON-001, CHIMNEY-001 →
**3** GREAT-001, TRADEROUTE-001, SUZERAIN-001, PAGES-001, MASKS-001, CHOIR-001, AERODROME-001 →
**4** OTHERWORLD-001, TERROR-001, MYSTERY-001, MONSTER-001 (jaettu maailma / suurimmat).

**Julkaistu 2026-10-11 v0.10.0:na** — `season-3` yhdistetty `main`iin ja pushattu, Worker deployattu
(`/envoys`, terror ja mysteerit `/season`issa), Season 2 arkistoitu Chronicleseihin (kartta pidetty) ja
Season 3 *The Long Tide* avattu: Doom nousee joka aamunkoitto. Avoimena: MYTHOS-001 yksi `[~]` (osa
efekteistä odottaa), SUZERAIN-001:n kylän kortti `[~]` (ei nähty ruudulla), lentokentän ja piippujen
paikat tarkistettava paikan päällä.

| Tiketti | Mitä | Effort | Riippuu |
|---|---|---|---|
| [BRDC-EUREKA-001](BRDC-EUREKA-001.md) | Eurekat: kävely vie tutkimusta | S–M | PROG-004 |
| [BRDC-ADJ-001](BRDC-ADJ-001.md) | Naapuribonukset Worksille | S | YIELD-001 |
| [BRDC-AGE-001](BRDC-AGE-001.md) | Viikon kultainen ja pimeä aika | M | SEASON-003 |
| [BRDC-ERA-001](BRDC-ERA-001.md) | Aikakauden luonne (Humankind) | M | PROG-004 |
| [BRDC-AMBITION-001](BRDC-AMBITION-001.md) | Kauden tavoite | S–M | SEASON-003 |
| [BRDC-GREAT-001](BRDC-GREAT-001.md) | Suurhenkilöt | M | WORKS-002, ALLY-001 |
| [BRDC-TRADEROUTE-001](BRDC-TRADEROUTE-001.md) | Kauppareitit kävelemällä | M | TRAIL-003 |
| [BRDC-SUZERAIN-001](BRDC-SUZERAIN-001.md) | Kylän suojelus | M | DIPLO-001, QUEST-009 |
| [BRDC-NEXT-001](BRDC-NEXT-001.md) | Seuraavaksi valmistuu -nauha | S | — |
| [BRDC-CONDITION-001](BRDC-CONDITION-001.md) | Tilat: Velka, Vainoharha, Kirous… | M | INVEST-001 |
| [BRDC-INVEST-002](BRDC-INVEST-002.md) | Tutkijan oma tarina ja heikkous | M | INVEST-001, QUEST-009, CONDITION-001 |
| [BRDC-OTHERWORLD-001](BRDC-OTHERWORLD-001.md) | Porttien läpi: Toinen maailma | M–L | DOOM-002, DOOM-003 |
| [BRDC-TERROR-001](BRDC-TERROR-001.md) | Kaupungin kauhu | M | DOOM-001, SHARE-003 |
| [BRDC-MYSTERY-001](BRDC-MYSTERY-001.md) | Kauden kolme mysteeriä | L | DOOM-004, TERROR-001 |
| [BRDC-ALLY-001](BRDC-ALLY-001.md) | Liittolaiset | S–M | QUEST-009, INVEST-001 |
| [BRDC-MYTHOS-001](BRDC-MYTHOS-001.md) | Mythos-kortti jatkumoksi | S–M | DOOM-001 |
| [BRDC-MONSTER-001](BRDC-MONSTER-001.md) | Hirviöt liikkuvat | L | DOOM-002, ALLY-001 |
| [BRDC-CHOIR-001](BRDC-CHOIR-001.md) | Pyhäjärven Hukkunut Kuoro | M | DOOM-003, DOOM-004 |
| [BRDC-DREAM-001](BRDC-DREAM-001.md) | Unimatka yön yli | S–M | VIGIL-001 |
| [BRDC-MOON-001](BRDC-MOON-001.md) | Kuu ja sää | M | WEATHER-001 |
| [BRDC-MASKS-001](BRDC-MASKS-001.md) | Naamioiden muukalainen | M | DOOM-003, QUEST-009 |
| [BRDC-AERODROME-001](BRDC-AERODROME-001.md) | Härmälän lentokenttä: Ulkoilman kiitorata | M | QUEST-008, DOOM-002 |
| [BRDC-CHIMNEY-001](BRDC-CHIMNEY-001.md) | Finlaysonin piiput merkkitulina | S–M | LANDMARK-001, BUILD-013 |
| [BRDC-PAGES-001](BRDC-PAGES-001.md) | Kirjan sivut | M | PROG-007, DOOM-003 |

## Season 4: uusi sääntösetti, korttipeli (2026-12-01) → haara `season-4`

Issuet #2–#12 ja Infiniten linjaus 2026-12-01: kevyt, yksin pelattava Lovecraft-korttipeli,
jossa yksi kävely on istunto. **4X on tauolla, ei poistettu**: rakennukset, tutkimus ja ihmeet
piilotetaan, koodi ja tallennukset säilyvät, ja Season 3 -peli on tagissa `season-3-final`.
Fast mode on oletus. Päätökset ja issueiden kartta: [BRDC-S4-000](BRDC-S4-000.md).

Järjestys: RULESET-001 → HAND-001 → ADVENTURER-001 → ROUTESEED-001 → STEPCOIN-001 →
FAST-001 → ANCHOR-001 → WINTER-001. LORE-001 kirjoitetaan datana heti; ART-009:n teema
rinnalla, kytkentä HAND-001:n jälkeen. Numerot tiketeissä ovat oletuksia.

**Tila 2026-12-01:** pelattava esikatselu `?s4`-lipun takana (oletuksena pois, `?s4=off`
sulkee). Moottori `packages/core/src/cards/`, kuusi kutsumusta ja 143 korttia (124 pakassa,
19 ankkurikorttia kiinteissä paikoissa); HAND-001, ADVENTURER-001, FAST-001, LORE-001,
ROUTESEED-001 ja ANCHOR-001 `in-progress`. Nosto: päivä + res 9 -solu, maasto painottaa,
kauden Doom nostaa vaikeiden korttien osuutta.
**2026-12-02:** tarina alkaa yhdellä napautuksella (kutsumukset värikkäinä sanoina), demokävely
(`?s4=demo`), kortit Claude Designin mukaan ja nestemäiset metallinapit, "Next card" -nappi.
`BRDC-MODE-004` (vain seikkailumoodi) `done`; `BRDC-SEASON-009` (puhdas pöytä Season 4:n
avauksessa, Infinite ajaa) `todo`.

| Tiketti | Mitä | Effort | Riippuu |
|---|---|---|---|
| [BRDC-S4-000](BRDC-S4-000.md) | ✅ Päätökset: uusi sääntösetti, 4X tauolle, fast mode oletus | — | — |
| [BRDC-RULESET-001](BRDC-RULESET-001.md) | Sääntösetti on kauden kenttä: 4X tauolle, koodi säilyy | M | SEASON-002, ONBOARD-005 |
| [BRDC-HAND-001](BRDC-HAND-001.md) | Korttipelin runko: kortti, pakka ja reppu | M | RULESET-001 |
| [BRDC-ADVENTURER-001](BRDC-ADVENTURER-001.md) | Seikkailijan luonti, mieli ja päivästä toiseen kulkeva reppu (#8) | M–L | HAND-001 |
| [BRDC-ROUTESEED-001](BRDC-ROUTESEED-001.md) | GPS-reitti siemenenä: sisältö mihin tahansa paikkaan (#2) | M | HAND-001 |
| [BRDC-STEPCOIN-001](BRDC-STEPCOIN-001.md) | Askeleet valuuttana myytoskorteille (#3) | S–M | HAND-001, ADVENTURER-001 |
| [BRDC-FAST-001](BRDC-FAST-001.md) | Fast mode: yksi kävely on kokonainen istunto (#7) | L | HAND-001, ADVENTURER-001, ROUTESEED-001, STEPCOIN-001 |
| [BRDC-ANCHOR-001](BRDC-ANCHOR-001.md) | Vanhat ankkurit kiinteinä kohtauksina (#5) | S–M | FAST-001, LORE-001 |
| [BRDC-WINTER-001](BRDC-WINTER-001.md) | Talvi kauden päälle: lumimyrsky, revontulet, jäätyneet portit (#4) | M | FAST-001, MOON-001, DOOM-002 |
| [BRDC-LORE-001](BRDC-LORE-001.md) | Lore-pankki: kortit, joilla on tarina (#9) | M | — / HAND-001 |
| [BRDC-ART-009](BRDC-ART-009.md) | Korttiteema ja äänet: oma ilme kaavoista | M–L | — / HAND-001 |
| [BRDC-S4-001](BRDC-S4-001.md) | ✅ Pelitestin korjaukset: korttipeli kertoo omat sääntönsä (v0.13.4) | M | FAST-001, RULESET-001 |
| [BRDC-APK-002](BRDC-APK-002.md) | Peli itse Android-sovelluksena: kävely taskussa, tarina kotona | L | APK-001, VIGIL-002 |

## Season 4: vaikeampi, selkeämpi, enemmän valittavaa (2026-12-26)

Infinite 2026-12-26, kun v0.42.0:aa oli pelattu: *"Tein näistä tiketit ja ehdota
suoritusjärjestys"* ja *"suoritusjärjestyksessä toteuttaa"*. Mukana pelitestin 2026-12-25 neljä
ensimmäistä korjausta; loput ehdotukset ovat raportissa
`files/playtest/reports/2026-12-25-season4-v0420.md`.

Järjestyksen syy: **1** testaaminen helpoksi ja päivät ymmärrettäviksi → **2** vaikea mutta reilu
→ **3** reppu, kauppa ja paikat → **4** lisää sisältöä, kun säännöt ovat paikallaan → **5** iPhone.
iPhonen kuvake ja ohje voi tehdä missä välissä tahansa.

| Kierros | Tiketti | Mitä | Effort | Riippuu |
|---|---|---|---|---|
| 1 | [BRDC-PERSIST-004](BRDC-PERSIST-004.md) | ✅ Uusi peli valikosta, hahmon voi valita uudestaan | S | — |
| 1 | [BRDC-SIM-004](BRDC-SIM-004.md) | ✅ Testitila: kortti ilman kävelyä | S | — |
| 1 | [BRDC-PLAT-002](BRDC-PLAT-002.md) | ✅ Kaudet 1–3 pois edestä | S | PLAT-001 |
| 1 | [BRDC-LORE-010](BRDC-LORE-010.md) | ✅ Päivät selviksi: yksi kävelypäivä, yksi luku (sis. FAST-006) | S–M | SIM-004 |
| 1 | [BRDC-HUD-022](BRDC-HUD-022.md) | ✅ Akti ja Varjon kääntyminen ensin | S | UI2030-006 |
| 2 | [BRDC-STORY-011](BRDC-STORY-011.md) | ✅ Jokaisella tiellä oma hinta ja palkinto | M | HUD-022 |
| 2 | [BRDC-WINTER-002](BRDC-WINTER-002.md) | ✅ Myrsky on vaikea, ei toivoton | S | STORY-011 |
| 2 | [BRDC-BALANCE-001](BRDC-BALANCE-001.md) | ✅ Peli saa tappaa: vaikeus ja kuolema | M | STORY-011, WINTER-002 |
| 2 | [BRDC-STORY-009](BRDC-STORY-009.md) | ✅ Loppuhirviö näyttäytyy pikkuhiljaa | M | LORE-010, BALANCE-001 |
| 3 | [BRDC-HAND-002](BRDC-HAND-002.md) | ✅ Valitse, mikä on mukana: enintään 10 | M | HAND-001 |
| 3 | [BRDC-STEPCOIN-002](BRDC-STEPCOIN-002.md) | ✅ Askelkauppa: esineitä askelilla | M | HAND-002 |
| 3 | [BRDC-PLACE-001](BRDC-PLACE-001.md) | ✅ Paikoissa on tekemistä | M | STEPCOIN-002 |
| 4 | [BRDC-MONSTER-002](BRDC-MONSTER-002.md) | ✅ Lisää hirviöitä | M | BALANCE-001 |
| 4 | [BRDC-LORE-011](BRDC-LORE-011.md) | ✅ Lisää tarinoita | M–L | STORY-011 |
| 4 | [BRDC-EVENT-003](BRDC-EVENT-003.md) | ✅ Hauskoja välitapahtumia | M | STORY-011 |
| 5 | [BRDC-IOS-001](BRDC-IOS-001.md) | ✅ iPhone: kuvake ja ohje. Oikeaa sovellusta ei tehdä | S + L | APK-002 |
| + | [BRDC-FAST-007](BRDC-FAST-007.md) | ✅ Päätetty kävely jatkuu samana päivänä samasta aktista | S–M | LORE-010 |
| + | [BRDC-BALANCE-002](BRDC-BALANCE-002.md) | ✅ Kaksi ensimmäistä lukua ovat lempeämpiä | S | BALANCE-001 |
| + | [BRDC-STATS-002](BRDC-STATS-002.md) | ✅ Välitilastot päivien väliin | S–M | FAST-007 |
| + | [BRDC-LORE-012](BRDC-LORE-012.md) | ✅ Kaksikymmentä uutta korttia sinne, missä pakka on ohuin | M–L | LORE-011, MONSTER-002 |
| + | [BRDC-GROW-007](BRDC-GROW-007.md) | ✅ Valittu taso näkyy heti | XS | GROW-001 |
| + | [BRDC-CARD-008](BRDC-CARD-008.md) | ✅ Pakka muistaa koko tarinan kortit | S | LORE-012 |
| + | [BRDC-STORY-015](BRDC-STORY-015.md) | ✅ Punainen lanka: kortti vastaa aiempaan | M | CARD-008 |
| + | [BRDC-PLACE-002](BRDC-PLACE-002.md) | ✅ Sama paikka ei aloita joka päivää | S–M | PLACE-001 |
| + | [BRDC-STEPCOIN-003](BRDC-STEPCOIN-003.md) | ✅ Ota kortti 750 askeleella, tarvittaessa lupausta vastaan | S | STEPCOIN-001 |
| + | [BRDC-FAST-008](BRDC-FAST-008.md) | ✅ Päivästä seuraavaan: unohtunut kävely päättyy yöhön | S–M | FAST-007 |
| + | [BRDC-STEPCOIN-004](BRDC-STEPCOIN-004.md) | ✅ Kortin osto askelmittarista | S | STEPCOIN-003 |

## Käytettävyys (katselmus 2026-10-09) → haara `season-3`

Infinite: *"joo, tee tiketti ja jatka.. sitten sen jälkeen tehdään graafinen päivitys"*.
Järjestys: **1** UX-001, UX-004, UX-002, UX-003 → **2** UX-005, UX-006, UX-007 → **3** UX-008.
UX-001…003 koskevat myös nykyistä peliä; ne voi poimia `main`iin hotfixinä Infiniten luvalla.

**Tila 2026-10-09: kaikki kahdeksan `done`.** Kehitystyökalu: [BRDC-SIM-002](BRDC-SIM-002.md) — reitin toisto deviin ja e2e:hen — `done`. [BRDC-SIM-003](BRDC-SIM-003.md) — reitti joka pelaa: seikkailu läpi ja rakennuksia — `done`. [BRDC-ART-008](BRDC-ART-008.md) — grafiikkaa korteille — `done`.

| Tiketti | Mitä | Effort |
|---|---|---|
| [BRDC-UX-001](BRDC-UX-001.md) | Avoin paneeli saa ruudun — kävelyarkki kutistuu | S–M |
| [BRDC-UX-002](BRDC-UX-002.md) | Reunakorttien jono — yksi kerrallaan | S–M |
| [BRDC-UX-003](BRDC-UX-003.md) | Päällekkäisyysbugit: menu-nappi, Ledgerin otsikko, leikkautuvat napit | S |
| [BRDC-UX-004](BRDC-UX-004.md) | Keep välilehdille, ja lisätiedot togglen taakse | M |
| [BRDC-UX-005](BRDC-UX-005.md) | Hex-kortti: tärkeimmät toiminnot ensin, loput "More" | M |
| [BRDC-UX-006](BRDC-UX-006.md) | Lore tiiviimmäksi | S |
| [BRDC-UX-007](BRDC-UX-007.md) | Valinnat tiiviiksi listaksi | S–M |
| [BRDC-UX-008](BRDC-UX-008.md) | Pienet: nauha, You, Tavernan valmiit, kylän laituri, Ledgerin välilehdet | S–M |

## Onboarding: Pitäjän kirja (Keeper's Charter) — 2026-10-13 → `main`

Infinite: *"Pelin ominaisuudet on räjähtänyt käsiin, mutta jotenkin tuntuu että peli on sekava"*.
Päätökset: **1** asteittain avautuva käyttöliittymä, **2** kerran per valtakunta (luku V uusiutuu
joka kausi), **3** palkinto vie lähemmäs seuraavaa tavoitetta, **4** Kirja korvaa opetuskortit ja
Counselin. Järjestys: 001 → 002 → 003 → 004 → 006 → 005.

| Tiketti | Mitä | Effort | Tila |
|---|---|---|---|
| [BRDC-ONBOARD-001](BRDC-ONBOARD-001.md) | Moottori, Keepin Today-kortti, Up next -nauha | M | `done` |
| [BRDC-ONBOARD-002](BRDC-ONBOARD-002.md) | Luvut I–II: maa ja Työt, *Show me* | S–M | `in-progress` |
| [BRDC-ONBOARD-003](BRDC-ONBOARD-003.md) | Kasvata puuttuvan resurssin saantia | S | `done` |
| [BRDC-ONBOARD-004](BRDC-ONBOARD-004.md) | Yksi ääni: opetuskortit, Counsel ja reunavihje pois | M | `done` |
| [BRDC-ONBOARD-005](BRDC-ONBOARD-005.md) | Asteittain avautuva käyttöliittymä | M | `done` |
| [BRDC-ONBOARD-006](BRDC-ONBOARD-006.md) | Luvut III–V: valtakunta, kaupunki, kausi | M | `done` |

Käytettävyys jatkuu: [BRDC-HUD-006](BRDC-HUD-006.md) — kapea ja leveä HUD — `done`. [BRDC-ECON-010](BRDC-ECON-010.md) — pussin kirjoitukset lukon sisällä — `done`.

## Päätökset 2026-10-13 (kysely) — rakennusjono

Infinite vastasi avoimiin kysymyksiin. Jono, pienimmästä isoimpaan:

1. **Siivous:** [BRDC-WAGER-008](BRDC-WAGER-008.md) Wagerin koodi poistetaan ·
   [BRDC-REGRESSION-000](BRDC-REGRESSION-000.md) kattavuusportti (`@vitest/coverage-v8` hyväksytty) ·
   neljä *Seeker*-valtakuntaa Chroniclesissa ovat testijäänteitä → poistetaan Workerin KV:stä
   (Infinite ajaa komennon, admin-avain pysyy hänellä)
2. **Pienet:** [BRDC-TRADE-001](BRDC-TRADE-001.md) · [BRDC-IDENTITY-001](BRDC-IDENTITY-001.md) ·
   [BRDC-APK-001](BRDC-APK-001.md) (odottaa latausosoitetta)
3. **Mekaniikat:** [BRDC-CLAIM-010](BRDC-CLAIM-010.md) ·
   [BRDC-RAID-001](BRDC-RAID-001.md) · [BRDC-QUEST-006](BRDC-QUEST-006.md) (*What Sleeps at the Shore* toiseksi taruksi)
4. **Ihmeet** WONDER-004…012 yksi kerrallaan, luonnos ensin Infiniten hyväksyttäväksi
5. [BRDC-WORLD-001](BRDC-WORLD-001.md) kun Härmälän kiinteä kartta-aineisto (Claude Design) on valmis

Suljettu: CLAIM-015 (CLAIM-017 kattaa), CLAIM-016 (`ANCHOR_BONUS` pysyy 200), WAGER-JSON-003.
VIGIL-002: kenttämittaus 2026-10-14; APK-polku on BRDC-APK-001.

Tila 2026-10-14: siivous, TRADE-001 ja IDENTITY-001 `done`. [BRDC-TRAIL-004](BRDC-TRAIL-004.md)
(polut teiksi) siirretty ideapankkiin — Infinite ei näe sille käyttöä nyt.
