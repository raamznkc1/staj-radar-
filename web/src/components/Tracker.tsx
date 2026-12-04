import { useState } from "react";
import { STAGES, type Mark, type Marks, type Stage } from "../lib/store.ts";
import type { Row } from "../types.ts";
import { When } from "./ListingRow.tsx";

/** Başvuru takip panosu: sürükle bırak ya da oklarla aşama değiştir. */
export function Tracker({
  rows,
  marks,
  update,
  onOpen,
}: {
  rows: Row[];
  marks: Marks;
  update: (id: string, patch: Partial<Mark>) => void;
  onOpen: (id: string) => void;
}) {
  const [over, setOver] = useState<Stage | null>(null);
  const tracked = rows.filter((r) => marks[r.id]?.stage);
  const move = (id: string, dir: -1 | 1) => {
    const i = STAGES.findIndex((s) => s.id === marks[id]?.stage);
    const next = STAGES[Math.max(0, Math.min(STAGES.length - 1, i + dir))];
    update(id, { stage: next.id });
  };

  return (
    <section className="wrap tracker">
      <div className="page-head">
        <h1 className="n page-title">Başvurularım</h1>
        <p className="mute">
          Panodaki ☆ Kaydet ile buraya eklenir. Kartları sürükleyerek ya da oklarla bir sonraki aşamaya taşı.
        </p>
      </div>
      {tracked.length === 0 && <p className="empty">Henüz takip ettiğin ilan yok. Panoda bir ilanı kaydet.</p>}
      <div className="kanban">
        {STAGES.map((s) => {
          const items = tracked.filter((r) => marks[r.id]?.stage === s.id);
          return (
            <div
              key={s.id}
              className={`lane ${over === s.id ? "over" : ""} lane-${s.id}`}
              onDragOver={(e) => {
                e.preventDefault();
                setOver(s.id);
              }}
              onDragLeave={() => setOver(null)}
              onDrop={(e) => {
                const id = e.dataTransfer.getData("text/plain");
                if (id) update(id, { stage: s.id });
                setOver(null);
              }}
            >
              <h2 className="lane-h">
                {s.label} <span className="n mute">{items.length}</span>
              </h2>
              {items.map((r) => (
                <article
                  key={r.id}
                  className="card"
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData("text/plain", r.id)}
                >
                  <When row={r} />
                  <button type="button" className="card-title" onClick={() => onOpen(r.id)}>
                    <b>{r.company}</b>
                    <span>{r.title}</span>
                  </button>
                  {marks[r.id]?.note && <p className="card-note">{marks[r.id]?.note}</p>}
                  <div className="card-acts">
                    <button type="button" className="btn ghost icon" aria-label="Önceki aşama" onClick={() => move(r.id, -1)}>
                      ←
                    </button>
                    <button type="button" className="btn ghost icon" aria-label="Sonraki aşama" onClick={() => move(r.id, 1)}>
                      →
                    </button>
                  </div>
                </article>
              ))}
            </div>
          );
        })}
      </div>
    </section>
  );
}
