import { INTERN_WORDS, TURKEY_WORDS } from "../config.ts";
import { fold, type RawListing } from "../normalize.ts";

/** İş ilanı sistemlerinden (Lever, Greenhouse, Ashby, Recruitee) gelen ilanın ortak alanları. */
export interface AtsJob {
  title: string;
  location: string;
  url: string;
  /** Staj olup olmadığına bakılırken başlıkla birlikte aranan ek metin (ör. "Intern" çalışma türü). */
  kindText?: string;
  kind?: string;
  team?: string;
}

/** Sadece Türkiye'deki staj ilanlarını alır ve ham ilan biçimine çevirir. */
export function atsToRaw(company: string, source: string, jobs: AtsJob[]): RawListing[] {
  return jobs
    .filter((j) => INTERN_WORDS.test(`${j.title} ${j.kindText ?? ""}`))
    .filter((j) => TURKEY_WORDS.test(fold(`${j.location} ${j.title}`)))
    .map((j) => ({
      company,
      title: j.title,
      location: j.location,
      kind: j.kind ?? "",
      status: "acik",
      sector: "",
      departments: [],
      classYears: [],
      deadline: null,
      opens: null,
      basedOnLastYear: false,
      who: "",
      tags: j.team ? [j.team] : [],
      note: j.team ? `${j.team} ekibi.` : "",
      url: j.url,
      source,
    }));
}
