import type { RawListing } from "../normalize.ts";
import { atsToRaw } from "./ats.ts";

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
export async function fetchLever(slug: string, company: string, fetchFn: typeof fetch = fetch): Promise<RawListing[]> {
  let res = await fetchFn(`https://api.lever.co/v0/postings/${slug}?mode=json`);
  if (res.status === 404) res = await fetchFn(`https://api.eu.lever.co/v0/postings/${slug}?mode=json`);
  if (!res.ok) throw new Error(`Lever ${slug}: HTTP ${res.status}`);
  const posts = (await res.json()) as LeverPosting[];
  return atsToRaw(
    company,
    "Lever",
    posts.map((p) => ({
      title: p.text,
      location: [p.categories?.location, p.workplaceType === "remote" ? "Uzaktan" : ""].filter(Boolean).join(" · "),
      url: p.hostedUrl,
      kindText: p.categories?.commitment,
      kind: p.categories?.commitment,
      team: p.categories?.team,
    })),
  );
}
