import { describe, expect, it } from "vitest";
import { HORIZON, R_MAX, R_MIN, R_OUTER, placeBlips, radiusFor } from "./radar.ts";

describe("radar", () => {
  it("yakın son tarih merkeze daha yakın", () => {
    expect(radiusFor(0)).toBe(R_MIN);
    expect(radiusFor(HORIZON)).toBe(R_MAX);
    expect(radiusFor(3)).toBeLessThan(radiusFor(20));
    expect(radiusFor(500)).toBe(R_MAX);
  });
  it("60 günden uzak ve geçmiş ilanları göstermez, tarihsizleri dış halkaya koyar", () => {
    const b = placeBlips([
      { id: "a", sector: "Oyun", days: 5 },
      { id: "b", sector: "Oyun", days: 90 },
      { id: "c", sector: "Oyun", days: -1 },
      { id: "d", sector: "Telekom", days: null },
    ]);
    expect(b.map((x) => x.id)).toEqual(["a", "d"]);
    expect(b[1].undated).toBe(true);
    expect(Math.abs(b[1].r - R_OUTER)).toBeLessThanOrEqual(6);
  });
  it("aynı ilan her seferinde aynı yerde; noktalar merkezden r kadar uzakta", () => {
    const [p] = placeBlips([{ id: "x", sector: "Enerji", days: 10 }]);
    const [q] = placeBlips([{ id: "x", sector: "Enerji", days: 10 }]);
    expect(p).toEqual(q);
    expect(Math.hypot(p.x - 200, p.y - 200)).toBeCloseTo(p.r, 6);
    expect(p.angle).toBeGreaterThanOrEqual(0);
    expect(p.angle).toBeLessThan(360);
  });
  it("aynı sektördeki ilanlar aynı dilimde kalır", () => {
    const b = placeBlips(["1", "2", "3", "4"].map((id) => ({ id, sector: "Oyun", days: 10 })));
    const slice = 360 / 17;
    const sliceIdx = b.map((x) => Math.floor(x.angle / slice));
    expect(new Set(sliceIdx).size).toBe(1);
  });
});
