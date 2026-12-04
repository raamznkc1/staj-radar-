import type { RawListing } from "../normalize.ts";
import { atsToRaw } from "./ats.ts";

interface RecruiteeOffer {
  title: string;
  location?: string;
  remote?: boolean;
  employment_type_code?: string;
  department?: string;
  careers_url: string;
}

/**
 * Recruitee'nin herkese açık kariyer sitesi API'si. Anahtar gerekmez.
 * https://docs.recruitee.com/reference/offers
 */
export async function fetchRecruitee(slug: string, company: string, fetchFn: typeof fetch = fetch): Promise<RawListing[]> {
  const res = await fetchFn(`https://${slug}.recruitee.com/api/offers/`);
  if (!res.ok) throw new Error(`Recruitee ${slug}: HTTP ${res.status}`);
  const { offers } = (await res.json()) as { offers: RecruiteeOffer[] };
  return atsToRaw(
    company,
    "Recruitee",
    offers.map((o) => ({
      title: o.title,
      location: [o.location, o.remote ? "Uzaktan" : ""].filter(Boolean).join(" · "),
      url: o.careers_url,
      kindText: o.employment_type_code,
      team: o.department,
    })),
  );
}
