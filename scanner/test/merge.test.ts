import { describe, expect, it } from "vitest";
import { mergeAll } from "../src/merge.ts";
import { make } from "./helpers.ts";

const now = new Date(2026, 11, 4, 12);

describe("mergeAll", () => {
  it("yeni ilanı ekler", () => {
    const { listings, stats } = mergeAll([], [make()], now);
    expect(listings).toHaveLength(1);
    expect(stats.added).toBe(1);
  });

  it("var olan ilanı günceller ve ilk görülme tarihini korur", () => {
    const old = make({ firstSeenAt: "2026-11-01T00:00:00.000Z", note: "eski not" });
    const inc = make({ id: "baska", deadline: "2026-12-25", note: "" });
    const { listings, stats } = mergeAll([old], [inc], now);
    expect(stats.updated).toBe(1);
    expect(listings[0].id).toBe("ornek");
    expect(listings[0].firstSeenAt).toBe("2026-11-01T00:00:00.000Z");
    expect(listings[0].deadline).toBe("2026-12-25");
    expect(listings[0].note).toBe("eski not");
  });

  it("dikkat durumundaki ilanı açığa çevirmez", () => {
    const { listings } = mergeAll([make({ status: "dikkat" })], [make({ status: "acik" })], now);
    expect(listings[0].status).toBe("dikkat");
  });

  it("son tarihi geçeni kapatır", () => {
    const { listings, stats } = mergeAll([make({ deadline: "2026-12-01", lastSeenAt: now.toISOString() })], [], now);
    expect(listings[0].status).toBe("kapandi");
    expect(stats.closed).toBe(1);
  });

  it("45 gündür görülmeyeni arşivler", () => {
    const { listings, stats } = mergeAll(
      [make({ status: "kontrol", deadline: null, lastSeenAt: "2026-10-01T00:00:00.000Z" })],
      [],
      now,
    );
    expect(listings).toHaveLength(0);
    expect(stats.removed).toBe(1);
  });

  it("aynı id çakışırsa yeni bir id üretir", () => {
    const a = make();
    const b = make({ dedupeKey: "baska|ilan" });
    const { listings } = mergeAll([a], [b], now);
    expect(new Set(listings.map((l) => l.id)).size).toBe(2);
  });
});
