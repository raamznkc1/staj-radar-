import { ROUTES } from "../lib/routes.ts";
import { fmtDateTime } from "../lib/format.ts";

export function TopBar({ route, go, generatedAt }: { route: string; go: (r: string) => void; generatedAt: string | null }) {
  const when = fmtDateTime(generatedAt);
  return (
    <header className="top">
      <div className="wrap top-in">
        <a className="brand" href="#pano" aria-label="Staj Radarı ana sayfa">
          <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
            <circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" strokeOpacity=".35" strokeWidth="2" />
            <circle cx="16" cy="16" r="8" fill="none" stroke="var(--red)" strokeWidth="2.5" />
            <path d="M16 16 L27 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="sweep" />
            <circle cx="16" cy="16" r="2.6" fill="currentColor" />
          </svg>
          <span className="n">Staj Radarı</span>
        </a>
        <nav className="tabs" aria-label="Bölümler">
          {ROUTES.map((r) => (
            <button
              key={r.id}
              type="button"
              className="tab"
              aria-current={route === r.id ? "page" : undefined}
              onClick={() => go(r.id)}
            >
              {r.label}
            </button>
          ))}
        </nav>
        {when && <span className="scan-time">Son tarama {when}</span>}
      </div>
    </header>
  );
}
