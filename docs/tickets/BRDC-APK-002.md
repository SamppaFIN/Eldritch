# BRDC-APK-002 — Peli itse Android-sovelluksena: kävely taskussa, tarina kotona

| | |
|---|---|
| **Alue** | `apps/game/android/` (Capacitor 6), `features/tale/` (jälkikäteen toisto), `features/vigil/` |
| **Vaihe** | Season 4 |
| **Effort** | L |
| **Riippuvuudet** | BRDC-APK-001 (GPX-playback, valmis), BRDC-VIGIL-002 (lukittu puhelin), BRDC-FAST-001 |
| **Lähde** | Infinite 2026-12-09 (ääni): *"tähän voitaisiin ehkä APK-sovelluksen, että saadaan jatkuva seuranta ja voidaan sitten pitää kännykkä taskussa ja kävellä reitti ja kotona kelata nämä mitä on tapahtunut"* · *"Voisiko samaa ohjelmatyyppiä käyttää puhelimessa myös?"* |
| **Status** | `done` — v0.26.0: APK rakentuu Actionsissa ja julkaistaan apk-latest-releaseen; debug-allekirjoitus kunnes avainsalaisuudet asetetaan |

## 🔴 RED

Peli on PWA. Työpöydällä ja puhelimessa sen voi asentaa omaksi ikkunakseen (*Install app* /
*Add to Home Screen*), mutta asennettu PWA on yhä selain: kun puhelimen näyttö lukittuu,
selain pysäyttää sijainnin seurannan (VIGIL-002:n kenttämittaus). Taskussa kävely ei siis
tuota kortteja, eikä reittiä jää talteen.

APK-001 ohjaa erilliseen nauhoitus-APK:hon ja toistaa sen GPX:n. Se on kaksi sovellusta ja
käsityötä tiedostojen kanssa.

## 🟢 GREEN

- [ ] **Sama peli Android-sovelluksena** (Capacitor 6, sama bundle kuin web, `claude.md`:n
      mukaan allekirjoitettu APK, ei Play Storea).
- [ ] **Taustaseuranta foreground-palvelulla**: pysyvä ilmoitus *"Eldritch kuuntelee
      askeliasi"*, sijainti talteen myös näytön ollessa lukittuna; samat anti-cheat-suodattimet
      (tarkkuus, nopeus, väli) kuin selaimessa.
- [ ] **Kortit kävellessä**: värinä kun kortti tulee; kortti odottaa, kunnes puhelin otetaan
      esiin (FAST-001: kortti ei vanhene).
- [ ] **Tai kotona jälkikäteen**: *"Tänään kävelit 2,1 km — 9 korttia odottaa"*. Kävely
      toistetaan kartalla (APK-001:n playback) ja kortit pelataan järjestyksessä samoilla
      paikoilla ja maastoilla kuin kävellessä.
- [ ] Päivitykset: `version.json` Pagesissa ja sovelluksen käynnistystarkistus
      (`claude.md` §Distribution), latauslinkki pelistä (APK-001:n avoin kohta).
- [ ] `pnpm test && pnpm typecheck && pnpm lint:lines` + Android-build toisella koneella

## Huomiot

- PWA:n asennus puhelimeen toimii jo nyt (Chrome: ⋮ → *Install app*), ja se riittää kun
  puhelin on kädessä. Taskussa kävelyyn tarvitaan tämä APK.
- iOS: sama Capacitor-projekti, mutta taustasijainti vaatii App Storen; ei tämän tiketin
  laajuutta.

## Päätökset (Infinite 2026-12-09)

*"Pidetään sekä PWA että APK-versio mahdollisena, tehdään helpoksi asentaminen. Ja korteista,
mikäli avaa pelin, niin ne tulee kävellessä, taikka jos peli on takana pyörimässä, ne jäävät
jonoon, jonka pelaaja voi purkaa sitten kotona."*

1. **Molemmat asennustavat**: PWA pysyy, APK rinnalle. Asennus helpoksi: GitHub Actions
   rakentaa allekirjoitetun APK:n jokaisesta julkaisusta Pagesiin, ja pelin valikossa on
   *Asenna* -kohta, joka tarjoaa puhelimessa APK-latauksen ja muualla PWA-asennuksen.
2. **Kortit**: peli auki → kortti tulee heti kävellessä. Peli taustalla tai näyttö lukossa →
   kortit jonoon (paikka ja maasto talteen), ja jono puretaan, kun peli avataan
   (*"9 korttia odottaa"*).

## Toteutus (v0.26.0, 2026-12-11)

- `apps/game/android/` (Capacitor 6.2), `capacitor.config.ts` (`useLegacyBridge`), sovellus `fi.samppafin.eldritch`.
- `@capacitor-community/background-geolocation` 1.2.26: foreground-palvelu ja ilmoitus
  *"Eldritch Sanctuary listens to your steps"*; `features/trail/nativeGeo.ts`, `usePositionSource` käyttää sitä sovelluksessa.
- Taskutila ja korttipino (v0.24.0) toimivat sellaisenaan: sovellus taustalla = näkymä piilossa = kortit pinoon.
- `.github/workflows/apk.yml`: jokaisesta mainin pushista APK release-tagiin `apk-latest`; valikossa *Android app*.
- **Avoin:** pysyvä allekirjoitusavain repon secreteihin (`APK_KEYSTORE_B64`, `APK_KEYSTORE_PASSWORD`, `APK_KEY_ALIAS`,
  `APK_KEY_PASSWORD`). Ilman niitä build allekirjoitetaan CI:n debug-avaimella, jolloin päivitys vaatii vanhan poiston.
