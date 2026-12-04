# Staj Radarı

Türkiye'deki staj ilanlarını tek yerde toplayan, profiline göre puanlayan ve başvurularını takip etmeni sağlayan web uygulaması.

LinkedIn, Kariyer.net, Youthall, Toptalent, anbean, Coderspace, Techcareer, Secretcv, Yenibiris, Eleman.net, Indeed, Kariyer Kapısı, teknoparklar ve şirket kariyer sayfalarındaki ilanları günde iki kez tarar; yazılımdan sağlığa, medyadan STK'lara kadar bütün sektörleri ve büyük şehirleri kapsar. Son tarihi yaklaşanları öne çıkarır, stajyerden para isteyen şüpheli ilanları ayrı bir "dikkat" listesine alır.

![Pano](docs/ekran-pano.png)

| Telefon | Takvim |
|---|---|
| ![Telefon](docs/ekran-telefon.png) | ![Takvim](docs/ekran-takvim.png) |

## Özellikler

- **Radar:** Her ilan dönen bir radar ekranında nokta; merkeze yakınlık kalan günü, renk sektörü gösterir. Noktaya tıklayınca ilan açılır.
- **Pano:** Sektör renginde ilan kartları; kalan gün sayısı büyük rakamla, 14 günden az kalanlar kırmızı. Şehir, sektör, tür ve durum filtreleri; arama; son tarihe, uyum puanına ya da yeniliğe göre sıralama.
- **Önümüzdeki 60 gün çizelgesi:** Bütün son tarihler tek bir zaman çizgisinde.
- **Uyum puanı:** Bölüm, sınıf, şehir ve bildiğin teknolojilere göre 0–100 puan; neden uyduğu ya da uymadığı ilanın detayında yazar.
- **Takvim:** Son başvuru tarihleri ve geçmiş yıllara göre açılması beklenen programlar, aylara göre.
- **Başvurularım:** Kaydedilenler → Başvurdum → Test → Mülakat → Teklif / Olumsuz. Sürükle bırak, her ilana not.
- **Haftalık özet:** Son 14 gün, yeni ilanlar, yakında açılacaklar ve kapananlar; sektöre göre gruplu, Markdown olarak kopyalanabilir.
- **Dikkat listesi:** Ücret isteyen ilanlar ve kara listedeki şirketler otomatik ayrılır.
- Açık ve koyu tema, telefonda tam uyumlu.

## Nasıl çalışıyor?

```mermaid
flowchart LR
  subgraph Kaynaklar
    A[Claude API<br/>web araması]
    B[Lever API]
    C[Greenhouse · Ashby<br/>Recruitee API]
  end
  A & B & C --> S[scanner<br/>normalize + birleştir]
  S --> D[(web/public/data<br/>listings.json)]
  G[GitHub Actions<br/>günde 2 kez] --> S
  D --> W[React arayüz<br/>GitHub Pages]
  W --> L[(Tarayıcı<br/>localStorage:<br/>profil, başvurular)]
```

- **Veritabanı yok.** İlanlar depodaki `web/public/data/listings.json` dosyasında durur. Tarayıcı her çalıştığında bu dosyayı günceller ve commit eder; site bu dosyayı okur. Böylece sunucu, veritabanı ya da ücretli barındırma gerekmez ve her değişikliğin geçmişi git'te görünür.
- **Neden doğrudan kazıma (scraping) değil?** LinkedIn ve Kariyer.net kullanım şartlarında otomatik kazımayı yasaklıyor; ayrıca bot korumaları yüzünden bu tür kod sürekli bozulur. Bunun yerine Claude API'nin web arama aracını ve şirketlerin herkese açık iş ilanı API'lerini (Lever, Greenhouse, Ashby, Recruitee) kullanıyorum.
- **Maliyet kontrolü:** Web araması 1.000 aramada 10 $ (artı token). 25 arama konusu (site, sektör, şehir) var; her taramada bunların 10'u sırayla taranır (`TOPICS_PER_RUN`), böylece tarama maliyeti sabit kalırken bütün konular birkaç günde bir dolaşılır. Tarama başına arama sayısı ve aylık harcama tavanı ayarlanabilir; tavan dolunca sadece ücretsiz kaynaklar taranır. Her taramanın maliyeti `runs.json`'a yazılır.
- **Kişisel veriler sunucuya gitmez:** Profil, kaydedilenler ve notlar sadece tarayıcıda (localStorage) tutulur.

## Proje yapısı

```
shared/    Ortak tipler ve saf fonksiyonlar: tarih, uyum puanı, tekrar önleme, haftalık özet
scanner/   İlan tarayıcı (Node + TypeScript) ve birim testleri
  src/sources/   claude.ts · lever.ts · greenhouse.ts · ashby.ts · recruitee.ts
  src/config.ts  arama konuları, şirket listeleri, kara liste
web/       React + Vite arayüz
  public/data/   listings.json · runs.json · digest.md
.github/workflows/  scan.yml (tarama) · deploy.yml (GitHub Pages) · ci.yml (test)
```

## Yerelde çalıştırma

Node.js 20 veya üstü gerekir.

```bash
npm install
npm run dev          # arayüz: http://localhost:5173
npm test             # birim testleri
npm run scan         # ilanları tara (ANTHROPIC_API_KEY yoksa sadece ücretsiz kaynaklar)
npm run digest       # haftalık özeti üret
```

Claude araması için `.env.example` dosyasını `.env` olarak kopyalayıp API anahtarını yaz, sonra:

```bash
export $(cat .env | xargs) && npm run scan
```

## GitHub'da yayına alma

1. Bu depoyu GitHub'a gönder.
2. **Settings → Pages → Build and deployment → Source:** "GitHub Actions" seç.
3. **Settings → Secrets and variables → Actions → New repository secret:** `ANTHROPIC_API_KEY` ekle (https://console.anthropic.com).
   İstersen **Variables** sekmesinde `MAX_SEARCHES_PER_RUN`, `TOPICS_PER_RUN` ve `MONTHLY_BUDGET_USD` değerlerini değiştir.
4. **Settings → Actions → General → Workflow permissions:** "Read and write permissions" seç (tarayıcı veriyi commit edebilsin).
5. **Actions → İlan taraması → Run workflow** ile ilk taramayı başlat. Site `https://<kullanıcı-adın>.github.io/staj-radari/` adresinde yayına girer.

Kendi alan adını kullanmak istersen: alan adını al, **Settings → Pages → Custom domain** kısmına yaz ve alan adı sağlayıcında GitHub'ın verdiği DNS kayıtlarını ekle.

## Yeni kaynak ekleme

- İş ilanı sistemi kullanan bir şirket: `scanner/src/config.ts` içinde ilgili listeye `kısa-ad: "Görünen Ad"` olarak ekle.
  - Lever (`jobs.lever.co/<ad>`) → `LEVER_COMPANIES`
  - Greenhouse (`boards.greenhouse.io/<ad>`) → `GREENHOUSE_BOARDS`
  - Ashby (`jobs.ashbyhq.com/<ad>`) → `ASHBY_BOARDS`
  - Recruitee (`<ad>.recruitee.com`) → `RECRUITEE_COMPANIES`
- Yeni bir arama konusu (ör. bir şehir ya da sektör): `SEARCH_TOPICS` listesine ekle.
- Şüpheli bir şirket: `BLOCKLIST` listesine ekle.

## Teknolojiler

React 18, TypeScript, Vite, Node.js, Zod, Vitest, Claude API (web araması), GitHub Actions, GitHub Pages.

---

Ramazan Koç · İzmir Ekonomi Üniversitesi, Bilgisayar Mühendisliği
