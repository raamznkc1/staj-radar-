import { INTERN_WORDS, TURKEY_WORDS } from "../config.ts";
import type { RawListing } from "../normalize.ts";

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
export async function fetchGreenhouse(board: string, fetchFn: typeof fetch = fetch): Promise<RawListing[]> {
  const res = await fetchFn(`https://boards-api.greenhouse.io/v1/boards/${board}/jobs`);
  if (!res.ok) throw new Error(`Greenhouse ${board}: HTTP ${res.status}`);
  const { jobs } = (await res.json()) as { jobs: GreenhouseJob[] };
  return jobs
    .filter((j) => INTERN_WORDS.test(j.title))
    .filter((j) => TURKEY_WORDS.test(`${j.location?.name ?? ""} ${j.title}`.toLocaleLowerCase("tr")))
    .map((j) => ({
      company: board.charAt(0).toUpperCase() + board.slice(1),
      title: j.title,
      location: j.location?.name ?? "",
      kind: "",
      status: "acik",
      sector: "",
      departments: [],
      classYears: [],
      deadline: null,
      opens: null,
      basedOnLastYear: false,
      who: "",
      tags: [],
      note: "",
      url: j.absolute_url,
      source: "Greenhouse",
    }));
}
