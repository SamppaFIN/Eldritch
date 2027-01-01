# Season 4 — sääntösetti: Kävelijän tarinat (ehdotus v0.1, pelitestattu)

**Tila:** ehdotus, odottaa Infiniten hyväksyntää · 2026-12-01
**Tiketit:** [`BRDC-S4-000`](../docs/tickets/BRDC-S4-000.md) ja sen kartta
**Pelitesti:** [`playtest/season4_sim.py`](playtest/season4_sim.py) arvoilla
[`playtest/season4_rules.json`](playtest/season4_rules.json):
`python3 files/playtest/season4_sim.py "$(cat files/playtest/season4_rules.json)"`

Kevyt, yksin pelattava Lovecraft-korttipeli, jossa **yksi kävely on yksi tarina**. Pohjana on
kaikkien neljän Arkham-sarjan pelin korttityypit (Arkham Horror 3e, Eldritch Horror,
Arkham Horror: The Card Game, Mansions of Madness). Niistä lainataan vain **roolit ja
rakenne**. Nimet, tekstit ja grafiikka ovat omia (`BRDC-S4-000` kohta 6).

---

## 1. Seikkailija

- Nimi ja kolme ominaisuutta: **Rohkeus**, **Tarkkaavaisuus** ja **Vakaus**. Jaetaan 6 pistettä,
  kukin 1–4.
- **Mieli** = 6 + Vakaus (7–10).
- Oma kyky ja oma **varjo**, eli henkilökohtainen heikkous, joka nousee pakasta joskus.

## 2. Noppatesti

- Noppia = ominaisuus + 1 + esineet + taidot. Menestys on 5–6, siunattuna 4–6 ja kirottuna
  vain 6. Noppamoottori on sama kuin `investigator.ts`:ssä; asteikko vain alkaa ykkösestä.
- Vaikeus on 1–2 menestystä.
- **Johtolanka** heittää yhden nopan uudelleen. Johtolanka on myös tarinan edistymistä, joten
  sen käyttö on oikea valinta.
- **Armo:** kahden epäonnistumisen jälkeen seuraava testi saa +1 nopan.

## 3. Tarina (fast mode, oletus)

| Vaihe | Mitä tapahtuu |
|---|---|
| **Esinäytös** | Reitin sävy (`BRDC-ROUTESEED-001`) valitsee esinäytöskortin: tarinan aihe sekä sen Akti- ja Varjopakka |
| **Kohtaukset** | Ensimmäinen tulee minuutin ja 50 metrin jälkeen, sitten aina kun on kulunut **≥ 2¾ min ja kävelty ≥ 130 m** |
| **Loppukortti** | Tulee aina, ilman testiä. Palkinto, jos yksikin akti valmistui, muuten +1 XP |
| **Tuomio** | Jos Varjo kääntyi useammin kuin akteja valmistui, seikkailija saa kauhukortin |

**Lempeä alku** (`BRDC-BALANCE-002`, `horrorCap`): ensimmäisen kierroksen luvuissa 1 ja 2 yksi kävely
antaa enintään yhden kauhukortin, sen jälkeen enintään kaksi. Raja koskee mielen murtumista ja
Varjon voittamaa iltaa yhdessä.

**Kävelyn päättäminen** (`BRDC-FAST-007`, `resume.ts`): päivän tarina jää kesken, ei ala alusta.
Saman päivän seuraava kävely jatkaa samasta aktista: johtolangat, Varjo, haavat, Seuraaja ja
käytetyt kyvyt säilyvät. Jokainen päätös maksaa vain sen, mikä on uutta edellisen jälkeen, joten
viisi lyhyttä kävelyä antaa saman kuin yksi pitkä. Uusi päivä avaa seuraavan luvun, ja sen aktit
alkavat ensimmäisestä. Päätetty kävely ei jatku itsestään 30 minuuttiin, jotta kotimatka on rauhassa.
Jos kävelyä ei päätetä, yö päättää sen (`BRDC-FAST-008`): päivä on vaihtunut, eikä kolmeen tuntiin ole
kävelty tai otettu korttia.

**Päivien välissä** (`BRDC-STATS-002`, `days.ts`): uuden päivän ensimmäinen kävely avaa ennen lukua
sivun, jolla edellinen päivä on koko tarinan vieressä: kohdatut kortit, läpäistyt testit, voitetut
hirviöt, käydyt paikat, aktit, saadut kortit ja kokemus. Löytö, lepo ja välitapahtuma ovat kohdattuja
mutta eivät testejä.

**Kohtauskortti:** kuvaus ja 2–3 tietä, joilla on kullakin oma hinta ja palkinto
(`BRDC-STORY-011`, `deals.ts`):

| Tie | Vaatii | Antaa | Maksaa |
|---|---|---|---|
| **Varma** | kortin vaikeus | sen verran johtolankoja (kauhukortti: ei mitään) | — |
| **Rohkea** | yhden enemmän | kaksi johtolankaa enemmän | huti: Varjo +1 heti |
| **Kauppa** | kortin vaikeus | löytö, myytoskortti, +3 Mieltä tai Varjo −3 | heti: −1 Mieli, Seuraaja tai Varjo +1 |

Epäonnistuminen maksaa −1 Mielen tai antaa **haavan** (−1 noppa sille ominaisuudelle tämän
kävelyn ajan) ja kasvattaa Varjoa yhdellä.

**Syvemmälle?** Läpäisyn jälkeen voi painaa: vaikeus 2, palkintona +1 johtolanka ja 30 %:n
todennäköisyydellä löytö, hintana epäonnistuessa −1 Mieli.

| Kohtauslaji | Osuus | Testi | Seuraus |
|---|---:|---|---|
| Kohtaus | 55 % | valinnan mukaan, 1–2 | johtolanka / Mieli tai haava |
| Olento | 18 % | Rohkeus 2 | häviö: **Seuraaja** vie −1 Mielen joka kohtauksessa, kunnes se kukistetaan tai kävelet sen karkuun (35 % per väli, reipas kävely riittää) |
| Kauhu | 12 % | Vakaus 1–2 | häviö: −2 Mieli |
| Löytö | 10 % | ei testiä | esine, taito tai loitsu; viidellä löydöllä oma antinsa (`BRDC-LORE-012`): +2 Mieltä, kauhu pois, myytoskortti, +2 johtolankaa tai lyhty |
| Portti | 5 % | Tarkkaavaisuus 2 | Toinen maailma: +2 johtolankaa ja löytö / −2 Mieli |

**Varjo** (agenda): kasvaa yhdellä jokaisesta kohtauksesta ja epäonnistumisesta. Kynnys on 5,
seuraavalla kierroksella 4, sitten 3 (`BRDC-BALANCE-001`). Kun kynnys täyttyy: −1 Mieli ja Seuraaja ilmestyy.

**Akti:** johtolankoja 4, 4, 5, 5… Jokainen valmis akti antaa palkinnon, +1 XP ja +1 Mielen.

**Myytoskortti:** ostetaan askelilla (`BRDC-STEPCOIN-001`), hinta 500 askelta, fast modessa
750. Antaa +2 noppaa yhteen testiin, mutta Varjo kasvaa yhdellä.

**Kortin osto** (`BRDC-STEPCOIN-003`, `-004`): Steps-ruudusta saa seuraavan kortin heti, aina 750
askeleella. Jos kukkaro ei riitä, pelaaja lupaa kävellä loput. Kukkaro menee miinukselle, eikä askelilla
voi ostaa muuta ennen kuin velka on kävelty.

**Reittimuisti** (`BRDC-FAST-001`, toteutettu 2026-12-05): kun kortti nostetaan res 9 -solussa,
jossa on kävelty edellisten seitsemän päivän aikana, mukana tulee ilmainen myytoskortti
todennäköisyydellä 10 % per toistopäivä, enintään 50 %. Käteen mahtuu kaksi ilmaista; ilmainen
pelataan ennen askelia.

**Isku maksaa sen, minkä kortti sanoo** (`BRDC-BALANCE-001`): yksin kävelevän × 0,75 poistui.

**Loppuhirviö** (`BRDC-STORY-009`) tulee vain luvussa 7. Luvuissa 1–6 siitä näkyy yksi merkki:
ääni, jälki, varjo, käsi, kasvot, nimi. Voitettu merkki on oppi, ja kaksi oppia antaa yhden
nopan lisää loppuhirviötä vastaan. Loppuhirviö kestää kahdeksan osumaa.

**Kaupungin hirviöt** (`BRDC-MONSTER-002`): kymmenellä hirviöllä on kullakin yksi oma sääntö, joka
lukee kortissa, esimerkiksi *hears no words: spells do nothing here*. Kolmella pienellä lisää
(`BRDC-LORE-012`): hansikas vie johtolangan Mielen sijaan, kohtelias ei lyö ensimmäisellä
kierroksella, ja lumilyhty palaa itsestään osuman verran joka kierros.

**Toinen hetki** (`BRDC-LORE-011`) on jokaisella kohtauksella oma. Kauhuilla ja ikkunoilla on lajinsa
yhteiset neljä, eikä sama tule kahdesti yhdellä kävelyllä; viidellä uudella on omansa (`BRDC-LORE-012`).

**Välitapahtuma** (`BRDC-EVENT-003`) on kevyt hetki: kaksi vastausta, ei noppia, ei Varjon askelta.
Enintään yksi kävelyllä, useimmin kovan kortin jälkeen (30 %, muuten 6 %). Osa vastauksista palaa
seuraavalla kävelyllä.

### Pakan muisti ja punainen lanka (BRDC-CARD-008, BRDC-STORY-015)

- Kortti, jota tässä tarinassa ei ole nähty, tulee ennen nähtyä. Kun lajin kaikki kortit on nähty, palaavat
  ne, joiden näkemisestä on pisin aika.
- Joka kolmas pakan kortti haetaan niistä, jotka vastaavat aiempaan korttiin. Kortti sanoo yhteyden ja
  kertoo päiväkirjasta, milloin aiempi tuli ja miten siinä kävi. Noppiin lanka ei vaikuta.
- Paikat, enteet, loppuhirviö ja välitapahtumat eivät kuulu kumpaankaan.

## 4. Mieli, kauhu ja hulluus

- Mielen yläraja on 3 + Maltti: +1, kun Maltti on 1, 3 ja 5 (`maxMind`). Aluksi siis 4 tai 5.
- Kun Mieli putoaa nollaan kesken kävelyn, seikkailija saa **kauhukortin kuvapuoli alaspäin**
  ja Mieli palautuu kolmannekseen (ylöspäin pyöristettynä). **Kävely jatkuu aina.**
- Yhdellä kävelyllä voi saada enintään kaksi kauhukorttia.
- **Kaksi kauhukorttia kääntyy:** hulluus kasvaa yhdellä, ja yksi korteista jää
  **hulluuskortiksi**. Se on salainen tavoite tai pysyvä outous, esimerkiksi *"kävele huomenna
  reitti, jota et ole koskaan kulkenut"*.
- Tarina, jossa valmistuu kolme aktia tai enemmän, pyyhkii yhden kauhukortin pois.
- **Hulluus 3** päättää seikkailijan tarinan Chroniclesiin. Uusi seikkailija perii yhden esineen.
  Pelaaja valitsee sen kantamistaan esineistä (tai ei mitään), ja se tulee aloituskortin rinnalle,
  enintään kaksi esinettä. Taidot ja loitsut eivät periydy.
- Yön yli Mieli palautuu +2.
- Kortti varoittaa, kun yksi huti voi päättää tarinan (`peril.ts`), ja lopetusnappi kertoo hintansa.

## 5. Reppu ja eteneminen

| Kortti | Vaikutus |
|---|---|
| Esine | pysyvä +1 noppa yhteen ominaisuuteen |
| Taito | kertakäyttöinen +1 noppa testiin |
| Loitsu | kerran kävelyllä +2 noppaa; hinta (1/3: −1 Mieli) paljastuu vasta lausuttaessa |
| Kokemus | 10, 16, 22… XP per ominaisuuspiste, katto 5 |

**Mukana ja kotona** (`BRDC-HAND-002`): vain mukana olevat kortit vaikuttavat. Esineillä, taidoilla
ja loitsuilla on yksi yhteinen raja: hahmosta riippuen 5–7, ja lisää tasoilla 1, 3, 5…, enintään 10.
Muut odottavat kotona. Vaihto onnistuu aina, kun kortti ei ole auki. Uusi kortti menee kotiin, jos
mukana ei ole tilaa, joten mikään ei katoa. Pyhäinjäännökset ja myytoskortit eivät vie paikkaa.

**Askelkauppa** (`BRDC-STEPCOIN-002`): *The step counter* on aina auki Places-välilehdellä. Hyllyssä
on neljä tavaraa, ja se vaihtuu joka päivä: taito tai keitto 1 300 askelta (noin 1 km), loitsu 2 600,
esine 3 900 (noin 3 km). Kartalta löydetty kauppa avaa takahyllyn keskiyöhön asti: viidenneksen
halvempi, kaksi esinettä ja kynttilä.

**Paikat** (`BRDC-PLACE-001`): lista on järjestetty lähimmästä, ja kaupungin omat paikat ovat mukana
5 km:n säteeltä. Perillä riviltä saa paikan oman kortin heti, kerran päivässä.
Itsestään paikka antaa korttinsa korkeintaan kerran seitsemässä päivässä (`BRDC-PLACE-002`).

## 6. Kausi

Doom (`DOOM-001`) kiristää korttien vaikeutta: vaikeiden kohtausten osuus nousee 40 %:sta
85 %:iin kauden loppuun mennessä. Päivän Mythos-otsikko, portit, Reckoning ja talvi
(`BRDC-WINTER-001`) jatkavat nykyisellään. Tarinan loppukortti näyttää huomisen otsikon,
joka on päivittäinen koukku.

Toteutettu 2026-12-05 (luvut oletuksia, ei pelitestattu):

- **Kauden mysteerit:** jokainen tarinassa löydetty johtolanka lasketaan kauden summaan, ja summa
  lähetetään Workerille (`/season/clues`, sama kuin Season 3:n tutkijalla).
- **Reckoning:** kun kausi on Reckoningissa, jokainen tarina alkaa esinäytöksellä *It Is Awake*.
  Voitettu olento vie Muinaiselta 100 per menestys ja valmis akti 200 (Seal). Vahinko kulkee
  valtakunnan Reckoning-kirjanpidon kautta, joten se näkyy myös Legacyssä.
- **Talvi** (`Season.overlay = 'winter'`): lumimyrskypäivinä (noin 20 %) kortin yksi tie on suoja,
  jolla riittää yksi menestys, ja rohkea tie vaatii yhden lisää (`BRDC-WINTER-002`). Revontulten kuuden päivän syklissä huippupäivänä loitsu saa +1 nopan,
  hiljaisena −1. Talvikauden Legacy × 1,3.

---

## 7. Mistä kukin korttityyppi tulee

Lainataan rooli, ei nimeä eikä tekstiä.

| Peli | Korttityyppi siellä | Meillä |
|---|---|---|
| Arkham Horror 3e | Kaupunginosan kohtaamiset | Kohtauskortit sävyvyöhykkeittäin ja ankkurikortit |
| Arkham Horror 3e | Uutisotsikot | Huomisen Mythos-otsikko loppukortissa |
| Arkham Horror 3e | Terror, arkisto | Kaupungin kauhu (`TERROR-001`), Kauden kirja |
| Eldritch Horror | Mythos-kortit | Askelilla ostettava myytoskortti |
| Eldritch Horror | Prelude | Esinäytöskortti |
| Eldritch Horror | Conditions | `condition.ts` ennallaan (Velka, Kirous, Siunaus…) |
| Eldritch Horror | Other World, Mystery | Porttikohtaus, kauden mysteerit (`MYSTERY-001`) |
| Eldritch Horror | Assets, Artifacts, Spells | Esineet ja loitsut |
| The Card Game | Tutkija + oma heikkous | Seikkailija + oma varjo |
| The Card Game | Agenda- ja Act-pakat | Varjo- ja Aktiradat |
| The Card Game | Skill-kortit | Taitokortit testiin |
| The Card Game | Enemy, Treachery | Olento/Seuraaja, epäonnistumisen seuraus |
| The Card Game | XP ja trauma | Kokemus, kauhu ja hulluus |
| Mansions of Madness | Kuvapuoli alas -vamma- ja kauhukortit | Kauhukortit |
| Mansions of Madness | Insane-kortit salaisine tavoitteineen | Hulluuskortit |
| Mansions of Madness | Loitsun piilotettu seuraus | Loitsun hinta paljastuu lausuttaessa |
| Mansions of Madness | Arvoitukset | Ankkurin arvoitus (myöhemmin) |

Card Gamen kaaospussi jätetään pois: noppamoottori on jo olemassa ja testattu.

---

## 8. Pelitesti 2026-12-01

2 000 kautta × 39 päivää per profiili, ahne mutta järkevä tekoälypelaaja. Ensimmäinen versio
ja viisi korjauskierrosta; alla lopullinen.

| Mittari | Tavoite | 12 min päivittäin | 30 min päivittäin | Sekalainen (5/7 pv, 12–30 min) |
|---|---|---:|---:|---:|
| Kohtauksia / kävely | 12 min ≥ 3, 30 min ≥ 8 | 4,9 (min 3) | 10,6 (min 7*) | 7,3 |
| Testien läpäisy | 60–70 % | 70 % | 71 % | 69 % |
| Läpäisy viikko 1 → 5 | tasainen ±5 pp | 67 → 70 % | 69 → 72 % | 67 → 68 % |
| Päätöksiä / kohtaus | ≥ 1,8 | 2,1 | 2,1 | 2,1 |
| Akteja / kävely | 12 min ≥ 1 | 1,1 | 2,2 | 1,5 |
| Kävelyt ilman aktia | ≤ 25 % | 20 % | 2 % | 11 % |
| Varjo voitti tarinan | — | 16 % | 18 % | 16 % |
| Myytoskortteja / kävely | 0,5–1,5 (12 min) | 1,3 | 3,3 | 2,1 |
| 4+ epäonnistumista putkeen | ≤ 5 % | 0,7 % | 4,1 % | 2,9 % |
| Ensimmäinen hulluus, päivä (mediaani) | — | 14 | 5 | 14 |
| Hulluus kauden lopussa | 1,5–3,5 | 1,8 | 3,9 | 1,7 |
| Tarina päättyi kauden aikana | 30 min: 25–50 % | 0 % | 43 % (pv 28) | 0 % |

\* 30 minuutin kävelyistä 0,01 % jäi alle kahdeksan, ja vain poikkeuksellisen monella pysähdyksellä.

**Hahmonrakennukset** (sekalainen profiili): kaikki kuusi testattua jakoa läpäisevät 68–71 %.
Vakaus-painotus (1/1/4) suojaa hulluudelta parhaiten (1,1 vs. tasaisen 1,7), joten valinnalla
on merkitystä ilman, että yksi jako voittaa.

### Mitä testi muutti

| Löydös ensimmäisestä versiosta | Korjaus |
|---|---|
| 12 min kävely tuotti joskus vain yhden kohtauksen (liikennevalot) | Aloituskohtaus 1 min / 50 m jälkeen, väli 2¾ min / 130 m, loppukortti aina |
| Läpäisy 86 %: ei jännitettä | Noppia ominaisuus + 1, vaikeiden osuus 40 % ja nousee Doomin mukana |
| Hahmo kehittyi nopeammin kuin vaikeus kasvoi | XP-hinta kasvaa (10, 16, 22…), esineitä enintään 2 |
| 30 min kävelijä tuli hulluksi kahdessa viikossa, 12 min kävelijä ei koskaan | Kauhukortit: hulluus kertyy tarinoista, ei minuuteista |
| Erikoistunut hahmo (4/1/1) jyräsi | Vaihtoehtoinen ratkaisu on aina yhden menestyksen vaikeampi |
| 30 min kävelyistä 7 %:ssa neljä epäonnistumista putkeen | Armo: kahden epäonnistumisen jälkeen +1 noppa |

## 9. Viihtyvyysarvio

Erillinen läpikäynti pelaajan näkökulmasta: ulkona, yhdellä kädellä, kävellessä.

**Toimii**

- **Kävely ei koskaan katkea pelin takia.** Mielen romahdus antaa kauhukortin, ei lopeta.
- **Jokainen tarina päättyy johonkin.** Loppukortti tulee ilman testiä.
- **Pitkä kävely palkitsee eikä rankaise.** 30 minuutin kävelijän tarina kestää tyypillisesti
  noin neljä viikkoa ja päättyy perintöön, ei game overiin.
- **Lyhytkin kävely on peli.** 12 minuutissa tulee viisi korttia ja yleensä yksi valmis akti.
- **Valintoja riittää:** kortin valinta, *Syvemmälle?*, johtolanka uusintaan vai aktiin, ja myytos.

**Vaatii suunnittelua** (lisätty tiketteihin)

- **Turvallisuus:** kortti odottaa, eikä sillä ole aikarajaa. Saapumisesta kertovat värinä ja
  ääni (`BRDC-ART-009`). Seuraajan karkuun käveleminen ei vaadi juoksua. Mikään ei pyydä
  katsomaan ruutua liikkeessä.
- **Lukukuorma:** kortti näkyy 2¾ minuutin välein, joten tekstin pitää olla luettavissa alle
  30 sekunnissa: enintään 45 sanaa, yksi napautus. Noppa heittää itsensä, ja uusintaa
  kysytään vain, kun yksi menestys puuttuu.
- **Hitaat kävelijät:** alle 2,8 km/h vauhdilla 130 metrin raja hidastaa tahtia. Asetus
  *rauhallinen tahti* laskee rajan 80 metriin.
- **Talvi:** hanskat ja kylmä. Isot napit, ja kortin voi kuitata myös äänellä tai jättää
  odottamaan.

**Ei testattu, eikä voi testata koneella:** korttitekstien laatu, äänten ärsyttävyys
pitkän päälle, akunkulutus ja oikea ulkokävely. `BRDC-FAST-001` vaatii yhden oikean
12 minuutin kävelyn ennen kuin se on `done`.

## 10. Rajaukset

Simulaatio käyttää ahnetta tekoälyä. Oikea pelaaja tekee huonompia ja parempia valintoja, joten
luvut ovat kalibroinnin lähtöpiste, eivät lupaus. Olentojen liikkuminen kartalla, klaanit ja
retkikortit eivät ole tässä versiossa.
