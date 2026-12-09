# Yazı tipi

Sitede tek yazı ailesi kullanılıyor: **Archivo** (Omnibus-Type). Dosyalar bu klasörden sunulur; dışarıdan yazı tipi yüklenmez.

| Dosya | İçerik |
|---|---|
| `archivo-metin-latin.woff2`, `archivo-metin-latin-ext.woff2` | Metin kesimi: normal genişlik (wdth 100), kalınlık 400–700 arası değişken |
| `archivo-baslik-latin.woff2`, `archivo-baslik-latin-ext.woff2` | Başlık kesimi: dar (wdth 62), kalınlık 800 |
| `OFL.txt` | Lisans metni |

`latin` dosyaları temel Latin harflerini, `latin-ext` dosyaları ğ, ı, İ, ş gibi genişletilmiş Latin harflerini taşır.

- Lisans: SIL Open Font License 1.1. Telif: 2020 The Archivo Project Authors (https://github.com/Omnibus-Type/Archivo). Lisans değiştirilmiş sürümlerin aynı lisansla dağıtılmasına izin verir.
- Kaynak: Google Fonts, Archivo v25 (değişken: wdth 62–125, wght 100–900).
  - https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900
  - https://fonts.gstatic.com/s/archivo/v25/k3kQo8UDI-1M0wlSfdnoLg.woff2 (latin)
  - https://fonts.gstatic.com/s/archivo/v25/k3kQo8UDI-1M0wlSfdfoLnnA.woff2 (latin-ext)
- Yapılan değişiklik: dosya boyutunu küçültmek için kaynak dosyalar fontTools (`varLib.instancer`) ile yalnız sitede kullanılan genişlik ve kalınlıklara indirildi. Harf biçimleri değiştirilmedi.
- Lisans metni: https://raw.githubusercontent.com/google/fonts/main/ofl/archivo/OFL.txt
