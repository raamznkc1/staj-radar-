import { daysLeft, effectiveStatus, parseDay } from "./logic.ts";
import type { Listing } from "./types.ts";

export interface DigestOptions {
  today?: Date;
  /** Bu tarihten sonra ilk kez görülenler "YENİ" sayılır. */
  newSince: Date;
  /** Bu taramada görülmeyip önceki taramalardan kalanların id'leri. */
  carriedOver?: Set<string>;
}

const fmt = (s: string) => {
  const d = parseDay(s);
  return d ? d.toLocaleDateString("tr-TR", { day: "2-digit", month: "2-digit", year: "numeric" }) : s;
};

function line(l: Listing, o: DigestOptions, today: Date): string {
  const isNew = new Date(l.firstSeenAt) >= o.newSince;
  const n = daysLeft(l.deadline, today);
  const when =
    l.status === "yakinda"
      ? `açılış: ${l.opens ?? "tarih belirtilmemiş"}`
      : l.deadline
        ? `son: ${fmt(l.deadline)}${n !== null && n >= 0 ? ` (${n} gün kaldı)` : ""}`
        : "son tarih belirtilmemiş";
  const extras = [
    l.basedOnLastYear ? "geçen yılın takvimi" : "",
    o.carriedOver?.has(l.id) ? "bu hafta taramada çıkmadı, önceki haftadan" : "",
  ].filter(Boolean);
  return `* ${isNew ? "YENİ " : ""}${l.company} – ${l.title} – \`${l.location}\` – ${when}${
    extras.length ? ` (${extras.join("; ")})` : ""
  } – ${l.who || l.note} – [başvuru linki](${l.url})`;
}

function bySector(items: Listing[], o: DigestOptions, today: Date): string {
  if (!items.length) return "Bu hafta bir şey yok.\n";
  const groups = new Map<string, Listing[]>();
  for (const l of items) groups.set(l.sector, [...(groups.get(l.sector) ?? []), l]);
  return [...groups.entries()]
    .sort((a, b) => b[1].length - a[1].length)
    .map(([s, ls]) => `${s} (${ls.length})\n\n${ls.map((l) => line(l, o, today)).join("\n")}\n`)
    .join("\n");
}

/** Arkadaşın aldığı rapor biçiminde haftalık özet üretir (Markdown). */
export function buildDigest(all: Listing[], o: DigestOptions): string {
  const today = o.today ?? new Date();
  const withStatus = all.map((l) => ({ ...l, status: effectiveStatus(l, today) }));
  const live = withStatus.filter((l) => l.status !== "kapandi" && l.status !== "dikkat");
  const isNew = (l: Listing) => new Date(l.firstSeenAt) >= o.newSince;
  const soon = live.filter((l) => {
    const n = daysLeft(l.deadline, today);
    return n !== null && n >= 0 && n <= 14;
  });
  const fresh = live.filter((l) => isNew(l) && l.status === "acik" && !soon.includes(l));
  const upcoming = live.filter((l) => l.status === "yakinda");
  const rest = live.filter((l) => !soon.includes(l) && !fresh.includes(l) && l.status !== "yakinda");
  const closed = withStatus.filter((l) => l.status === "kapandi" && new Date(l.lastSeenAt) >= o.newSince);

  const cityCount = new Map<string, number>();
  for (const l of live) for (const c of l.cities) cityCount.set(c, (cityCount.get(c) ?? 0) + 1);
  const cities = [...cityCount.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([c, n]) => `${c === "Uzaktan" ? "uzaktan" : c} ${n}`)
    .join(" · ");

  return [
    `${live.length} açık/yakında ilan, ${live.filter(isNew).length} tanesi yeni, ${soon.length} tanesinin son başvurusu 14 gün içinde, ${closed.length} tanesi kapandı.`,
    `Şehre göre: ${cities}`,
    "",
    "## 1. Son başvurusu 14 gün içinde",
    bySector(soon, o, today),
    "## 2. Yeni görülen açık ilanlar",
    bySector(fresh, o, today),
    "## 3. Yakında açılacaklar",
    bySector(upcoming, o, today),
    "## 4. Açık, son tarihi uzak ya da belirsiz",
    bySector(rest, o, today),
    "## 5. Kapananlar / bitenler",
    closed.length ? closed.map((l) => line(l, o, today)).join("\n") : "Bu hafta kapanan yok.",
    "",
  ].join("\n");
}
