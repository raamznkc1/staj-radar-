import { describe, expect, it } from "vitest";
import { citiesFrom, departmentsFrom, kindFrom, toListing, RawListing } from "../src/normalize.ts";
import { parseListings } from "../src/sources/claude.ts";
import { fetchLever } from "../src/sources/lever.ts";

describe("normalize", () => {
  it("konumdan şehirleri çıkarır", () => {
    expect(citiesFrom("İstanbul · hibrit / remote")).toEqual(["İstanbul", "Uzaktan"]);
    expect(citiesFrom("Urla, İzmir")).toEqual(["İzmir"]);
    expect(citiesFrom("Türkiye geneli")).toEqual(["Türkiye geneli"]);
  });
  it("sosyoloji bölümünü tanır", () => {
    expect(departmentsFrom([], "Sosyoloji ve psikoloji öğrencileri")).toEqual(["Sosyoloji"]);
    expect(departmentsFrom(["Sosyoloji"], "")).toEqual(["Sosyoloji"]);
  });
  it("staj türünü tahmin eder", () => {
    expect(kindFrom("", "Uzun Dönem Yazılım Stajyeri")).toBe("Uzun dönem");
    expect(kindFrom("", "Summer Internship 2027")).toBe("Yaz stajı");
    expect(kindFrom("Part-time", "x")).toBe("Part-time");
  });
  it("kara listedeki şirketi dikkat listesine alır", () => {
    const raw = RawListing.parse({ company: "TUNCA GROUP DANIŞMANLIK", title: "Yazılım Stajyeri", url: "https://x.com/a", status: "acik" });
    expect(toListing(raw, new Date()).status).toBe("dikkat");
  });
  it("ücret isteyen ilanı dikkat listesine alır", () => {
    const raw = RawListing.parse({ company: "X", title: "Staj", url: "https://x.com/a", status: "acik", note: "Staj dosya masrafı 2000 TL" });
    expect(toListing(raw, new Date()).status).toBe("dikkat");
  });
});

describe("parseListings", () => {
  it("son json bloğunu okur, geçersiz kayıtları atar", () => {
    const text = `Arama yaptım.\n\`\`\`json\n{"listings":[{"company":"A","title":"Staj","url":"https://a.com"},{"company":"B","title":"Staj","url":"http://b.com"},{"title":"eksik"}]}\n\`\`\``;
    const r = parseListings(text);
    expect(r.listings.map((l) => l.company)).toEqual(["A"]);
    expect(r.rejected).toBe(2);
  });
  it("bozuk JSON'da boş döner", () => {
    expect(parseListings("```json\n{bozuk\n```").listings).toEqual([]);
  });
});

describe("Lever", () => {
  it("sadece Türkiye'deki staj ilanlarını alır", async () => {
    const fake = (async () =>
      new Response(
        JSON.stringify([
          { id: "1", text: "Software Engineering Intern", hostedUrl: "https://jobs.lever.co/x/1", categories: { location: "Istanbul, Turkey", team: "Tech" } },
          { id: "2", text: "Senior Backend Engineer", hostedUrl: "https://jobs.lever.co/x/2", categories: { location: "Istanbul" } },
          { id: "3", text: "Data Intern", hostedUrl: "https://jobs.lever.co/x/3", categories: { location: "Berlin" } },
        ]),
      )) as unknown as typeof fetch;
    const r = await fetchLever("trendyol", fake);
    expect(r).toHaveLength(1);
    expect(r[0].title).toBe("Software Engineering Intern");
  });
});
