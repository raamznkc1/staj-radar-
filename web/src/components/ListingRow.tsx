import { STATUS_LABEL, fmtDay, safeUrl } from "../lib/format.ts";
import type { Mark } from "../lib/store.ts";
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

export function FitBadge({ row }: { row: Row }) {
  const s = row.fit.score;
  const tone = row.fit.blockers.length ? "low" : s >= 75 ? "high" : s >= 55 ? "mid" : "low";
  const tip = [...row.fit.reasons, ...row.fit.blockers.map((b) => `⚠ ${b}`)].join(" · ") || "Uyum puanı";
  return (
    <span className={`fit ${tone}`} title={tip}>
      <span className="fit-bar" style={{ width: `${s}%` }} />
      <span className="fit-n n">%{s}</span>
    </span>
  );
}

export function ListingRow({
  row,
  mark,
  update,
  onOpen,
}: {
  row: Row;
  mark?: Mark;
  update: (id: string, patch: Partial<Mark>) => void;
  onOpen: (id: string) => void;
}) {
  const url = safeUrl(row.url);
  const saved = !!mark?.stage;
  const isNew = Date.now() - new Date(row.firstSeenAt).getTime() < 7 * 86_400_000;
  return (
    <li className={`row ${mark?.hidden ? "dim" : ""}`}>
      <When row={row} />
      <div className="body">
        <button type="button" className="row-title" onClick={() => onOpen(row.id)}>
          <span className="co">
            {row.company}
            {isNew && <b className="new-tag">YENİ</b>}
          </span>
          <span className="ti">{row.title}</span>
        </button>
        <div className="meta">
          <span className={`st st-${row.eff}`}>{STATUS_LABEL[row.eff]}</span>
          <span>{row.location}</span>
          <span>{row.kind}</span>
          <span>{row.sector}</span>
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
