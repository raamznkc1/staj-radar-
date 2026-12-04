import type { Listing, Profile, Status } from "./types.ts";

/** Türkçe karakterleri sadeleştirip kebab-case anahtar üretir. */
export function slugify(s: string): string {
  return s
    .toLocaleLowerCase("tr")
    .replace(/ı/g, "i")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Şirket adındaki A.Ş., Ltd. gibi ekleri atar. */
const COMPANY_NOISE = new Set(["a", "ş", "aş", "ltd", "şti", "anonim", "şirketi", "limited", "inc", "holding", "san", "tic", "ve"]);
export function normalizeCompany(s: string): string {
  const words = s
    .toLocaleLowerCase("tr")
    .replace(/[.,()]/g, " ")
    .split(/\s+/)
    .filter((w) => w && !COMPANY_NOISE.has(w));
  return slugify(words.join(" "));
}

/** Başlıktaki yıl ve "programı/staj" gibi dolgu kelimeleri atar ki aynı ilan farklı yazılsa da eşleşsin. */
export function normalizeTitle(s: string): string {
  return slugify(s)
    .split("-")
    .filter((w) => w && !/^(20\d\d|programi|program|staj|staji|stajyer|stajyeri|intern|internship|donemi|donem|yaz)$/.test(w))
    .join("-");
}

export function dedupeKey(company: string, title: string): string {
  return `${normalizeCompany(company)}|${normalizeTitle(title)}`;
}

/** "YYYY-MM-DD" metnini yerel tarih olarak okur (UTC kaymasını önler). */
export function parseDay(s: string | null | undefined): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s ?? "");
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
}

export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function daysLeft(deadline: string | null, today: Date = new Date()): number | null {
  const d = parseDay(deadline);
  if (!d) return null;
  return Math.round((d.getTime() - startOfDay(today).getTime()) / 86_400_000);
}

export function toDay(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Son tarihi geçmiş açık ilanı kapandı sayar. */
export function effectiveStatus(l: Listing, today: Date = new Date()): Status {
  if (l.status === "acik" || l.status === "kontrol") {
    const n = daysLeft(l.deadline, today);
    if (n !== null && n < 0) return "kapandi";
  }
  return l.status;
}

const PAY_PATTERNS = [
  /dosya masraf/i,
  /eğitim (bedel|ücret)/i,
  /katılım (bedel|ücret)/i,
  /ödeme yap/i,
  /\b\d[\d.]*\s?(tl|₺)\b.*(öde|yatır)/i,
];

/** Stajyerden para isteyen ilan metinlerini yakalar. */
export function asksForMoney(text: string): boolean {
  return PAY_PATTERNS.some((r) => r.test(text));
}

export interface FitResult {
  score: number; // 0–100
  reasons: string[];
  blockers: string[];
}

/** İlanın profile uyumunu hesaplar. Saf fonksiyon; testleri scanner/test içinde. */
export function fitScore(l: Listing, p: Profile): FitResult {
  const reasons: string[] = [];
  const blockers: string[] = [];
  let score = 40;

  if (l.departments.length === 0) {
    score += 10;
  } else if (l.departments.includes(p.department)) {
    score += 25;
    reasons.push("Bölümüne uygun");
  } else {
    score -= 25;
    blockers.push("Bölüm şartı farklı");
  }

  if (l.classYears.length === 0) {
    score += 5;
  } else if (l.classYears.includes(p.classYear)) {
    score += 15;
    reasons.push(`${p.classYear}. sınıfı alıyor`);
  } else {
    score -= 30;
    blockers.push(`Sınıf şartı: ${l.classYears.map((c) => (c === 5 ? "yeni mezun/YL" : `${c}.`)).join(", ")}`);
  }

  const remote = l.cities.includes("Uzaktan");
  if (p.cities.length === 0 || l.cities.some((c) => p.cities.includes(c))) {
    score += 10;
    if (p.cities.length) reasons.push("Şehrine uygun");
  } else if (remote && p.remoteOk) {
    score += 10;
    reasons.push("Uzaktan yapılabilir");
  } else {
    score -= 5;
  }

  const hay = `${l.tags.join(" ")} ${l.title} ${l.note}`.toLocaleLowerCase("tr");
  const hits = p.skills.filter((s) => s && hay.includes(s.toLocaleLowerCase("tr")));
  if (hits.length) {
    score += Math.min(15, hits.length * 5);
    reasons.push(`Bildiklerin: ${hits.join(", ")}`);
  }

  return { score: Math.max(0, Math.min(100, score)), reasons, blockers };
}

/** Yeni taramadan gelen ilanı eskisiyle birleştirir: ilk görülme tarihi korunur, boş alanlar eskisinden doldurulur. */
export function mergeListing(old: Listing, incoming: Listing): Listing {
  const pick = <K extends keyof Listing>(k: K): Listing[K] => {
    const v = incoming[k];
    const empty = v === null || v === "" || (Array.isArray(v) && v.length === 0);
    return empty ? old[k] : v;
  };
  return {
    ...old,
    ...incoming,
    id: old.id,
    dedupeKey: old.dedupeKey,
    deadline: pick("deadline"),
    opens: pick("opens"),
    who: pick("who"),
    note: pick("note"),
    tags: Array.from(new Set([...old.tags, ...incoming.tags])),
    cities: pick("cities"),
    departments: pick("departments"),
    classYears: pick("classYears"),
    status: old.status === "dikkat" ? "dikkat" : incoming.status,
    firstSeenAt: old.firstSeenAt,
  };
}
