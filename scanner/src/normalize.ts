import {
  DEPARTMENTS,
  SECTORS,
  asksForMoney,
  dedupeKey,
  slugify,
  type Department,
  type Kind,
  type Listing,
  type Sector,
  type Status,
} from "@staj/shared";
import { z } from "zod";
import { BLOCKLIST } from "./config.ts";

/** Kaynakların döndürdüğü ham ilan. Claude'dan gelen JSON bu şemayla doğrulanır. */
export const RawListing = z.object({
  company: z.string().min(1),
  title: z.string().min(1),
  location: z.string().default(""),
  kind: z.string().default(""),
  status: z.string().default("kontrol"),
  sector: z.string().default(""),
  departments: z.array(z.string()).default([]),
  classYears: z.array(z.number().int().min(1).max(5)).default([]),
  deadline: z.string().nullable().default(null),
  opens: z.string().nullable().default(null),
  basedOnLastYear: z.boolean().default(false),
  who: z.string().default(""),
  tags: z.array(z.string()).default([]),
  note: z.string().default(""),
  url: z.string().url(),
  source: z.string().default(""),
});
export type RawListing = z.infer<typeof RawListing>;

/**
 * Metni aramaya hazırlar: hem Türkçe hem İngilizce kurala göre küçük harfe çevirip yan yana koyar.
 * Böylece "Istanbul" (→ ıstanbul / istanbul), "UNICEF" ve "HAVACILIK" aynı kalıplarla bulunur.
 */
export function fold(s: string): string {
  return `${s.toLocaleLowerCase("tr")}
${s.toLowerCase()}`;
}

const CITY_RULES: [RegExp, string][] = [
  [/istanbul/, "İstanbul"],
  [/ankara/i, "Ankara"],
  [/izmir|urla|manisa/, "İzmir"],
  [/kocaeli|gebze|izmit/i, "Kocaeli"],
  [/bursa/i, "Bursa"],
  [/eskişehir|eskisehir/i, "Eskişehir"],
  [/gaziantep/i, "Gaziantep"],
  [/antalya/i, "Antalya"],
  [/konya/i, "Konya"],
  [/kayseri/i, "Kayseri"],
  [/sakarya/i, "Sakarya"],
  [/uzaktan|remote|online/i, "Uzaktan"],
];

export function citiesFrom(location: string): string[] {
  const loc = fold(location);
  const out = CITY_RULES.filter(([r]) => r.test(loc)).map(([, c]) => c);
  if (!out.length && /türkiye|turkey/.test(loc)) return ["Türkiye geneli"];
  return [...new Set(out)];
}

const KINDS: Kind[] = ["Yaz stajı", "Uzun dönem", "Part-time", "Program", "Gönüllü"];
export function kindFrom(kind: string, title: string): Kind {
  const exact = KINDS.find((k) => k.toLocaleLowerCase("tr") === kind.toLocaleLowerCase("tr"));
  if (exact) return exact;
  const t = fold(`${kind} ${title}`);
  if (/uzun dönem|long.?term|wintern/i.test(t)) return "Uzun dönem";
  if (/part.?time|yarı zamanlı|working student/i.test(t)) return "Part-time";
  if (/gönüllü/i.test(t)) return "Gönüllü";
  if (/yaz|summer/i.test(t)) return "Yaz stajı";
  return "Program";
}

const SECTOR_RULES: [RegExp, Sector][] = [
  [/aselsan|roketsan|havelsan|tusaş|tusas|\btei\b|\bstm\b|baykar|mke|fnss|savunma|aselsan|\bsdt\b|ayesaş|fergani|uzay/i, "Savunma sanayii"],
  [/oyun|game|peak|dream games|good job|vertigo|unity/i, "Oyun"],
  [/yapay zek|\bai\b|machine learning|makine öğren|\bveri\b|veri bilim|veri anal|\bdata\b/i, "Veri / yapay zekâ"],
  [/bank|fintech|finans|papara|intertech|sigorta|kredi|qnb|garanti|akbank/i, "Finans teknolojisi"],
  [/turkcell|telekom|vodafone/i, "Telekom"],
  [/trendyol|hepsiburada|getir|e-ticaret|amazon/i, "E-ticaret"],
  [/otomotiv|ford|tofaş|toyota|borgwarner|üretim|fabrika|arçelik|bosch|siemens/i, "Otomotiv / üretim"],
  [/enerji|shell|tüpraş|elektrik dağıtım/i, "Enerji"],
  [/havacılık|havayolu|airline|\bthy\b|pegasus|\btav\b|lojistik|kargo|\bekol\b|arkas/i, "Havacılık / lojistik"],
  [/ilaç|pharma|sağlık|hastane|biyotek|abdi ibrahim|pfizer|roche|novartis|acıbadem|memorial/i, "Sağlık / ilaç"],
  [/medya|reklam|ajans|iletişim|pazarlama|marketing|marcom|sosyal medya|içerik/i, "Medya / iletişim"],
  [/\bstk\b|dernek|vakıf|undp|unicef|unhcr|\biom\b|sosyal hizmet|ipsos|konda/i, "STK / sosyal"],
  [/tübitak|ulusal staj|tcmb|belediye|kamu|bilgem/i, "Araştırma / kamu"],
  [/danışman|consult|deloitte|pwc|kpmg|\bey\b/i, "Danışmanlık"],
  [/p&g|unilever|perakende|fmcg/i, "FMCG / perakende"],
  [/yazılım|software|developer|teknopark|teknokent|bilişim|\bit\b/i, "Yazılım / teknoloji"],
];

export function sectorFrom(given: string, text: string): Sector {
  const exact = SECTORS.find((s) => s === given);
  if (exact) return exact;
  const t = fold(text);
  return SECTOR_RULES.find(([r]) => r.test(t))?.[1] ?? "Diğer";
}

export function departmentsFrom(given: string[], text: string): Department[] {
  const exact = given.filter((g): g is Department => (DEPARTMENTS as readonly string[]).includes(g));
  if (exact.length) return exact;
  text = fold(text);
  const out = new Set<Department>();
  if (/bilgisayar|computer|yazılım|software|bilişim/i.test(text)) out.add("Bilgisayar Müh.").add("Yazılım Müh.");
  if (/elektrik|elektronik|eem/i.test(text)) out.add("Elektrik-Elektronik Müh.");
  if (/endüstri|industrial/i.test(text)) out.add("Endüstri Müh.");
  if (/makine|mechanical/i.test(text)) out.add("Makine Müh.");
  if (/ybs|yönetim bilişim/i.test(text)) out.add("Yönetim Bilişim Sistemleri");
  if (/matematik|istatistik/i.test(text)) out.add("Matematik / İstatistik");
  if (/işletme|iktisat|iibf/i.test(text)) out.add("İşletme / İktisat");
  if (/sosyoloji|sociology|sosyal bilim|psikoloji/i.test(text)) out.add("Sosyoloji");
  if (/tasarım|design|ui\/ux|grafik/i.test(text)) out.add("Tasarım");
  return [...out];
}

const STATUSES: Status[] = ["acik", "yakinda", "kontrol", "dikkat", "kapandi"];

/** Ham ilanı uygulamanın Listing biçimine çevirir. */
export function toListing(raw: RawListing, now: Date): Listing {
  const text = `${raw.company} ${raw.title} ${raw.note} ${raw.who} ${raw.tags.join(" ")}`;
  let status: Status = STATUSES.includes(raw.status as Status) ? (raw.status as Status) : "kontrol";
  let note = raw.note;
  const blocked = BLOCKLIST.find((b) => b.pattern.test(raw.company));
  if (blocked) {
    status = "dikkat";
    note = blocked.reason;
  } else if (asksForMoney(`${raw.note} ${raw.who}`)) {
    status = "dikkat";
  }
  const deadline = raw.deadline && /^\d{4}-\d{2}-\d{2}$/.test(raw.deadline) ? raw.deadline : null;
  const key = dedupeKey(raw.company, raw.title);
  return {
    id: slugify(`${raw.company} ${raw.title}`).slice(0, 60),
    dedupeKey: key,
    company: raw.company.trim(),
    title: raw.title.trim(),
    location: raw.location || "Belirtilmemiş",
    cities: citiesFrom(raw.location),
    kind: kindFrom(raw.kind, raw.title),
    status,
    sector: sectorFrom(raw.sector, text),
    departments: departmentsFrom(raw.departments, text),
    classYears: raw.classYears,
    deadline,
    opens: raw.opens,
    basedOnLastYear: raw.basedOnLastYear,
    who: raw.who,
    tags: raw.tags.map((t) => t.toLocaleLowerCase("tr")),
    note,
    source: raw.source,
    url: raw.url,
    firstSeenAt: now.toISOString(),
    lastSeenAt: now.toISOString(),
  };
}
