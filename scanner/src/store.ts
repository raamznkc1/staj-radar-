import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { DataFile, ScanRun } from "@staj/shared";

const here = dirname(fileURLToPath(import.meta.url));
/** Veri dosyaları web uygulamasının public klasöründe durur; site doğrudan bunları okur. */
export const DATA_DIR = resolve(here, "../../web/public/data");
export const LISTINGS_PATH = resolve(DATA_DIR, "listings.json");
export const RUNS_PATH = resolve(DATA_DIR, "runs.json");
export const DIGEST_PATH = resolve(DATA_DIR, "digest.md");

async function readJson<T>(path: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await readFile(path, "utf8")) as T;
  } catch {
    return fallback;
  }
}

export async function loadData(): Promise<DataFile> {
  return readJson<DataFile>(LISTINGS_PATH, { generatedAt: new Date(0).toISOString(), listings: [], lastRun: null });
}

export async function saveData(data: DataFile): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(LISTINGS_PATH, JSON.stringify(data, null, 2) + "\n", "utf8");
}

export async function loadRuns(): Promise<ScanRun[]> {
  return readJson<ScanRun[]>(RUNS_PATH, []);
}

export async function appendRun(run: ScanRun): Promise<void> {
  const runs = await loadRuns();
  runs.push(run);
  await writeFile(RUNS_PATH, JSON.stringify(runs.slice(-120), null, 2) + "\n", "utf8");
}

/** Bu ay yapılan taramaların toplam maliyeti (USD). */
export function spentThisMonth(runs: ScanRun[], now: Date): number {
  return runs
    .filter((r) => {
      const d = new Date(r.startedAt);
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
    })
    .reduce((s, r) => s + r.costUsd, 0);
}
