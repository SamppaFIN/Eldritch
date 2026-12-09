# BRDC-S4-005 — Infiniten vastaukset pelitestin v0.21.1 kysymyksiin (2026-12-09)

Kysely tehtiin kysymys kerrallaan, A/B/C.

| # | Kysymys | Vastaus | Toteutus |
|---|---|---|---|
| 1 | Repun ristiriita: palkinto syrjäyttää vanhimman, löytö jätetään maahan | **B: iso katto.** Esim. 10 esinettä; sen jälkeen vanhin putoaa sekä palkinnosta että löydöstä. | `ITEM_CAP` 2 → 10, `SPELL_CAP` 2 → 6, `SKILL_CAP` 4 → 8; löytö (`promised`) syrjäyttää vanhimman kuten palkinto. |
| 2 | Luvun 7/7 jälkeen | Pelaaja voittaa tai häviää loppuhirviölle, ja peli alkaa alusta. **A: hahmo jatkaa** — taso, kyvyt ja reppu säilyvät, kampanja alkaa luvusta 1 vaikeampana. | Luvussa 7 loppuhirviö herää jo ensimmäisen aktin jälkeen; kierros 2+ kääntää Varjon askelta aiemmin (enintään kaksi). |
| 3 | Kykyjen säännöt | Kyvyn pitää muuttaa sääntöä. **A: kerran kävelyssä**, iso poikkeus. | Kykypuut uusiksi: jokainen kyky on kerran kävelyssä laukeava sääntöpoikkeus. |
| 4 | Päivän ilmainen vihje tekee Act 1:stä lähes varman | **A: vihje muuksi** — ilmainen uusinta tai +1 noppa. | Päivän ensimmäisen kävelyn ensimmäinen kortti saa +1 nopan, ei vihjettä. |
| 5 | Numeromotiivi | **A: selkärangaksi** — numero kampanjaan ja aktiriveihin, tavalliset kortit saavat muita aiheita. | Korttien tekstit: järvi, tehdas, revontulet, uni; numero vain kampanjassa. |
| 6 | Demo ja tasonnousu | **A: sekoitus + juhla.** | Demo sekoitetaan (enintään yksi löytö putkeen); tasonnousulle oma kortti, kultautuva kehys, ääni ja värinä. |

Avoin: Infinite aloitti ajatuksen *"mitä se luonto oikeastaan on … luonto voi olla olemus"* — viesti katkesi, odottaa jatkoa.
