import { useMemo, useState } from "react";
import { R_MAX, R_OUTER, placeBlips, radiusFor } from "../lib/radar.ts";
import { sectorStyle } from "../lib/sector.ts";
import type { Row } from "../types.ts";

const SWEEP_S = 6; // tarama ışınının bir turu (saniye)
const RINGS = [7, 14, 30, 60];
/** Işının arkasındaki 45 derecelik iz (tepeden saat yönünün tersine). */
const TRAIL_END = { x: 200 - R_OUTER * Math.SQRT1_2, y: 200 - R_OUTER * Math.SQRT1_2 };
const TRAIL = `M200 200 L200 ${200 - R_OUTER} A${R_OUTER} ${R_OUTER} 0 0 0 ${TRAIL_END.x} ${TRAIL_END.y} Z`;

/**
 * Radar ekranı: her ilan bir nokta. Merkeze uzaklık = kalan gün, açı = sektör.
 * Işın bir noktanın üstünden geçerken nokta parlar (gecikme açıdan hesaplanır).
 */
export function Radar({ rows, onOpen }: { rows: Row[]; onOpen: (id: string) => void }) {
  const [hover, setHover] = useState<string | null>(null);
  const byId = useMemo(() => new Map(rows.map((r) => [r.id, r])), [rows]);
  const blips = useMemo(
    () => placeBlips(rows.map((r) => ({ id: r.id, sector: r.sector, days: r.eff === "yakinda" ? null : r.days }))),
    [rows],
  );
  const shown = hover ? byId.get(hover) : null;
  const shownBlip = hover ? blips.find((b) => b.id === hover) : null;

  return (
    <figure className="radar" aria-label="Son tarih radarı">
      <svg viewBox="0 0 400 400" role="group">
        <defs>
          <radialGradient id="rg-bg">
            <stop offset="0%" stopColor="#1d1d1d" />
            <stop offset="100%" stopColor="#0d0d0d" />
          </radialGradient>
          <linearGradient id="rg-sweep" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--red)" stopOpacity="0" />
            <stop offset="100%" stopColor="var(--red)" stopOpacity=".55" />
          </linearGradient>
        </defs>
        <circle cx="200" cy="200" r={R_OUTER + 10} fill="url(#rg-bg)" />
        {/* Dış halka: son tarihi belli olmayanlar */}
        <circle cx="200" cy="200" r={R_OUTER} className="rd-ring outer" />
        {RINGS.map((d) => (
          <g key={d}>
            <circle cx="200" cy="200" r={radiusFor(d)} className={`rd-ring ${d === 14 ? "hot" : ""}`} />
            <text x="204" y={200 - radiusFor(d) + 12} className="rd-label">
              {d}g
            </text>
          </g>
        ))}
        <line x1="200" y1={200 - R_MAX} x2="200" y2={200 + R_MAX} className="rd-axis" />
        <line x1={200 - R_MAX} y1="200" x2={200 + R_MAX} y2="200" className="rd-axis" />

        {/* Tarama ışını: tepeden saat yönünde döner, arkasında kırmızı bir iz bırakır */}
        <g className="rd-sweep" style={{ animationDuration: `${SWEEP_S}s` }}>
          <path d={TRAIL} fill="url(#rg-sweep)" />
          <line x1="200" y1="200" x2="200" y2={200 - R_OUTER} className="rd-beam" />
        </g>

        {blips.map((b) => {
          const r = byId.get(b.id)!;
          const urgent = !b.undated && (r.days ?? 99) <= 14;
          return (
            <g
              key={b.id}
              className={`rd-blip ${urgent ? "hot" : ""} ${b.undated ? "undated" : ""} ${hover === b.id ? "on" : ""}`}
              style={sectorStyle(r.sector)}
              transform={`translate(${b.x} ${b.y})`}
              tabIndex={0}
              role="button"
              aria-label={`${r.company}, ${r.title}${r.days !== null && !b.undated ? `, ${r.days} gün kaldı` : ""}`}
              onClick={() => onOpen(b.id)}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onOpen(b.id))}
              onMouseEnter={() => setHover(b.id)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(b.id)}
              onBlur={() => setHover(null)}
            >
              <circle r="11" className="rd-hit" />
              <circle r={urgent ? 6 : 4.5} className="rd-dot" />
              <circle r={urgent ? 6 : 4.5} className="rd-ping" style={{ animationDelay: `${(b.angle / 360) * SWEEP_S}s`, animationDuration: `${SWEEP_S}s` }} />
            </g>
          );
        })}
        <circle cx="200" cy="200" r="4" fill="var(--red)" />
      </svg>
      {shown && shownBlip && (
        <figcaption
          className="rd-tip"
          style={{ left: `${(shownBlip.x / 400) * 100}%`, top: `${(shownBlip.y / 400) * 100}%` }}
        >
          <b>{shown.company}</b>
          <span>{shown.title}</span>
          <em className="n">
            {shown.eff === "yakinda" ? `Açılış: ${shown.opens ?? "yakında"}` : shown.days !== null ? `${shown.days} gün kaldı` : "Son tarih yok"}
          </em>
        </figcaption>
      )}
    </figure>
  );
}
