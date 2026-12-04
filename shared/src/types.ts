/** Bir ilanın durumu. */
export type Status =
  | "acik" // başvuruya açık
  | "yakinda" // geçmiş yıllara göre yakında açılması beklenen
  | "kontrol" // durumu belirsiz, ilan sayfasından teyit edilmeli
  | "dikkat" // şüpheli: ücret isteyen ya da kara listedeki şirket
  | "kapandi"; // son tarihi geçti ya da kapandığı görüldü

export type Kind = "Yaz stajı" | "Uzun dönem" | "Part-time" | "Program" | "Gönüllü";

export const SECTORS = [
  "Yazılım / teknoloji",
  "Veri / yapay zekâ",
  "Savunma sanayii",
  "Oyun",
  "Finans teknolojisi",
  "Telekom",
  "E-ticaret",
  "Otomotiv / üretim",
  "Enerji",
  "Danışmanlık",
  "FMCG / perakende",
  "Havacılık / lojistik",
  "Sağlık / ilaç",
  "Medya / iletişim",
  "STK / sosyal",
  "Araştırma / kamu",
  "Diğer",
] as const;
export type Sector = (typeof SECTORS)[number];

export const DEPARTMENTS = [
  "Bilgisayar Müh.",
  "Yazılım Müh.",
  "Elektrik-Elektronik Müh.",
  "Endüstri Müh.",
  "Makine Müh.",
  "Yönetim Bilişim Sistemleri",
  "Matematik / İstatistik",
  "İşletme / İktisat",
  "Tasarım",
  "Sosyoloji",
  "Diğer",
] as const;
export type Department = (typeof DEPARTMENTS)[number];

export interface Listing {
  /** Kısa, kalıcı kimlik (ör. "baykar-yaz-2027"). */
  id: string;
  /** Aynı ilanı iki kez eklememek için anahtar. */
  dedupeKey: string;
  company: string;
  title: string;
  /** Serbest metin konum, ör. "İstanbul · hibrit". */
  location: string;
  /** Filtre için şehirler. Uzaktan çalışma için "Uzaktan". */
  cities: string[];
  kind: Kind;
  status: Status;
  sector: Sector;
  /** Hangi bölümlere uygun. Boşsa "tüm bölümler". */
  departments: Department[];
  /** Hangi sınıflar başvurabilir. Boşsa belirtilmemiş. 5 = yüksek lisans/yeni mezun. */
  classYears: number[];
  /** Son başvuru tarihi, "YYYY-MM-DD". */
  deadline: string | null;
  /** Yakında açılacaklar için tahmini açılış ("Mart" gibi). */
  opens: string | null;
  /** Tarih geçen yılın takvimine dayanıyorsa true. */
  basedOnLastYear: boolean;
  /** Kimler başvurabilir, kısa açıklama. */
  who: string;
  /** Teknolojiler ve konular, uyum puanında kullanılır. */
  tags: string[];
  /** Kısa not, kendi cümlelerimizle. */
  note: string;
  source: string;
  url: string;
  firstSeenAt: string;
  lastSeenAt: string;
}

export interface Profile {
  department: Department;
  classYear: number;
  /** Tercih edilen şehirler; boşsa her yer. */
  cities: string[];
  remoteOk: boolean;
  skills: string[];
}

export interface ScanRun {
  startedAt: string;
  finishedAt: string;
  sources: Record<string, { found: number; error?: string }>;
  added: number;
  updated: number;
  closed: number;
  searches: number;
  costUsd: number;
}

export interface DataFile {
  generatedAt: string;
  listings: Listing[];
  lastRun: ScanRun | null;
}
