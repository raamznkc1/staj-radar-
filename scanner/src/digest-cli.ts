import { writeFile } from "node:fs/promises";
import { buildDigest } from "@staj/shared";
import { DIGEST_PATH, loadData, loadRuns } from "./store.ts";

/** Son 7 günün özetini web/public/data/digest.md dosyasına yazar ve ekrana basar. */
async function main() {
  const today = new Date();
  const weekAgo = new Date(today.getTime() - 7 * 86_400_000);
  const { listings } = await loadData();
  const runs = await loadRuns();
  const lastRunAt = runs.at(-1)?.startedAt;
  const carriedOver = new Set(
    listings.filter((l) => lastRunAt && new Date(l.lastSeenAt) < new Date(lastRunAt)).map((l) => l.id),
  );
  const md = `# Staj Radarı haftalık özet · ${today.toLocaleDateString("tr-TR")}\n\n${buildDigest(listings, {
    today,
    newSince: weekAgo,
    carriedOver,
  })}`;
  await writeFile(DIGEST_PATH, md, "utf8");
  console.log(md);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
