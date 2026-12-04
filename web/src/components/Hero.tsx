import { useMemo } from "react";
import { HORIZON } from "../lib/radar.ts";
import { sectorStyle } from "../lib/sector.ts";
import { useCountUp } from "../lib/useCountUp.ts";
import type { Row } from "../types.ts";
import { Radar } from "./Radar.tsx";

/** Üst bölüm: başlık, ana sayılar, radar ve önümüzdeki 60 günün son tarih çizelgesi. */
export function Hero({ rows, onOpen }: { rows: Row[]; onOpen: (id: string) => void }) {
  const live = rows.filter((r) => r.eff !== "kapandi" && r.eff !== "dikkat");
  const open = live.filter((r) => r.eff === "acik");
  const urgent = live.filter((r) => r.days !== null && r.days >= 0 && r.days <= 14);
  const soon = live.filter((r) => r.eff === "yakinda");
  const fit = live.filter((r) => r.fit.score >= 70 && r.fit.blockers.length === 0);
  const next = [...urgent].sort((a, b) => (a.days ?? 0) - (b.days ?? 0))[0];

  const cityCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of live) for (const c of r.cities) m.set(c, (m.get(c) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  }, [live]);
  const sectors = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of live) m.set(r.sector, (m.get(r.sector) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [live]);

  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="live-dot" aria-hidden="true" /> Canlı · günde iki kez taranıyor
            </p>
            <h1 className="n">
              Türkiye'deki stajlar,
              <br />
              <span className="grad">tek radarda.</span>
            </h1>
            <p className="lede">
              <b>{live.length}</b> ilan izleniyor. Merkeze yaklaşan nokta, son tarihi yaklaşan ilan demek. Noktaya tıkla, ilanı aç.
            </p>
            <div className="kpis">
              <Kpi n={open.length} label="başvuruya açık" />
              <Kpi n={urgent.length} label="14 gün içinde kapanıyor" hot />
              <Kpi n={soon.length} label="yakında açılacak" />
              <Kpi n={fit.length} label="sana çok uygun" />
            </div>
            {next && (
              <button type="button" className="next-up" onClick={() => onOpen(next.id)}>
                <span className="next-k">Sıradaki son tarih</span>
                <span className="next-v">
                  <b>{next.company}</b> · {next.title}
                </span>
                <span className="next-d n">{next.days === 0 ? "bugün" : `${next.days} gün`}</span>
              </button>
            )}
            <ul className="city-pills" aria-label="Şehre göre ilan sayısı">
              {cityCounts.map(([c, n]) => (
                <li key={c}>
                  {c} <b className="n">{n}</b>
                </li>
              ))}
            </ul>
          </div>
          <div className="hero-radar">
            <Radar rows={live} onOpen={onOpen} />
            <p className="rd-key">
              Merkez = bugün · <b>kırmızı halka = 14 gün</b> · dış halka = tarihi henüz belli değil
            </p>
            <ul className="legend" aria-label="Sektör renkleri">
              {sectors.map(([s, n]) => (
                <li key={s} style={sectorStyle(s)}>
                  <i aria-hidden="true" />
                  {s} <span>{n}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <Runway rows={live} onOpen={onOpen} />
    </>
  );
}

function Kpi({ n, label, hot }: { n: number; label: string; hot?: boolean }) {
  const shown = useCountUp(n);
  return (
    <div className={`kpi ${hot ? "hot" : ""}`}>
      <b className="n">{shown}</b>
      <span>{label}</span>
    </div>
  );
}

/** Önümüzdeki 60 gün: her son tarih bir işaret; çakışmayı önlemek için şeritlere dağıtılır. */
function Runway({ rows, onOpen }: { rows: Row[]; onOpen: (id: string) => void }) {
  const today = new Date();
  const items = rows
    .filter((r) => r.days !== null && r.days >= 0 && r.days <= HORIZON)
    .sort((a, b) => (a.days ?? 0) - (b.days ?? 0));
  const lanes: number[] = [];
  const placed = items.map((r) => {
    const x = ((r.days ?? 0) / HORIZON) * 100;
    let lane = lanes.findIndex((end) => x - end > 14);
    if (lane === -1) {
      lane = lanes.length;
      lanes.push(x);
    } else lanes[lane] = x;
    return { r, x, lane };
  });
  const ticks: { x: number; label: string }[] = [];
  for (let i = 1; i <= HORIZON; i++) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
    if (d.getDate() === 1) ticks.push({ x: (i / HORIZON) * 100, label: d.toLocaleDateString("tr-TR", { month: "long" }) });
  }
  const height = Math.max(2, lanes.length) * 34 + 36;

  return (
    <div className="wrap runway-box">
      <div className="runway-head">
        <h2 className="mini">Önümüzdeki 60 gün</h2>
        <span className="mini mute">{items.length ? `${items.length} son tarih` : "Bu aralıkta son tarih yok"}</span>
      </div>
      <div className="runway" style={{ height }}>
        <div className="rw-axis" />
        <div className="rw-tick today" style={{ left: "0%" }}>
          <span>Bugün</span>
        </div>
        {ticks.map((t) => (
          <div className={`rw-tick ${t.x > 85 ? "end" : ""}`} key={t.label} style={{ left: `${t.x}%` }}>
            <span>{t.label}</span>
          </div>
        ))}
        {placed.map(({ r, x, lane }) => (
          <button
            key={r.id}
            type="button"
            className={`rw-mark ${(r.days ?? 99) <= 14 ? "hot" : ""} ${x > 78 ? "flip" : ""}`}
            style={{ ...sectorStyle(r.sector), left: `${x}%`, top: lane * 34 }}
            onClick={() => onOpen(r.id)}
            title={`${r.company} · ${r.title}`}
          >
            <i />
            <span>
              {r.company} <em className="n">{r.days}g</em>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
