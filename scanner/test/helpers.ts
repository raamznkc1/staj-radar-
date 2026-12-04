import type { Listing } from "@staj/shared";

export function make(over: Partial<Listing> = {}): Listing {
  return {
    id: "ornek",
    dedupeKey: "ornek|yazilim",
    company: "Örnek",
    title: "Yazılım Stajı",
    location: "İzmir",
    cities: ["İzmir"],
    kind: "Yaz stajı",
    status: "acik",
    sector: "Yazılım / teknoloji",
    departments: ["Bilgisayar Müh."],
    classYears: [3, 4],
    deadline: "2026-12-20",
    opens: null,
    basedOnLastYear: false,
    who: "",
    tags: ["react", "java"],
    note: "",
    source: "Test",
    url: "https://example.com/ilan",
    firstSeenAt: "2026-12-01T00:00:00.000Z",
    lastSeenAt: "2026-12-01T00:00:00.000Z",
    ...over,
  };
}
