# BRDC-S4-000 — Päätökset: Season 4, uusi sääntösetti

| | |
|---|---|
| **Alue** | koko peli · `claude.md` §2, §6, §9 |
| **Vaihe** | 4 — Season 4: korttipeli (haara `season-4`) |
| **Effort** | — |
| **Riippuvuudet** | — |
| **Lähde** | GitHub-issuet #2–#12 (2026-11-30) · Infinite 2026-12-01 (puhe) |
| **Status** | `done` — päätökset kirjattu 2026-12-01 |

## 🔴 RED

Issuet #2–#12 kuvaavat uuden kauden: kevyt, yksin pelattava Lovecraft-henkinen korttipeli,
jossa yksi kävely on kokonainen istunto. Season 3:n säännöt (4X + Arkham) eivät taivu siihen,
eikä koodissa ole paikkaa toiselle sääntösetille. Päätökset ovat issueissa ja puheessa, eivät
yhdessä paikassa.

## Päätökset 2026-12-01

1. **Uusi kausi, uusi sääntösetti.** Kevyt korttipeli, joka kytkeytyy aluevaltaukseen,
   askeliin ja kauden kelloon (#2, #8). Nimi pelissä on oma, ei "Arkham".
2. **4X tauolle, ei poisteta.** Rakennukset (Works), tutkimus, ihmeet, mana ja riitit,
   kansalaiset, masterworkit, suurhenkilöt, kauppareitit ja aikakaudet piilotetaan.
   Koodi ja tallennukset säilyvät. Infinite: *"ei tarvita nyt rakennuksia, teknologioita,
   ihmeitä … pystytään tauolle. Säilytetään, että voidaan palata myöhemmin."*
3. **Vanha sääntösetti säilyy koodissa ja gitissä.** Tagi `season-3-final` (v0.11.14).
   Sitä ei tarvitse pelata pelin sisällä nyt: *"riittää, että sääntösetti säilyy koodissa"*.
4. **Fast mode on Season 4:n oletus** (#7). Normaali tila jää asetukseksi.
5. **Säilyy ennallaan:** heksat ja askelvaltaus (CLAIM-009, CLAIM-017), kotipesä, kauden
   nelivaiheinen kierros ja Doom (#4), päivän Mythos-kortti, portit, ankkurit (#5), klaanit.
6. **Oma mytologia** (#6). Pelissä ei käytetä nimeä "Arkham Horror" eikä Fantasy Flightin
   tai Asmodeen grafiikkaa, korttikehyksiä, korttitekstejä tai heidän omia hahmojaan.
   Lovecraftin omissa teksteissä julkaistut olennot ja paikat ovat käytettävissä. Tunnelma
   lainataan, ilmiasu tehdään itse.
7. **Äänet avataan korteille.** `claude.md` §6 sääntö 6 parkkeeraa audion. Infinite
   2026-12-01: *"hienot ääniefektit"*. Sama muoto kuin valtauksen chime: syntetisoitu
   `AudioContext`, ei äänitiedostoja, kytkettävissä pois (`BRDC-ART-009`).
8. **Korttiteema haetaan Claude Designilla** (`BRDC-ART-009`). Grafiikka piirretään
   kaavoista koodina; tekniikat Infinite-portfoliosta (`SamppaFIN/Infinite`).

9. **Sääntösetti on yhdessä paikassa:** [`files/SEASON4-RULES.md`](../../files/SEASON4-RULES.md),
   pelitestattu 2026-12-01 simulaattorilla `files/playtest/season4_sim.py`. Tikettien luvut
   tulevat sieltä. Pohjana on kaikkien neljän Arkham-sarjan pelin korttityypit, lainattuna
   rooleina, ei niminä (Infinite 2026-12-01).

## Avoimet (Infinite päättää)

- **Sääntösetin hyväksyntä** (`SEASON4-RULES.md` on ehdotus v0.1).

- Kauden nimi. Työnimi *Revontulien kutsu* (#4, #6).
- Pidetäänkö kartta kauden vaihtuessa (Season 2 → 3 pidettiin) vai pyyhitäänkö. Valitaan
  `season-admin`issa arkistoitaessa, ei koodissa.
- Numerot tiketeissä ovat oletuksia, merkitty niin.
- 2026-12-05 (v0.13.0) korttipeli kulkee loppuun asti, ja kolme sääntöä on tehty oletuksin:
  Reckoningissa voitettu olento vie Muinaiselta 100 per menestys ja valmis akti 200; reittimuisti
  antaa ilmaisen myytoskortin; `?s4`-esikatselu kävelee talvessa. Pelitestaamatta.
- Mitä *normaali tila* tarkoittaa korttipelissä (FAST-001), vai jätetäänkö se pois.
- Mitä seikkailijalle tapahtuu kauden sinetöinnissä: jatkaako tarina seuraavaan kauteen vai
  päättyykö se Chroniclesiin.

## Issueiden kartta

| Issue | Tiketti |
|---|---|
| #2 GPS-reitti siemenenä | `BRDC-ROUTESEED-001` |
| #3 Askeleet valuuttana | `BRDC-STEPCOIN-001` |
| #4 Talvikausi | `BRDC-WINTER-001` |
| #5 Vanhat ankkurit | `BRDC-ANCHOR-001` |
| #6 Lisenssi | tämä tiketti, kohta 6 |
| #7 Fast mode (tupla #10) | `BRDC-FAST-001` |
| #8 Seikkailija (tupla #11) | `BRDC-ADVENTURER-001` |
| #9 Lore-pankki (tupla #12) | `BRDC-LORE-001` |
| — sääntösetti ja 4X tauolle | `BRDC-RULESET-001` |
| — korttipelin runko | `BRDC-HAND-001` |
| — korttiteema ja äänet | `BRDC-ART-009` |

## Järjestys

RULESET-001 → HAND-001 → ADVENTURER-001 → ROUTESEED-001 → STEPCOIN-001 → FAST-001 →
ANCHOR-001 → WINTER-001. LORE-001 kirjoitetaan datana heti ja siirtyy koodiin valmiisiin
mekaniikkoihin. ART-009:n teema etenee rinnalla, kytkentä peliin HAND-001:n jälkeen.

## 🟢 GREEN

- [x] Päätökset kirjattu yhteen paikkaan
- [x] `claude.md` §2 (vaihe), §6 sääntö 6 (äänet) ja §9 (Season 4) päivitetty
- [x] Jokainen issue on tiketissä; tuplat #10–#12 nimetty

## Ei tässä

Toteutus. Jokainen tiketti yllä on oma työnsä.
