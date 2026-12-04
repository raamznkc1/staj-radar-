import Anthropic from "@anthropic-ai/sdk";
import { DEPARTMENTS, SECTORS, toDay } from "@staj/shared";
import { z } from "zod";
import { INPUT_PRICE_PER_MTOK, MODEL, OUTPUT_PRICE_PER_MTOK, SEARCH_PRICE_USD } from "../config.ts";
import { RawListing } from "../normalize.ts";

export interface ClaudeResult {
  listings: RawListing[];
  searches: number;
  costUsd: number;
  rejected: number;
}

function instructions(topic: string, today: Date): string {
  return `Bugün ${toDay(today)}. Türkiye'deki üniversite öğrencileri için staj ilanı topluyorsun.

Konu: ${topic}

Web araması yap ve bulduğun her staj ilanı ya da staj programı için bir kayıt üret. Kurallar:
- Sadece bir kaynakta gerçekten gördüğün ilanları yaz. Uydurma, tahminle son tarih yazma.
- Başvurusu açıksa status "acik". Geçmiş yıllarda belli bir ayda açılıp henüz açılmadıysa status "yakinda", opens alanına ayı yaz ve basedOnLastYear true yap. Durumu belirsizse "kontrol". Son tarihi geçmişse yazma.
- Stajyerden para isteyen ilanlarda status "dikkat".
- deadline "YYYY-MM-DD" ya da null.
- sector şunlardan biri: ${SECTORS.join(", ")}.
- departments şunlardan seçilir (ilan hangi bölümleri istiyorsa): ${DEPARTMENTS.join(", ")}. Bölüm şartı yoksa boş dizi.
- classYears: başvurabilecek sınıflar (1–4; yeni mezun veya yüksek lisans için 5). Belirtilmemişse boş dizi.
- kind şunlardan biri: Yaz stajı, Uzun dönem, Part-time, Program, Gönüllü.
- note: Türkçe, 1–2 kısa cümle, kendi cümlelerinle (ilan metnini kopyalama).
- url: ilanın kendi sayfası (https://).
- source: sitenin adı.

Yanıtının sonunda SADECE şu biçimde bir JSON bloğu ver:
\`\`\`json
{"listings": [{"company": "", "title": "", "location": "", "kind": "", "status": "", "sector": "", "departments": [], "classYears": [], "deadline": null, "opens": null, "basedOnLastYear": false, "who": "", "tags": [], "note": "", "url": "", "source": ""}]}
\`\`\``;
}

/** Yanıt metnindeki son ```json bloğunu ayıklar ve doğrular. */
export function parseListings(text: string): { listings: RawListing[]; rejected: number } {
  const blocks = [...text.matchAll(/```json\s*([\s\S]*?)```/g)];
  const raw = blocks.length ? blocks[blocks.length - 1][1] : text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1);
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { listings: [], rejected: 0 };
  }
  const arr = z.object({ listings: z.array(z.unknown()) }).safeParse(parsed);
  if (!arr.success) return { listings: [], rejected: 0 };
  const listings: RawListing[] = [];
  let rejected = 0;
  for (const item of arr.data.listings) {
    const r = RawListing.safeParse(item);
    if (r.success && r.data.url.startsWith("https://")) listings.push(r.data);
    else rejected++;
  }
  return { listings, rejected };
}

/** Bir konu için Claude'a web araması yaptırır. */
export async function searchWithClaude(
  client: Anthropic,
  topic: string,
  maxUses: number,
  today = new Date(),
): Promise<ClaudeResult> {
  const messages: Anthropic.MessageParam[] = [{ role: "user", content: instructions(topic, today) }];
  const tools = [
    {
      type: "web_search_20250305",
      name: "web_search",
      max_uses: maxUses,
      user_location: { type: "approximate", city: "Istanbul", country: "TR", timezone: "Europe/Istanbul" },
    },
  ] as unknown as Anthropic.ToolUnion[];

  let text = "";
  let searches = 0;
  let inTok = 0;
  let outTok = 0;
  // Sunucu tarafı araçlarda uzun turlar "pause_turn" ile bölünebilir; en fazla 3 kez devam ettir.
  for (let i = 0; i < 4; i++) {
    const res = await client.messages.create({ model: MODEL, max_tokens: 16000, messages, tools });
    inTok += res.usage.input_tokens;
    outTok += res.usage.output_tokens;
    const usage = res.usage as unknown as { server_tool_use?: { web_search_requests?: number } };
    searches += usage.server_tool_use?.web_search_requests ?? 0;
    for (const b of res.content) if (b.type === "text") text += b.text;
    if (res.stop_reason !== "pause_turn") break;
    messages.push({ role: "assistant", content: res.content });
  }
  const { listings, rejected } = parseListings(text);
  const costUsd =
    searches * SEARCH_PRICE_USD + (inTok / 1e6) * INPUT_PRICE_PER_MTOK + (outTok / 1e6) * OUTPUT_PRICE_PER_MTOK;
  return { listings, searches, costUsd, rejected };
}
