import type { RawListing } from "../normalize.ts";
import { atsToRaw } from "./ats.ts";

interface GreenhouseJob {
  id: number;
  title: string;
  absolute_url: string;
  location?: { name?: string };
}

/**
 * Greenhouse'un herkese açık iş ilanı API'si. Anahtar gerekmez.
 * https://developers.greenhouse.io/job-board.html
 */
export async function fetchGreenhouse(board: string, company: string, fetchFn: typeof fetch = fetch): Promise<RawListing[]> {
  const res = await fetchFn(`https://boards-api.greenhouse.io/v1/boards/${board}/jobs`);
  if (!res.ok) throw new Error(`Greenhouse ${board}: HTTP ${res.status}`);
  const { jobs } = (await res.json()) as { jobs: GreenhouseJob[] };
  return atsToRaw(
    company,
    "Greenhouse",
    jobs.map((j) => ({ title: j.title, location: j.location?.name ?? "", url: j.absolute_url })),
  );
}
