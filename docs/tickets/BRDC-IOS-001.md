# BRDC-IOS-001 — iPhone: sama kuin Android-sovellus

| | |
|---|---|
| **Alue** | `apps/game/ios/` (uusi), `features/install/`, `index.html`, `.github/workflows/` |
| **Effort** | S + L |
| **Lähde** | Infinite 2026-12-26 (puhe): *"iPhoneillahan ei ole appia"* · *"miten me toteutetaan iPhoneille vastaava Android-appi"* |
| **Riippuvuudet** | BRDC-APK-002 |
| **Status** | `todo` |

## 🔴 RED

Android-sovellus laskee kävelyn taskussa näyttö kiinni. iPhonella on vain selain ja kotinäytön
verkkosovellus, joissa kävely laskee vain näyttö päällä.

Kotinäytön kuvake on lisäksi rikki: `apple-touch-icon` on SVG, ja [Safari lataa sen mutta ei käytä
sitä](https://firt.dev/notes/pwa-ios/).

## 🟢 GREEN

**Vaihe 1, nyt (S, ei maksa mitään)**

- [ ] 180 × 180 PNG kotinäytön kuvakkeeksi
- [ ] *How you play* kertoo iPhonella kolmella rivillä, miten peli lisätään kotinäytölle, eikä
      tarjoa Android-latausta
- [ ] Sama kohta sanoo suoraan, ettei kävely laske taskussa iPhonella

**Vaihe 2, oikea sovellus (L, vaatii päätöksen)**

- [ ] Capacitor-projekti `apps/game/ios/`: sama peli, sama paikannusliitännäinen kuin Androidissa.
      [Liitännäinen tukee iOS:ää](https://github.com/capacitor-community/background-geolocation);
      se vaatii `UIBackgroundModes: location` ja lupatekstit
- [ ] Käännös GitHub Actionsin macOS-koneella, jolloin omaa Macia ei tarvita
- [ ] Jakelu TestFlightilla: [yksi versio on testaajilla 90 päivää](https://developer.apple.com/help/app-store-connect/test-a-beta-version/testflight-overview)
- [ ] Kenttätesti: kilometri taskussa, näyttö lukossa

## Avoin päätös

Vaihe 2 vaatii Applen kehittäjäjäsenyyden, joka on maksullinen (noin 99 $ vuodessa, tarkistettava
Applelta ennen tilaamista). iPhonelle ei voi ladata sovellusta suoraan linkistä niin kuin APK:n.
