import { effectiveStatus, mergeListing, type Listing } from "@staj/shared";

export interface MergeStats {
  added: number;
  updated: number;
  closed: number;
  removed: number;
}

const DAY = 86_400_000;

/** Aynı toplu sonuçta iki kez gelen ilanı teke indirir; son tarihi olan ve notu uzun olan kazanır. */
export function dedupeBatch(items: Listing[]): Listing[] {
  const map = new Map<string, Listing>();
  for (const l of items) {
    const prev = map.get(l.dedupeKey);
    if (!prev) map.set(l.dedupeKey, l);
    else map.set(l.dedupeKey, mergeListing(prev, l));
  }
  return [...map.values()];
}

/**
 * Mevcut liste ile yeni taramayı birleştirir.
 * - Yeni ilan eklenir, var olan güncellenir (ilk görülme tarihi korunur).
 * - Son tarihi geçen ilan "kapandi" olur; 30 günden eski kapananlar silinir.
 * - 45 gündür hiçbir taramada görülmeyen ilan arşivlenir (silinir); "dikkat" kayıtları kalır.
 */
export function mergeAll(existing: Listing[], incoming: Listing[], now: Date): { listings: Listing[]; stats: MergeStats } {
  const stats: MergeStats = { added: 0, updated: 0, closed: 0, removed: 0 };
  const byKey = new Map(existing.map((l) => [l.dedupeKey, l]));
  const usedIds = new Set(existing.map((l) => l.id));

  for (const inc of dedupeBatch(incoming)) {
    const old = byKey.get(inc.dedupeKey);
    if (old) {
      byKey.set(inc.dedupeKey, { ...mergeListing(old, inc), lastSeenAt: now.toISOString() });
      stats.updated++;
    } else {
      let id = inc.id || "ilan";
      for (let i = 2; usedIds.has(id); i++) id = `${inc.id}-${i}`;
      usedIds.add(id);
      byKey.set(inc.dedupeKey, { ...inc, id, firstSeenAt: now.toISOString(), lastSeenAt: now.toISOString() });
      stats.added++;
    }
  }

  const out: Listing[] = [];
  for (const l of byKey.values()) {
    const eff = effectiveStatus(l, now);
    let item = l;
    if (eff === "kapandi" && l.status !== "kapandi") {
      item = { ...l, status: "kapandi", lastSeenAt: now.toISOString() };
      stats.closed++;
    }
    const age = now.getTime() - new Date(item.lastSeenAt).getTime();
    const stale = item.status !== "dikkat" && age > 45 * DAY;
    const oldClosed = item.status === "kapandi" && age > 30 * DAY;
    if (stale || oldClosed) {
      stats.removed++;
      continue;
    }
    out.push(item);
  }
  out.sort((a, b) => a.company.localeCompare(b.company, "tr"));
  return { listings: out, stats };
}
