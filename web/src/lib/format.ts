import { daysLeft, parseDay, type Listing, type Status } from "@staj/shared";

export const STATUS_LABEL: Record<Status, string> = {
  acik: "Başvuruya açık",
  yakinda: "Yakında açılır",
  kontrol: "Durumu kontrol et",
  dikkat: "Dikkat",
  kapandi: "Kapandı",
};

export function fmtDay(s: string | null, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "long" }): string {
  const d = parseDay(s);
  return d ? d.toLocaleDateString("tr-TR", opts) : "";
}

export function fmtDateTime(iso: string | undefined | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime()) || d.getFullYear() < 2000) return "";
  return d.toLocaleString("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
}

/** Güvenli dış bağlantı: sadece https. */
export function safeUrl(u: string): string | undefined {
  return /^https:\/\//.test(u) ? u : undefined;
}

export function sortKey(l: Listing & { eff: Status }, today: Date): number {
  const order: Record<Status, number> = { acik: 0, kontrol: 1, yakinda: 2, dikkat: 3, kapandi: 4 };
  const n = daysLeft(l.deadline, today);
  return order[l.eff] * 10000 + (n === null ? 5000 : Math.max(0, n));
}

export const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
