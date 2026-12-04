import type { RawListing } from "../normalize.ts";
import { atsToRaw } from "./ats.ts";

interface AshbyJob {
  title: string;
  location?: string;
  secondaryLocations?: { location?: string }[];
  isRemote?: boolean;
  employmentType?: string;
  team?: string;
  jobUrl: string;
}

/**
 * Ashby'nin herkese açık iş ilanı API'si. Anahtar gerekmez.
 * https://developers.ashbyhq.com/docs/public-job-posting-api
 */
export async function fetchAshby(board: string, company: string, fetchFn: typeof fetch = fetch): Promise<RawListing[]> {
  const res = await fetchFn(`https://api.ashbyhq.com/posting-api/job-board/${board}`);
  if (!res.ok) throw new Error(`Ashby ${board}: HTTP ${res.status}`);
  const { jobs } = (await res.json()) as { jobs: AshbyJob[] };
  return atsToRaw(
    company,
    "Ashby",
    jobs.map((j) => ({
      title: j.title,
      location: [j.location, ...(j.secondaryLocations ?? []).map((s) => s.location), j.isRemote ? "Uzaktan" : ""]
        .filter(Boolean)
        .join(" · "),
      url: j.jobUrl,
      kindText: j.employmentType,
      team: j.team,
    })),
  );
}
