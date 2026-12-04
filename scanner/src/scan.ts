import Anthropic from "@anthropic-ai/sdk";
import type { Listing, ScanRun } from "@staj/shared";
import {
  ASHBY_BOARDS,
  GREENHOUSE_BOARDS,
  LEVER_COMPANIES,
  RECRUITEE_COMPANIES,
  SEARCH_TOPICS,
  TOPICS_PER_RUN,
} from "./config.ts";
import { mergeAll } from "./merge.ts";
import { toListing, type RawListing } from "./normalize.ts";
import { searchWithClaude } from "./sources/claude.ts";
import { fetchAshby } from "./sources/ashby.ts";
import { fetchGreenhouse } from "./sources/greenhouse.ts";
import { fetchLever } from "./sources/lever.ts";
import { fetchRecruitee } from "./sources/recruitee.ts";
import { pickTopics } from "./topics.ts";
import { appendRun, loadData, loadRuns, saveData, spentThisMonth } from "./store.ts";

const env = (k: string, d: number) => (process.env[k] ? Number(process.env[k]) : d);

async function main() {
  const now = new Date();
  const run: ScanRun = {
    startedAt: now.toISOString(),
    finishedAt: "",
    sources: {},
    added: 0,
    updated: 0,
    closed: 0,
    searches: 0,
    costUsd: 0,
  };
  const raws: RawListing[] = [];

  // 1) Ücretsiz kaynaklar: şirketlerin herkese açık iş ilanı API'leri
  const free: [string, Record<string, string>, (slug: string, name: string) => Promise<RawListing[]>][] = [
    ["lever", LEVER_COMPANIES, fetchLever],
    ["greenhouse", GREENHOUSE_BOARDS, fetchGreenhouse],
    ["ashby", ASHBY_BOARDS, fetchAshby],
    ["recruitee", RECRUITEE_COMPANIES, fetchRecruitee],
  ];
  for (const [kind, companies, fetchFn] of free) {
    for (const [slug, name] of Object.entries(companies)) {
      const key = `${kind}:${slug}`;
      try {
        const r = await fetchFn(slug, name);
        raws.push(...r);
        run.sources[key] = { found: r.length };
      } catch (e) {
        run.sources[key] = { found: 0, error: String(e) };
      }
    }
  }

  // 2) Claude web araması (anahtar varsa ve bütçe aşılmadıysa)
  const key = process.env.ANTHROPIC_API_KEY;
  const budget = env("MONTHLY_BUDGET_USD", 8);
  const spent = spentThisMonth(await loadRuns(), now);
  if (!key) {
    console.log("ANTHROPIC_API_KEY yok: Claude araması atlandı, sadece ücretsiz kaynaklar tarandı.");
  } else if (spent >= budget) {
    console.log(`Aylık bütçe doldu (${spent.toFixed(2)} / ${budget} $): Claude araması atlandı.`);
  } else {
    const client = new Anthropic({ apiKey: key });
    const topics = pickTopics(SEARCH_TOPICS, env("TOPICS_PER_RUN", TOPICS_PER_RUN), now);
    console.log(`Bu taramadaki konular: ${topics.map((t) => t.name).join(", ")}`);
    const perTopic = Math.max(2, Math.floor(env("MAX_SEARCHES_PER_RUN", 40) / topics.length));
    for (const t of topics) {
      if (spent + run.costUsd >= budget) break;
      try {
        const r = await searchWithClaude(client, t.prompt, perTopic, now);
        raws.push(...r.listings);
        run.searches += r.searches;
        run.costUsd += r.costUsd;
        run.sources[`claude:${t.name}`] = { found: r.listings.length };
        console.log(`claude:${t.name} → ${r.listings.length} ilan, ${r.searches} arama, ${r.rejected} geçersiz`);
      } catch (e) {
        run.sources[`claude:${t.name}`] = { found: 0, error: String(e) };
        console.error(`claude:${t.name} hata:`, e);
      }
    }
  }

  // 3) Birleştir ve kaydet
  const incoming: Listing[] = raws.map((r) => toListing(r, now));
  const data = await loadData();
  const { listings, stats } = mergeAll(data.listings, incoming, now);
  run.added = stats.added;
  run.updated = stats.updated;
  run.closed = stats.closed;
  run.finishedAt = new Date().toISOString();
  run.costUsd = Math.round(run.costUsd * 10000) / 10000;

  await saveData({ generatedAt: run.finishedAt, listings, lastRun: run });
  await appendRun(run);
  console.log(
    `Bitti: ${listings.length} ilan · ${stats.added} yeni · ${stats.updated} güncellendi · ${stats.closed} kapandı · ${stats.removed} arşivlendi · ${run.searches} arama · ~${run.costUsd} $`,
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
