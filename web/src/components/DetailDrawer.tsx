import { useEffect, useRef } from "react";
import { STATUS_LABEL, fmtDay, safeUrl } from "../lib/format.ts";
import { STAGES, type Mark, type Stage } from "../lib/store.ts";
import type { Row } from "../types.ts";
import { FitBadge, When } from "./ListingRow.tsx";

export function DetailDrawer({
  row,
  mark,
  update,
  onClose,
}: {
  row: Row;
  mark?: Mark;
  update: (id: string, patch: Partial<Mark>) => void;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  const url = safeUrl(row.url);
  const years = row.classYears.map((c) => (c === 5 ? "yeni mezun / YL" : `${c}. sınıf`)).join(", ");

  return (
    <div className="scrim" onClick={onClose}>
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={row.company} onClick={(e) => e.stopPropagation()}>
        <div className="d-head">
          <When row={row} />
          <button ref={closeRef} type="button" className="btn ghost icon" onClick={onClose} aria-label="Kapat">
            ✕
          </button>
        </div>
        <h2 className="n d-co">{row.company}</h2>
        <p className="d-ti">{row.title}</p>
        <FitBadge row={row} />
        {(row.fit.reasons.length > 0 || row.fit.blockers.length > 0) && (
          <ul className="reasons">
            {row.fit.reasons.map((r) => (
              <li key={r}>✓ {r}</li>
            ))}
            {row.fit.blockers.map((b) => (
              <li key={b} className="bad">
                ⚠ {b}
              </li>
            ))}
          </ul>
        )}

        <dl className="facts">
          <dt>Durum</dt>
          <dd>{STATUS_LABEL[row.eff]}</dd>
          <dt>Son tarih</dt>
          <dd>{row.deadline ? fmtDay(row.deadline, { day: "numeric", month: "long", year: "numeric" }) : row.opens ? `Açılış: ${row.opens}` : "Belirtilmemiş"}</dd>
          <dt>Konum</dt>
          <dd>{row.location}</dd>
          <dt>Tür</dt>
          <dd>{row.kind}</dd>
          <dt>Sektör</dt>
          <dd>{row.sector}</dd>
          {row.who && (
            <>
              <dt>Kimler</dt>
              <dd>{row.who}</dd>
            </>
          )}
          {years && (
            <>
              <dt>Sınıf</dt>
              <dd>{years}</dd>
            </>
          )}
          {row.departments.length > 0 && (
            <>
              <dt>Bölümler</dt>
              <dd>{row.departments.join(", ")}</dd>
            </>
          )}
          <dt>Kaynak</dt>
          <dd>{row.source}</dd>
        </dl>
        {row.basedOnLastYear && <p className="hint">Tarih bilgisi geçen yılın takvimine dayanıyor; ilan açılınca değişebilir.</p>}
        {row.note && <p className="d-note">{row.note}</p>}
        {row.tags.length > 0 && (
          <p className="tags">
            {row.tags.map((t) => (
              <span key={t} className="tag">
                {t}
              </span>
            ))}
          </p>
        )}

        <label className="field" htmlFor="stage">
          <span>Başvuru durumum</span>
          <select
            id="stage"
            value={mark?.stage ?? ""}
            onChange={(e) => update(row.id, { stage: (e.target.value || undefined) as Stage | undefined })}
          >
            <option value="">Takip etmiyorum</option>
            {STAGES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <label className="field" htmlFor="mynote">
          <span>Notlarım</span>
          <textarea
            id="mynote"
            rows={4}
            placeholder="Mülakat tarihi, kime yazdım, hangi CV'yi gönderdim…"
            value={mark?.note ?? ""}
            onChange={(e) => update(row.id, { note: e.target.value })}
          />
        </label>
        {url && (
          <a className="btn wide" href={url} target="_blank" rel="noopener noreferrer">
            İlan sayfasına git ↗
          </a>
        )}
      </aside>
    </div>
  );
}
