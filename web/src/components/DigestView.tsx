import { useMemo, useState } from "react";
import { buildDigest, type Listing } from "@staj/shared";
import { Markdown } from "../lib/markdown.tsx";

/** Haftalık özet: son 7 günde ilk kez görülenler "YENİ" sayılır. */
export function DigestView({ listings }: { listings: Listing[] }) {
  const [copied, setCopied] = useState(false);
  const md = useMemo(() => {
    const today = new Date();
    return `# Haftalık özet · ${today.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })}\n\n${buildDigest(
      listings,
      { today, newSince: new Date(today.getTime() - 7 * 86_400_000) },
    )}`;
  }, [listings]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(md);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="wrap digest">
      <div className="digest-bar">
        <p className="mute">Arkadaşlarınla paylaşmak için Markdown olarak kopyala.</p>
        <button type="button" className="btn" onClick={copy}>
          {copied ? "Kopyalandı ✓" : "Özeti kopyala"}
        </button>
      </div>
      <article className="md">
        <Markdown source={md} />
      </article>
    </section>
  );
}
