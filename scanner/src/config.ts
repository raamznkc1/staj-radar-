/**
 * Tarayıcı ayarları. Yeni kaynak eklemek için bu dosyayı düzenlemek yeterli.
 */

/** Claude web aramasına verilecek konular. Her biri ayrı bir istek olur. */
export const SEARCH_TOPICS: { name: string; prompt: string }[] = [
  {
    name: "yazilim-genel",
    prompt:
      "Türkiye'de şu an başvuruya açık ya da yakında açılacak yazılım, bilgisayar mühendisliği ve bilişim stajları (yaz stajı, uzun dönem, part-time). kariyer.net, youthall.com, toptalent.co, anbeankampus.co, coderspace.io, linkedin.com ve şirket kariyer sayfalarına bak.",
  },
  {
    name: "veri-ai",
    prompt:
      "Türkiye'de veri bilimi, veri analitiği, yapay zekâ ve makine öğrenmesi stajları ve genç yetenek programları; başvuru tarihleriyle.",
  },
  {
    name: "savunma",
    prompt:
      "Türk savunma sanayii şirketlerinin (ASELSAN, ROKETSAN, HAVELSAN, TUSAŞ, TEI, STM, Baykar, MKE, FNSS, SDT, AYESAŞ, Vestel Savunma) güncel yıl yaz stajı ve staj programları: açık mı, başvuru tarihleri, şartlar.",
  },
  {
    name: "finans-telekom",
    prompt:
      "Türkiye'de bankalar, fintech'ler ve telekom şirketlerinin (Garanti BBVA Teknoloji, Akbank, İş Bankası, Yapı Kredi Teknoloji, QNB, Intertech, Papara, Turkcell, Türk Telekom, Vodafone) teknoloji staj programları ve başvuru tarihleri.",
  },
  {
    name: "eticaret-oyun",
    prompt:
      "Türkiye'de e-ticaret ve oyun şirketlerinin (Trendyol, Hepsiburada, Getir, Dream Games, Peak, Good Job Games, Insider, Jotform) staj ve yetenek programları ile başvuru tarihleri.",
  },
  {
    name: "sanayi-holding",
    prompt:
      "Türkiye'de holding, otomotiv, enerji ve üretim şirketlerinin (Koç, Sabancı, Ford Otosan, Arçelik, Tofaş, Borusan, Siemens, Bosch, Shell, P&G, Unilever) mühendislik ve IT staj programları ile başvuru tarihleri.",
  },
  {
    name: "izmir",
    prompt:
      "İzmir'deki yazılım ve mühendislik stajları: Teknopark İzmir, İzmir Teknoloji Geliştirme Bölgesi, Ege Serbest Bölge, Logo Yazılım İzmir, BorgWarner, Norm Holding ve İzmir'deki yazılım şirketlerinin güncel staj ilanları.",
  },
  {
    name: "ankara-teknokent",
    prompt:
      "Ankara ve İstanbul teknokentlerindeki (ODTÜ Teknokent, Bilkent Cyberpark, İTÜ ARI Teknokent, Yıldız Teknopark, Teknopark İstanbul) güncel yazılım stajyeri ilanları.",
  },
  {
    name: "kamu-arastirma",
    prompt:
      "Türkiye'de kamu ve araştırma stajları: Ulusal Staj Programı, TÜBİTAK (BİLGEM, 2247-C STAR), TCMB staj programı ve üniversite araştırma stajları; başvuru tarihleri.",
  },
  {
    name: "uzaktan",
    prompt:
      "Türkiye'deki üniversite öğrencilerinin başvurabileceği uzaktan (remote) yazılım ve teknoloji stajları.",
  },
];

/** Lever kullanan şirketlerin site kısa adları: https://jobs.lever.co/{ad} */
export const LEVER_COMPANIES = ["trendyol"];

/** Greenhouse kullanan şirketlerin board adları: https://boards.greenhouse.io/{ad} */
export const GREENHOUSE_BOARDS: string[] = [];

/** Bu kalıplara uyan şirketler her zaman "dikkat" listesine düşer. */
export const BLOCKLIST: { pattern: RegExp; reason: string }[] = [
  {
    pattern: /tunca group|tnc group|software persona/i,
    reason: "Stajyerden 3500 TL 'staj dosya masrafı' istemişti; program uygulamalı staj sayılmıyor.",
  },
];

/** Başlığında bunlardan biri geçen ilanlar staj sayılır. */
export const INTERN_WORDS = /(intern|stajyer|staj|working student|trainee|genç yetenek|talent program|co-?op)/i;

/** Türkiye'deki konumları tanımak için. */
/** Küçük harfe (tr) çevrilmiş metinde aranır. */
export const TURKEY_WORDS = /(türkiye|turkey|türkei|istanbul|ankara|izmir|bursa|kocaeli|antalya|eskişehir|eskisehir|gaziantep|konya|kayseri|sakarya)/;

export const MODEL = "claude-sonnet-5-5";
/** Bir aramanın fiyatı (USD). https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-search-tool */
export const SEARCH_PRICE_USD = 0.01;
/** Token fiyatı tahmini (USD, milyon token başına); maliyet tavanı için kaba hesap. Güncel fiyatı dokümandan kontrol et. */
export const INPUT_PRICE_PER_MTOK = 3;
export const OUTPUT_PRICE_PER_MTOK = 15;
