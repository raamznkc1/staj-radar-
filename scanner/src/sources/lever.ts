import { INTERN_WORDS, TURKEY_WORDS } from "../config.ts";
import type { RawListing } from "../normalize.ts";

interface LeverPosting {
  id: string;
  text: string;
  hostedUrl: string;
  categories?: { location?: string; commitment?: string; team?: string };
  workplaceType?: string;
}

/**
 * Lever'in herkese açık ilan API'si. Anahtar gerekmez.
 * https://github.com/lever/postings-api
 */
export async function fetchLever(company: string, fetchFn: typeof fetch = fetch): Promise<RawListing[]> {
  let res = await fetchFn(`https://api.lever.co/v0/postings/${company}?mode=json`);
  if (res.status === 404) res = await fetchFn(`https://api.eu.lever.co/v0/postings/${company}?mode=json`);
  if (!res.ok) throw new Error(`Lever ${company}: HTTP ${res.status}`);
  const posts = (await res.json()) as LeverPosting[];
  return posts
    .filter((p) => INTERN_WORDS.test(`${p.text} ${p.categories?.commitment ?? ""}`))
    .filter((p) => TURKEY_WORDS.test(`${p.categories?.location ?? ""} ${p.text}`.toLocaleLowerCase("tr")))
    .map((p) => ({
      company: company.charAt(0).toUpperCase() + company.slice(1),
      title: p.text,
      location: [p.categories?.location, p.workplaceType === "remote" ? "Uzaktan" : ""].filter(Boolean).join(" · "),
      kind: p.categories?.commitment ?? "",
      status: "acik",
      sector: "",
      departments: [],
      classYears: [],
      deadline: null,
      opens: null,
      basedOnLastYear: false,
      who: "",
      tags: [p.categories?.team ?? ""].filter(Boolean),
      note: p.categories?.team ? `${p.categories.team} ekibi.` : "",
      url: p.hostedUrl,
      source: "Lever",
    }));
}
