/**
 * Tarayıcı ayarları. Yeni kaynak eklemek için bu dosyayı düzenlemek yeterli.
 */

/** Staj ilanı yayınlayan siteler; aramalarda Claude'a ipucu olarak verilir. */
const SITES =
  "kariyer.net, linkedin.com/jobs, youthall.com, toptalent.co, anbeankampus.co, coderspace.io, techcareer.net, secretcv.com, yenibiris.com, eleman.net, tr.indeed.com, glassdoor.com.tr, kariyerkapisi.cbiko.gov.tr ve şirketlerin kendi kariyer sayfaları";

/**
 * Claude web aramasına verilecek konular. Her biri ayrı bir istek olur.
 * Maliyeti sabit tutmak için her taramada bunlardan TOPICS_PER_RUN tanesi sırayla seçilir
 * (bkz. pickTopics); günde iki taramayla bütün liste birkaç günde bir baştan taranır.
 */
export const SEARCH_TOPICS: { name: string; prompt: string }[] = [
  // Sitelere göre
  { name: "kariyer-net", prompt: "kariyer.net üzerindeki güncel stajyer ve stajyer öğrenci ilanları (tüm bölümler ve şehirler)." },
  { name: "linkedin", prompt: "LinkedIn'de Türkiye konumlu güncel internship / stajyer ilanları (tüm sektörler)." },
  { name: "youthall-toptalent", prompt: "youthall.com ve toptalent.co'daki güncel staj, yetenek ve genç yetenek programları; başvuru tarihleriyle." },
  { name: "anbean-coderspace", prompt: "anbeankampus.co, coderspace.io ve techcareer.net'teki güncel staj ilanları, kampüs ve bootcamp sonrası staj programları." },
  { name: "diger-siteler", prompt: "secretcv.com, yenibiris.com, eleman.net, tr.indeed.com ve glassdoor.com.tr'deki güncel stajyer ilanları." },
  { name: "kariyer-kapisi", prompt: "Cumhurbaşkanlığı Kariyer Kapısı (kariyerkapisi.cbiko.gov.tr) ve Ulusal Staj Programı'ndaki güncel staj ilanları; kamu kurumlarının staj programları ve başvuru tarihleri." },
  // Sektörlere göre
  { name: "yazilim-genel", prompt: `Türkiye'de şu an başvuruya açık ya da yakında açılacak yazılım, bilgisayar mühendisliği ve bilişim stajları (yaz stajı, uzun dönem, part-time). ${SITES} sitelerine bak.` },
  { name: "veri-ai", prompt: "Türkiye'de veri bilimi, veri analitiği, yapay zekâ ve makine öğrenmesi stajları ve genç yetenek programları; başvuru tarihleriyle." },
  { name: "savunma", prompt: "Türk savunma sanayii şirketlerinin (ASELSAN, ROKETSAN, HAVELSAN, TUSAŞ, TEI, STM, Baykar, MKE, FNSS, SDT, AYESAŞ, Vestel Savunma) güncel yıl yaz stajı ve staj programları: açık mı, başvuru tarihleri, şartlar." },
  { name: "finans-telekom", prompt: "Türkiye'de bankalar, fintech'ler ve telekom şirketlerinin (Garanti BBVA Teknoloji, Akbank, İş Bankası, Yapı Kredi Teknoloji, QNB, Intertech, Papara, Turkcell, Türk Telekom, Vodafone) staj programları ve başvuru tarihleri." },
  { name: "eticaret-oyun", prompt: "Türkiye'de e-ticaret ve oyun şirketlerinin (Trendyol, Hepsiburada, Getir, Dream Games, Peak, Good Job Games, Insider, Jotform, Codeway) staj ve yetenek programları ile başvuru tarihleri." },
  { name: "sanayi-holding", prompt: "Türkiye'de holding, otomotiv, enerji ve üretim şirketlerinin (Koç, Sabancı, Ford Otosan, Arçelik, Tofaş, Borusan, Şişecam, Siemens, Bosch, Shell, Tüpraş) staj programları ile başvuru tarihleri." },
  { name: "fmcg-perakende", prompt: "Türkiye'de FMCG ve perakende şirketlerinin (P&G, Unilever, Coca-Cola İçecek, Anadolu Efes, Ülker, LC Waikiki, Migros, BİM, Mavi) staj ve yetenek programları; başvuru tarihleri." },
  { name: "danismanlik", prompt: "Türkiye'de danışmanlık ve denetim firmalarının (Deloitte, PwC, EY, KPMG, Accenture, McKinsey, BCG) staj programları ve başvuru tarihleri." },
  { name: "havacilik-lojistik", prompt: "Türkiye'de havacılık, ulaşım ve lojistik şirketlerinin (THY, Pegasus, TAV, İGA, Arkas, Ekol, Aras Kargo, Yurtiçi Kargo) staj programları ve başvuru tarihleri." },
  { name: "saglik-ilac", prompt: "Türkiye'de sağlık, ilaç ve biyoteknoloji şirketlerinin (Abdi İbrahim, Pfizer, Roche, Novartis, Acıbadem, Memorial) staj programları ve başvuru tarihleri." },
  { name: "medya-reklam", prompt: "Türkiye'de medya, reklam, dijital pazarlama ve iletişim ajanslarının staj ilanları (sosyal medya, içerik, iletişim, pazar araştırması)." },
  { name: "sosyal-stk", prompt: "Türkiye'de sosyoloji, psikoloji ve sosyal bilimler öğrencilerine uygun stajlar: STK'lar, araştırma şirketleri (Ipsos, KONDA), BM kuruluşları (UNDP, UNICEF, UNHCR, IOM Türkiye), belediyelerin sosyal hizmet birimleri." },
  { name: "kamu-arastirma", prompt: "Türkiye'de kamu ve araştırma stajları: Ulusal Staj Programı, TÜBİTAK (BİLGEM, 2247-C STAR), TCMB staj programı, kamu şirketleri ve üniversite araştırma stajları; başvuru tarihleri." },
  // Şehirlere göre
  { name: "izmir", prompt: "İzmir'deki stajlar: Teknopark İzmir, İzmir Teknoloji Geliştirme Bölgesi, Ege Serbest Bölge, Logo Yazılım İzmir, BorgWarner, Norm Holding ve İzmir'deki şirketlerin güncel staj ilanları." },
  { name: "istanbul-teknokent", prompt: "İstanbul teknokentlerindeki (İTÜ ARI Teknokent, Yıldız Teknopark, Teknopark İstanbul, Boğaziçi Teknopark) güncel stajyer ilanları." },
  { name: "ankara", prompt: "Ankara'daki stajlar: ODTÜ Teknokent, Bilkent Cyberpark, Hacettepe Teknokent ve Ankara'daki şirketlerin güncel stajyer ilanları." },
  { name: "anadolu-sehirleri", prompt: "Bursa, Kocaeli (Gebze, GOSB, TÜBİTAK MAM), Eskişehir, Konya, Kayseri, Gaziantep, Antalya ve Trabzon'daki güncel staj ilanları ve teknopark stajları." },
  { name: "uzaktan", prompt: "Türkiye'deki üniversite öğrencilerinin başvurabileceği uzaktan (remote) stajlar; yazılım, tasarım, pazarlama ve içerik alanlarında." },
  { name: "global-sirketler", prompt: "Uluslararası şirketlerin Türkiye ofislerindeki stajlar ve yetenek programları (Microsoft, Google, Amazon, SAP, Oracle, IBM, Huawei Türkiye)." },
];

/** Bir taramada kaç Claude konusu taranır (env TOPICS_PER_RUN ile değiştirilebilir). */
export const TOPICS_PER_RUN = 10;

/** Lever kullanan şirketler: https://jobs.lever.co/{ad} → görünen ad */
export const LEVER_COMPANIES: Record<string, string> = {
  trendyol: "Trendyol",
  dreamgames: "Dream Games",
  iyzico: "iyzico",
  picus: "Picus Security",
};

/** Greenhouse kullanan şirketler: https://boards.greenhouse.io/{ad} → görünen ad */
export const GREENHOUSE_BOARDS: Record<string, string> = {
  dreamgames: "Dream Games",
};

/** Ashby kullanan şirketler: https://jobs.ashbyhq.com/{ad} → görünen ad */
export const ASHBY_BOARDS: Record<string, string> = {
  codeway: "Codeway",
};

/** Recruitee kullanan şirketler: https://{ad}.recruitee.com → görünen ad */
export const RECRUITEE_COMPANIES: Record<string, string> = {
  obilet: "obilet",
};

/** Bu kalıplara uyan şirketler her zaman "dikkat" listesine düşer. */
export const BLOCKLIST: { pattern: RegExp; reason: string }[] = [
  {
    pattern: /tunca group|tnc group|software persona/i,
    reason: "Stajyerden 3500 TL 'staj dosya masrafı' istemişti; program uygulamalı staj sayılmıyor.",
  },
];

/**
 * Başlığında bunlardan biri geçen ilanlar staj sayılır.
 * "intern" tam kelime aranır ki "International", "Internal" gibi başlıklar staj sanılmasın.
 */
export const INTERN_WORDS = /(\bintern(ship)?s?\b|stajyer|\bstaj|working student|trainee|genç yetenek|talent program|\bco-?op\b)/i;

/** Türkiye'deki konumları tanımak için. Küçük harfe (tr) çevrilmiş metinde aranır. */
export const TURKEY_WORDS = /(türkiye|turkey|türkei|istanbul|ankara|izmir|bursa|kocaeli|antalya|eskişehir|eskisehir|gaziantep|konya|kayseri|sakarya|trabzon)/;

export const MODEL = "claude-sonnet-5-5";
/** Bir aramanın fiyatı (USD). https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-search-tool */
export const SEARCH_PRICE_USD = 0.01;
/** Token fiyatı tahmini (USD, milyon token başına); maliyet tavanı için kaba hesap. Güncel fiyatı dokümandan kontrol et. */
export const INPUT_PRICE_PER_MTOK = 3;
export const OUTPUT_PRICE_PER_MTOK = 15;
