import type { CSSProperties } from "react";
import { STATUS_LABEL, fmtDay, safeUrl } from "../lib/format.ts";
import type { Mark } from "../lib/store.ts";
import { HORIZON } from "../lib/radar.ts";
import { sectorStyle } from "../lib/sector.ts";
import type { Row } from "../types.ts";

export function When({ row }: { row: Row }) {
  if (row.eff === "yakinda")
    return (
      <div className="when word">
        <b className="n">{row.opens ?? "Yakında"}</b>
        <span>{row.basedOnLastYear ? "geçen yıla göre" : "açılış"}</span>
      </div>
    );
  if (row.days !== null && row.days >= 0)
    return (
      <div className={`when ${row.days <= 14 ? "hot" : ""}`}>
        <b className="n">{row.days}</b>
        <i className="meter" aria-hidden="true">
          <i style={{ width: `${Math.max(4, 100 - (row.days / HORIZON) * 100)}%` }} />
        </i>
        <span>
          gün kaldı
          <br />
          {fmtDay(row.deadline)}
        </span>
      </div>
    );
  if (row.eff === "kapandi")
    return (
      <div className="when word">
        <b className="n">–</b>
        <span>kapandı</span>
      </div>
    );
  return (
    <div className="when word">
      <b className="n">{row.eff === "acik" ? "Açık" : "?"}</b>
      <span>{row.eff === "acik" ? "son tarih yok" : "teyit et"}</span>
    </div>
  );
}

/** Şirket adının baş harfleri, sektör renginde kare rozet. */
export function Monogram({ company, sector }: { company: string; sector: string }) {
  const letters = company
    .replace(/[()]/g, "")
    .split(/[s/&.-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toLocaleUpperCase("tr"))
    .join("");
  return (
    <span className="mono" style={sectorStyle(sector)} aria-hidden="true">
      {letters || "?"}
    </span>
  );
}

const RING = 2 * Math.PI * 18;

export function FitBadge({ row }: { row: Row }) {
  const s = row.fit.score;
  const tone = row.fit.blockers.length ? "low" : s >= 75 ? "high" : s >= 55 ? "mid" : "low";
  const tip = [...row.fit.reasons, ...row.fit.blockers.map((b) => `⚠ ${b}`)].join(" · ") || "Uyum puanı";
  return (
    <span className={`fit ${tone}`} title={tip} aria-label={`Uyum puanı yüzde ${s}`}>
      <svg viewBox="0 0 44 44" aria-hidden="true">
        <circle cx="22" cy="22" r="18" className="fit-track" />
        <circle cx="22" cy="22" r="18" className="fit-arc" strokeDasharray={RING} strokeDashoffset={RING * (1 - s / 100)} />
      </svg>
      <span className="fit-n n">{s}</span>
      <span className="fit-l">uyum</span>
    </span>
  );
}

export function ListingRow({
  row,
  mark,
  update,
  onOpen,
  index = 0,
}: {
  row: Row;
  index?: number;
  mark?: Mark;
  update: (id: string, patch: Partial<Mark>) => void;
  onOpen: (id: string) => void;
}) {
  const url = safeUrl(row.url);
  const saved = !!mark?.stage;
  const isNew = Date.now() - new Date(row.firstSeenAt).getTime() < 7 * 86_400_000;
  return (
    <li
      className={`row ${mark?.hidden ? "dim" : ""} ${row.days !== null && row.days >= 0 && row.days <= 14 ? "urgent" : ""}`}
      style={{ ...sectorStyle(row.sector), "--i": Math.min(index, 12) } as CSSProperties}
    >
      <When row={row} />
      <div className="body">
        <button type="button" className="row-title" onClick={() => onOpen(row.id)}>
          <span className="co">
            <Monogram company={row.company} sector={row.sector} />
            {row.company}
            {isNew && <b className="new-tag">YENİ</b>}
          </span>
          <span className="ti">{row.title}</span>
        </button>
        <div className="meta">
          <span className={`st st-${row.eff}`}>{STATUS_LABEL[row.eff]}</span>
          <span>📍 {row.location}</span>
          <span>{row.kind}</span>
          <span className="sec-tag">{row.sector}</span>
          {row.who && <span className="who">{row.who}</span>}
        </div>
        {row.note && <p className="note">{row.note}</p>}
      </div>
      <div className="side">
        <FitBadge row={row} />
        <div className="acts">
          {url && (
            <a className="btn" href={url} target="_blank" rel="noopener noreferrer">
              İlana git ↗
            </a>
          )}
          <button
            type="button"
            className="btn ghost"
            aria-pressed={saved}
            onClick={() => update(row.id, { stage: saved ? undefined : "kaydedildi" })}
          >
            {saved ? "★ Takipte" : "☆ Kaydet"}
          </button>
          <button
            type="button"
            className="btn ghost icon"
            aria-pressed={!!mark?.hidden}
            aria-label={mark?.hidden ? "Göster" : "Gizle"}
            title={mark?.hidden ? "Göster" : "Gizle"}
            onClick={() => update(row.id, { hidden: !mark?.hidden })}
          >
            {mark?.hidden ? "↺" : "✕"}
          </button>
        </div>
      </div>
    </li>
  );
}
