import { useMemo, useState } from "react";
import { daysLeft, effectiveStatus, fitScore } from "@staj/shared";
import { Board } from "./components/Board.tsx";
import { CalendarView } from "./components/CalendarView.tsx";
import { DetailDrawer } from "./components/DetailDrawer.tsx";
import { DigestView } from "./components/DigestView.tsx";
import { Hero } from "./components/Hero.tsx";
import { ProfileView } from "./components/ProfileView.tsx";
import { TopBar } from "./components/TopBar.tsx";
import { Tracker } from "./components/Tracker.tsx";
import { ROUTES } from "./lib/routes.ts";
import { DEFAULT_PROFILE, useData, useHashRoute, useLocal, useMarks } from "./lib/store.ts";
import type { Row } from "./types.ts";

export function App() {
  const load = useData();
  const [route, go] = useHashRoute("pano");
  const [profile, setProfile] = useLocal("staj-radari:profile", DEFAULT_PROFILE);
  const { marks, update } = useMarks();
  const [openId, setOpenId] = useState<string | null>(null);
  const today = useMemo(() => new Date(), []);

  const rows: Row[] = useMemo(() => {
    if (load.state !== "ready") return [];
    return load.data.listings.map((l) => ({
      ...l,
      eff: effectiveStatus(l, today),
      days: daysLeft(l.deadline, today),
      fit: fitScore(l, profile),
    }));
  }, [load, profile, today]);

  const open = rows.find((r) => r.id === openId) ?? null;
  const active = ROUTES.some((r) => r.id === route) ? route : "pano";

  return (
    <>
      <TopBar route={active} go={go} generatedAt={load.state === "ready" ? load.data.generatedAt : null} />
      {load.state === "loading" && <p className="wrap empty">İlanlar yükleniyor…</p>}
      {load.state === "error" && (
        <p className="wrap empty">
          İlan dosyası okunamadı ({load.message}). Yerelde çalıştırıyorsan <code>npm run dev</code> ile aç.
        </p>
      )}
      {load.state === "ready" && (
        <main>
          {active === "pano" && (
            <>
              <Hero rows={rows} onOpen={setOpenId} />
              <Board rows={rows} marks={marks} update={update} onOpen={setOpenId} />
            </>
          )}
          {active === "takvim" && <CalendarView rows={rows} onOpen={setOpenId} />}
          {active === "basvurular" && <Tracker rows={rows} marks={marks} update={update} onOpen={setOpenId} />}
          {active === "ozet" && <DigestView listings={load.data.listings} />}
          {active === "profil" && <ProfileView profile={profile} setProfile={setProfile} rows={rows} />}
        </main>
      )}
      <footer className="foot">
        <div className="wrap foot-in">
          <p>
            <b>Staj Radarı</b> ilanları LinkedIn, Kariyer.net, Youthall, Toptalent, anbean, Coderspace, Techcareer, Indeed, Kariyer
            Kapısı, teknoparklar ve şirket kariyer sayfalarından toplar. Başvurmadan önce son tarihi ilanın kendi sayfasından teyit et.
          </p>
          <p>Kaydettiklerin, başvuru durumların ve profilin sadece bu tarayıcıda saklanır.</p>
        </div>
      </footer>
      {open && <DetailDrawer row={open} mark={marks[open.id]} update={update} onClose={() => setOpenId(null)} />}
    </>
  );
}
