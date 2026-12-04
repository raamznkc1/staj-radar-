import { describe, expect, it } from "vitest";
import { asksForMoney, daysLeft, dedupeKey, effectiveStatus, fitScore, slugify, type Profile } from "@staj/shared";
import { make } from "./helpers.ts";

const today = new Date(2026, 11, 4); // 4 Aralık 2026

describe("slugify ve dedupeKey", () => {
  it("Türkçe karakterleri sadeleştirir", () => {
    expect(slugify("İş Bankası Çağrı Ğüşö")).toBe("is-bankasi-cagri-guso");
  });
  it("aynı ilanın farklı yazımlarını eşleştirir", () => {
    expect(dedupeKey("Baykar A.Ş.", "2027 Yaz Dönemi Staj")).toBe(dedupeKey("baykar", "Yaz Dönemi Stajı 2027"));
  });
  it("farklı şirketleri ayırır", () => {
    expect(dedupeKey("ASELSAN", "Yaz Stajı")).not.toBe(dedupeKey("ROKETSAN", "Yaz Stajı"));
  });
});

describe("tarihler", () => {
  it("kalan günü yerel saate göre hesaplar", () => {
    expect(daysLeft("2026-12-14", today)).toBe(10);
    expect(daysLeft("2026-12-04", today)).toBe(0);
    expect(daysLeft(null, today)).toBeNull();
  });
  it("son tarihi geçen açık ilanı kapandı sayar", () => {
    expect(effectiveStatus(make({ deadline: "2026-12-01" }), today)).toBe("kapandi");
    expect(effectiveStatus(make({ deadline: "2026-12-30" }), today)).toBe("acik");
    expect(effectiveStatus(make({ status: "yakinda", deadline: "2026-01-01" }), today)).toBe("yakinda");
  });
});

describe("asksForMoney", () => {
  it("ücret isteyen ifadeleri yakalar", () => {
    expect(asksForMoney("Staj dosya masrafı: 3500₺")).toBe(true);
    expect(asksForMoney("Eğitim bedeli alınır")).toBe(true);
    expect(asksForMoney("Ücretli staj, yemek kartı verilir")).toBe(false);
  });
});

describe("fitScore", () => {
  const p: Profile = {
    department: "Bilgisayar Müh.",
    classYear: 3,
    cities: ["İzmir"],
    remoteOk: true,
    skills: ["react", "python"],
  };
  it("uygun ilana yüksek puan verir", () => {
    const r = fitScore(make(), p);
    expect(r.score).toBeGreaterThanOrEqual(80);
    expect(r.blockers).toHaveLength(0);
  });
  it("sınıf şartı tutmazsa engel yazar", () => {
    const r = fitScore(make({ classYears: [4] }), p);
    expect(r.blockers.join()).toMatch(/Sınıf/);
    expect(r.score).toBeLessThan(fitScore(make(), p).score);
  });
  it("uzaktan ilanı başka şehirde olsa da uygun sayar", () => {
    const r = fitScore(make({ cities: ["Uzaktan"] }), p);
    expect(r.reasons).toContain("Uzaktan yapılabilir");
  });
  it("puan 0–100 arasında kalır", () => {
    const r = fitScore(make({ departments: ["Makine Müh."], classYears: [1], cities: ["Konya"], tags: [] }), p);
    expect(r.score).toBeGreaterThanOrEqual(0);
  });
});
