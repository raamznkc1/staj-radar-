import { parseDay } from "@staj/shared";
import { MONTHS } from "../lib/format.ts";
import type { Row } from "../types.ts";

/** Son tarihleri ve beklenen açılışları aylara göre listeler. */
export function CalendarView({ rows, onOpen }: { rows: Row[]; onOpen: (id: string) => void }) {
  const live = rows.filter((r) => r.eff !== "kapandi" && r.eff !== "dikkat");
  const deadlines = live.filter((r) => r.days !== null && r.days >= 0).sort((a, b) => (a.days ?? 0) - (b.days ?? 0));
  const byMonth = new Map<string, Row[]>();
  for (const r of deadlines) {
    const d = parseDay(r.deadline)!;
    const k = `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
    byMonth.set(k, [...(byMonth.get(k) ?? []), r]);
  }
  const upcoming = live.filter((r) => r.eff === "yakinda");
  const order = (o: string | null) => {
    const i = MONTHS.findIndex((m) => (o ?? "").toLocaleLowerCase("tr").includes(m.toLocaleLowerCase("tr")));
    return i === -1 ? 99 : (i - new Date().getMonth() + 12) % 12;
  };
  const opens = new Map<string, Row[]>();
  for (const r of [...upcoming].sort((a, b) => order(a.opens) - order(b.opens))) {
    const k = r.opens ?? "Tarih belirsiz";
    opens.set(k, [...(opens.get(k) ?? []), r]);
  }

  return (
    <section className="wrap cal">
      <div className="cal-col">
        <h1 className="n page-title">Son başvuru tarihleri</h1>
        {byMonth.size === 0 && <p className="empty">Tarihi belli açık ilan yok.</p>}
        {[...byMonth.entries()].map(([m, rs]) => (
          <div key={m} className="month">
            <h2 className="month-h">{m}</h2>
            <ol className="tt">
              {rs.map((r) => (
                <li key={r.id}>
                  <button type="button" className="tt-row" onClick={() => onOpen(r.id)}>
                    <span className={`tt-day n ${(r.days ?? 99) <= 14 ? "hot" : ""}`}>{parseDay(r.deadline)!.getDate()}</span>
                    <span className="tt-main">
                      <b>{r.company}</b>
                      <span>{r.title}</span>
                    </span>
                    <span className="tt-left n">{r.days} gün</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
      <div className="cal-col">
        <h1 className="n page-title">Açılması beklenenler</h1>
        <p className="mute small">Geçen yılların takvimine göre. Hazırlığa erken başla: CV, GitHub, ön yazı.</p>
        {[...opens.entries()].map(([m, rs]) => (
          <div key={m} className="month">
            <h2 className="month-h">{m}</h2>
            <ol className="tt">
              {rs.map((r) => (
                <li key={r.id}>
                  <button type="button" className="tt-row nod" onClick={() => onOpen(r.id)}>
                    <span className="tt-main">
                      <b>{r.company}</b>
                      <span>{r.title}</span>
                    </span>
                    <span className="tt-left">{r.location}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </section>
  );
}
