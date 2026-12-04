import { describe, expect, it } from "vitest";
import { citiesFrom, departmentsFrom, kindFrom, sectorFrom, toListing, RawListing } from "../src/normalize.ts";
import { fetchAshby } from "../src/sources/ashby.ts";
import { parseListings } from "../src/sources/claude.ts";
import { fetchLever } from "../src/sources/lever.ts";
import { fetchRecruitee } from "../src/sources/recruitee.ts";
import { pickTopics } from "../src/topics.ts";

describe("normalize", () => {
  it("konumdan şehirleri çıkarır", () => {
    expect(citiesFrom("İstanbul · hibrit / remote")).toEqual(["İstanbul", "Uzaktan"]);
    expect(citiesFrom("Urla, İzmir")).toEqual(["İzmir"]);
    expect(citiesFrom("Türkiye geneli")).toEqual(["Türkiye geneli"]);
    // İngilizce yazılmış "Istanbul" Türkçe küçültmede "ıstanbul" olur; yine de tanınmalı
    expect(citiesFrom("Istanbul, Turkey")).toEqual(["İstanbul"]);
    expect(citiesFrom("IZMIR")).toEqual(["İzmir"]);
  });
  it("sosyoloji bölümünü tanır", () => {
    expect(departmentsFrom([], "Sosyoloji ve psikoloji öğrencileri")).toEqual(["Sosyoloji"]);
    expect(departmentsFrom(["Sosyoloji"], "")).toEqual(["Sosyoloji"]);
  });
  it("yeni sektörleri tanır", () => {
    expect(sectorFrom("", "Pegasus Hava Yolları kabin stajı")).toBe("Havacılık / lojistik");
    expect(sectorFrom("", "UNICEF Türkiye sosyal politika stajı")).toBe("STK / sosyal");
    expect(sectorFrom("", "Abdi İbrahim ilaç ar-ge stajyeri")).toBe("Sağlık / ilaç");
    expect(sectorFrom("", "Healthy Food Co. staj")).not.toBe("Havacılık / lojistik");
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
    const r = await fetchLever("trendyol", "Trendyol", fake);
    expect(r).toHaveLength(1);
    expect(r[0].title).toBe("Software Engineering Intern");
    expect(r[0].company).toBe("Trendyol");
  });
});

describe("staj kelimesi", () => {
  it("International ve Internal başlıklarını staj saymaz", async () => {
    const fake = (async () => new Response(JSON.stringify([
      { id: "1", text: "International Accounting Professionals", hostedUrl: "https://jobs.lever.co/x/1", categories: { location: "Istanbul" } },
      { id: "2", text: "Internal Audit Specialist", hostedUrl: "https://jobs.lever.co/x/2", categories: { location: "Istanbul" } },
      { id: "3", text: "Finance Internship", hostedUrl: "https://jobs.lever.co/x/3", categories: { location: "Istanbul" } },
      { id: "4", text: "Uzun Dönem Stajyer", hostedUrl: "https://jobs.lever.co/x/4", categories: { location: "İzmir" } },
    ]))) as unknown as typeof fetch;
    const r = await fetchLever("x", "X", fake);
    expect(r.map((l) => l.title)).toEqual(["Finance Internship", "Uzun Dönem Stajyer"]);
  });
});

describe("Ashby ve Recruitee", () => {
  it("Ashby'de çalışma türü Intern olan Türkiye ilanını alır", async () => {
    const fake = (async () => new Response(JSON.stringify({ jobs: [
      { title: "Data Engineer", location: "Istanbul", employmentType: "FullTime", jobUrl: "https://jobs.ashbyhq.com/c/1" },
      { title: "Growth Analyst", location: "Istanbul", employmentType: "Intern", jobUrl: "https://jobs.ashbyhq.com/c/2" },
      { title: "Growth Intern", location: "Barcelona", employmentType: "Intern", jobUrl: "https://jobs.ashbyhq.com/c/3" },
    ] }))) as unknown as typeof fetch;
    const r = await fetchAshby("codeway", "Codeway", fake);
    expect(r.map((l) => l.url)).toEqual(["https://jobs.ashbyhq.com/c/2"]);
    expect(r[0].source).toBe("Ashby");
  });
  it("Recruitee'den Türkiye'deki stajı alır", async () => {
    const fake = (async () => new Response(JSON.stringify({ offers: [
      { title: "Marcom Intern", location: "Istanbul, İstanbul, Türkiye", careers_url: "https://careers.obilet.com/o/marcom-intern-2", department: "Marketing" },
      { title: "İdari İşler Müdürü", location: "Istanbul, İstanbul, Türkiye", careers_url: "https://careers.obilet.com/o/x" },
    ] }))) as unknown as typeof fetch;
    const r = await fetchRecruitee("obilet", "obilet", fake);
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ company: "obilet", title: "Marcom Intern", source: "Recruitee", tags: ["Marketing"] });
  });
});

describe("pickTopics", () => {
  const topics = Array.from({ length: 25 }, (_, i) => i);
  it("her 12 saatte sıradaki dilimi seçer ve bütün konuları dolaşır", () => {
    const seen = new Set<number>();
    const t0 = Date.UTC(2026, 11, 4, 6);
    for (let k = 0; k < 5; k++) {
      const pick = pickTopics(topics, 10, new Date(t0 + k * 12 * 3_600_000));
      expect(pick).toHaveLength(10);
      expect(new Set(pick).size).toBe(10);
      pick.forEach((x) => seen.add(x));
    }
    expect(seen.size).toBe(25);
  });
  it("aynı 12 saat içinde aynı konuları verir", () => {
    const a = pickTopics(topics, 10, new Date(Date.UTC(2026, 11, 4, 1)));
    const b = pickTopics(topics, 10, new Date(Date.UTC(2026, 11, 4, 11)));
    expect(a).toEqual(b);
  });
  it("n listeden büyükse hepsini verir", () => {
    expect(pickTopics([1, 2], 10, new Date())).toEqual([1, 2]);
  });
});
