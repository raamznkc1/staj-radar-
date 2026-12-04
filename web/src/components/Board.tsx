import { useMemo, useState } from "react";
import type { Status } from "@staj/shared";
import { STATUS_LABEL, sortKey } from "../lib/format.ts";
import { sectorStyle } from "../lib/sector.ts";
import { useLocal, type Mark, type Marks } from "../lib/store.ts";
import { DEFAULT_FILTERS, type Filters, type Row } from "../types.ts";
import { ListingRow } from "./ListingRow.tsx";

interface Props {
  rows: Row[];
  marks: Marks;
  update: (id: string, patch: Partial<Mark>) => void;
  onOpen: (id: string) => void;
}

const STATUS_CHIPS: (Status | "all")[] = ["all", "acik", "yakinda", "kontrol", "kapandi"];

function countBy(rows: Row[], pick: (r: Row) => string[]): [string, number][] {
  const m = new Map<string, number>();
  for (const r of rows) for (const k of pick(r)) m.set(k, (m.get(k) ?? 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "tr"));
}

export function Board({ rows, marks, update, onOpen }: Props) {
  const [f, setF] = useLocal<Filters>("staj-radari:filters", DEFAULT_FILTERS);
  const [panel, setPanel] = useState(false);
  const set = (patch: Partial<Filters>) => setF((p) => ({ ...p, ...patch }));
  const toggle = (key: "cities" | "sectors" | "kinds", v: string) =>
    setF((p) => ({ ...p, [key]: p[key].includes(v) ? p[key].filter((x) => x !== v) : [...p[key], v] }));

  const base = rows.filter((r) => r.eff !== "dikkat");
  const warn = rows.filter((r) => r.eff === "dikkat");
  const cities = useMemo(() => countBy(base, (r) => r.cities), [base]);
  const sectors = useMemo(() => countBy(base, (r) => [r.sector]), [base]);
  const kinds = useMemo(() => countBy(base, (r) => [r.kind]), [base]);

  const today = new Date();
  const q = f.q.trim().toLocaleLowerCase("tr");
  const list = base
    .filter((r) => (f.status === "all" ? r.eff !== "kapandi" : r.eff === f.status))
    .filter((r) => f.showHidden || !marks[r.id]?.hidden)
    .filter((r) => !f.cities.length || r.cities.some((c) => f.cities.includes(c)))
    .filter((r) => !f.sectors.length || f.sectors.includes(r.sector))
    .filter((r) => !f.kinds.length || f.kinds.includes(r.kind))
    .filter((r) => !f.onlyFit || (r.fit.score >= 60 && r.fit.blockers.length === 0))
    .filter(
      (r) =>
        !q ||
        `${r.company} ${r.title} ${r.note} ${r.who} ${r.tags.join(" ")} ${r.location}`.toLocaleLowerCase("tr").includes(q),
    )
    .sort((a, b) =>
      f.sort === "fit"
        ? b.fit.score - a.fit.score
        : f.sort === "new"
          ? b.firstSeenAt.localeCompare(a.firstSeenAt)
          : sortKey(a, today) - sortKey(b, today),
    );

  const active = f.cities.length + f.sectors.length + f.kinds.length + (f.onlyFit ? 1 : 0) + (f.status !== "all" ? 1 : 0);

  return (
    <section className="wrap board">
      <aside className={`filters ${panel ? "show" : ""}`} aria-label="Filtreler">
        <div className="f-head">
          <h2 className="mini">Filtreler</h2>
          {active > 0 && (
            <button type="button" className="link" onClick={() => setF({ ...DEFAULT_FILTERS, q: f.q, sort: f.sort })}>
              Temizle ({active})
            </button>
          )}
        </div>
        <label className="switch">
          <input type="checkbox" checked={f.onlyFit} onChange={(e) => set({ onlyFit: e.target.checked })} />
          <span>Sadece bana uygun olanlar</span>
        </label>
        <Group title="Şehir" items={cities} selected={f.cities} onToggle={(v) => toggle("cities", v)} />
        <Group title="Sektör" items={sectors} selected={f.sectors} onToggle={(v) => toggle("sectors", v)} colored />
        <Group title="Tür" items={kinds} selected={f.kinds} onToggle={(v) => toggle("kinds", v)} />
        <label className="switch">
          <input type="checkbox" checked={f.showHidden} onChange={(e) => set({ showHidden: e.target.checked })} />
          <span>Gizlediklerimi de göster</span>
        </label>
        <button type="button" className="btn wide only-mobile" onClick={() => setPanel(false)}>
          {list.length} ilanı göster
        </button>
      </aside>

      <div className="results">
        <div className="toolbar">
          <input
            id="search"
            type="search"
            className="search"
            placeholder="Şirket, pozisyon, teknoloji ara"
            value={f.q}
            onChange={(e) => set({ q: e.target.value })}
            aria-label="İlan ara"
          />
          <button type="button" className="btn ghost only-mobile" onClick={() => setPanel(true)}>
            Filtreler{active ? ` (${active})` : ""}
          </button>
          <select id="sort" value={f.sort} onChange={(e) => set({ sort: e.target.value as Filters["sort"] })} aria-label="Sırala">
            <option value="deadline">Son tarihe göre</option>
            <option value="fit">Uyum puanına göre</option>
            <option value="new">En yeni eklenen</option>
          </select>
        </div>
        <div className="chips" role="group" aria-label="Durum">
          {STATUS_CHIPS.map((s) => (
            <button key={s} type="button" className="chip" aria-pressed={f.status === s} onClick={() => set({ status: s })}>
              {s === "all" ? "Hepsi" : STATUS_LABEL[s]}
              <span className="chip-n">
                {s === "all" ? base.filter((r) => r.eff !== "kapandi").length : base.filter((r) => r.eff === s).length}
              </span>
            </button>
          ))}
        </div>

        {warn.length > 0 && (
          <div className="warn" role="note">
            <b>Dikkat listesi.</b>{" "}
            {warn.map((w) => (
              <span key={w.id}>
                {w.company}: {w.note}{" "}
              </span>
            ))}
          </div>
        )}

        <p className="count mute">{list.length} ilan</p>
        {list.length === 0 ? (
          <p className="empty">Bu filtrelerle ilan yok. Filtreleri gevşetmeyi ya da aramayı değiştirmeyi dene.</p>
        ) : (
          <ol className="rows">
            {list.map((r, i) => (
              <ListingRow key={r.id} index={i} row={r} mark={marks[r.id]} update={update} onOpen={onOpen} />
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}

function Group({
  title,
  items,
  selected,
  onToggle,
  colored,
}: {
  title: string;
  colored?: boolean;
  items: [string, number][];
  selected: string[];
  onToggle: (v: string) => void;
}) {
  const [all, setAll] = useState(false);
  const shown = all ? items : items.slice(0, 7);
  return (
    <fieldset className="group">
      <legend>{title}</legend>
      {shown.map(([v, n]) => (
        <label key={v} className="check">
          <input type="checkbox" checked={selected.includes(v)} onChange={() => onToggle(v)} />
          <span>
            {colored && <i className="dot" style={sectorStyle(v)} aria-hidden="true" />}
            {v}
          </span>
          <span className="mute n">{n}</span>
        </label>
      ))}
      {items.length > 7 && (
        <button type="button" className="link" onClick={() => setAll(!all)}>
          {all ? "Daha az" : `Tümü (${items.length})`}
        </button>
      )}
    </fieldset>
  );
}
