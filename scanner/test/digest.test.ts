import { describe, expect, it } from "vitest";
import { buildDigest } from "@staj/shared";
import { make } from "./helpers.ts";

describe("buildDigest", () => {
  const today = new Date(2026, 11, 4);
  const newSince = new Date(2026, 10, 27);
  const md = buildDigest(
    [
      make({ id: "a", company: "Acil", deadline: "2026-12-10", firstSeenAt: "2026-12-01T00:00:00Z" }),
      make({ id: "b", company: "Uzak", deadline: "2027-02-01", firstSeenAt: "2026-10-01T00:00:00Z", cities: ["Ankara"] }),
      make({ id: "c", company: "Sonra", status: "yakinda", deadline: null, opens: "Mart", basedOnLastYear: true, sector: "Savunma sanayii", firstSeenAt: "2026-10-01T00:00:00Z" }),
      make({ id: "d", company: "Bitti", deadline: "2026-12-01", lastSeenAt: "2026-12-02T00:00:00Z" }),
    ],
    { today, newSince },
  );

  it("özet satırını yazar", () => {
    expect(md.split("\n")[0]).toBe("3 açık/yakında ilan, 1 tanesi yeni, 1 tanesinin son başvurusu 14 gün içinde, 1 tanesi kapandı.");
  });
  it("şehir sayılarını yazar", () => {
    expect(md).toContain("Şehre göre: İzmir 2 · Ankara 1");
  });
  it("yakın son tarihi ve yeni etiketini gösterir", () => {
    expect(md).toMatch(/YENİ Acil – .*son: 10\.12\.2026 \(6 gün kaldı\)/);
  });
  it("geçen yılın takvimini belirtir", () => {
    expect(md).toMatch(/Sonra .*açılış: Mart \(geçen yılın takvimi\)/);
  });
  it("kapananları listeler", () => {
    expect(md).toMatch(/## 5\. Kapananlar[\s\S]*Bitti/);
  });
});
