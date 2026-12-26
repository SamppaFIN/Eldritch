# BRDC-IOS-001 — iPhone: sama kuin Android-sovellus

| | |
|---|---|
| **Alue** | `apps/game/ios/` (uusi), `features/install/`, `index.html`, `.github/workflows/` |
| **Effort** | S + L |
| **Lähde** | Infinite 2026-12-26 (puhe): *"iPhoneillahan ei ole appia"* · *"miten me toteutetaan iPhoneille vastaava Android-appi"* |
| **Riippuvuudet** | BRDC-APK-002 |
| **Status** | vaihe 1 `done` 2026-12-26 — oikealla iPhonella kokeilematta · vaihe 2 `dropped` 2026-12-26 |

## 🔴 RED

Android-sovellus laskee kävelyn taskussa näyttö kiinni. iPhonella on vain selain ja kotinäytön
verkkosovellus, joissa kävely laskee vain näyttö päällä.

Kotinäytön kuvake on lisäksi rikki: `apple-touch-icon` on SVG, ja [Safari lataa sen mutta ei käytä
sitä](https://firt.dev/notes/pwa-ios/).

## 🟢 GREEN

**Vaihe 1, nyt (S, ei maksa mitään)**

- [x] 180 × 180 PNG kotinäytön kuvakkeeksi
- [x] *How you play* kertoo iPhonella kolmella rivillä, miten peli lisätään kotinäytölle, eikä
      tarjoa Android-latausta
- [x] Sama kohta sanoo suoraan, ettei kävely laske taskussa iPhonella

**Vaihe 2, oikea sovellus — ei tehdä (Infinite 2026-12-26)**

- [ ] Capacitor-projekti `apps/game/ios/`: sama peli, sama paikannusliitännäinen kuin Androidissa.
      [Liitännäinen tukee iOS:ää](https://github.com/capacitor-community/background-geolocation);
      se vaatii `UIBackgroundModes: location` ja lupatekstit
- [ ] Käännös GitHub Actionsin macOS-koneella, jolloin omaa Macia ei tarvita
- [ ] Jakelu TestFlightilla: [yksi versio on testaajilla 90 päivää](https://developer.apple.com/help/app-store-connect/test-a-beta-version/testflight-overview)
- [ ] Kenttätesti: kilometri taskussa, näyttö lukossa

## Päätös

Infinite 2026-12-26: *"Ei tehdä iphonee"*. iPhonella pelataan selaimessa tai kotinäytöltä. Jos asia
nousee uudestaan, lähtökohta on tämä:

Vaihe 2 vaatii Applen kehittäjäjäsenyyden, joka on maksullinen (noin 99 $ vuodessa, tarkistettava
Applelta ennen tilaamista). iPhonelle ei voi ladata sovellusta suoraan linkistä niin kuin APK:n.

## Tulos, vaihe 1

- `apps/game/public/apple-touch-icon.png`, 180 × 180, täysi neliö ilman läpinäkyvyyttä. iPhone
  pyöristää kulmat itse.
- *How you play* näyttää iPhonella kolme askelta, eikä Android-latausta. Se sanoo myös, ettei kävely
  laske taskussa, ja että kotinäytön pelillä on oma tallennuksensa: [se ei jaa sitä Safarin
  kanssa](https://bugs.webkit.org/show_bug.cgi?id=181849).
- Testi `e2e/install.spec.ts`, 360 ja 320 pikselin levyisenä, iPhonen tunnisteella Chromiumissa.
