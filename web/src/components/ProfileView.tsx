import { useState } from "react";
import { DEPARTMENTS, type Department, type Profile } from "@staj/shared";
import type { Row } from "../types.ts";

const CITY_OPTIONS = ["İzmir", "İstanbul", "Ankara", "Kocaeli", "Bursa", "Eskişehir", "Antalya", "Gaziantep", "Konya"];

/** Uyum puanı bu profile göre hesaplanır. Tarayıcıda saklanır. */
export function ProfileView({
  profile,
  setProfile,
  rows,
}: {
  profile: Profile;
  setProfile: (p: Profile) => void;
  rows: Row[];
}) {
  const [skill, setSkill] = useState("");
  const set = (patch: Partial<Profile>) => setProfile({ ...profile, ...patch });
  const good = rows.filter((r) => r.eff !== "kapandi" && r.eff !== "dikkat" && r.fit.score >= 70 && !r.fit.blockers.length);
  const addSkill = () => {
    const s = skill.trim().toLocaleLowerCase("tr");
    if (s && !profile.skills.includes(s)) set({ skills: [...profile.skills, s] });
    setSkill("");
  };

  return (
    <section className="wrap profile">
      <div className="page-head">
        <h1 className="n page-title">Profilim</h1>
        <p className="mute">
          Uyum puanı bu bilgilere göre hesaplanır. Şu an <b>{good.length}</b> ilan sana çok uygun görünüyor.
        </p>
      </div>
      <form className="pform" onSubmit={(e) => e.preventDefault()}>
        <label className="field" htmlFor="dept">
          <span>Bölüm</span>
          <select id="dept" value={profile.department} onChange={(e) => set({ department: e.target.value as Department })}>
            {DEPARTMENTS.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </label>
        <fieldset className="field">
          <legend>Sınıf</legend>
          <div className="seg">
            {[1, 2, 3, 4, 5].map((c) => (
              <button key={c} type="button" aria-pressed={profile.classYear === c} onClick={() => set({ classYear: c })}>
                {c === 5 ? "Mezun / YL" : `${c}. sınıf`}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset className="field">
          <legend>Tercih ettiğim şehirler (boşsa her yer)</legend>
          <div className="seg wrap-seg">
            {CITY_OPTIONS.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={profile.cities.includes(c)}
                onClick={() =>
                  set({ cities: profile.cities.includes(c) ? profile.cities.filter((x) => x !== c) : [...profile.cities, c] })
                }
              >
                {c}
              </button>
            ))}
          </div>
        </fieldset>
        <label className="switch">
          <input type="checkbox" checked={profile.remoteOk} onChange={(e) => set({ remoteOk: e.target.checked })} />
          <span>Uzaktan staj da olur</span>
        </label>
        <fieldset className="field">
          <legend>Bildiğim teknolojiler ve ilgi alanlarım</legend>
          <div className="tags">
            {profile.skills.map((s) => (
              <button
                key={s}
                type="button"
                className="tag removable"
                onClick={() => set({ skills: profile.skills.filter((x) => x !== s) })}
                aria-label={`${s} kaldır`}
              >
                {s} ✕
              </button>
            ))}
          </div>
          <div className="add">
            <input
              id="skill"
              value={skill}
              onChange={(e) => setSkill(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
              placeholder="ör. docker, unity, siber güvenlik"
            />
            <button type="button" className="btn" onClick={addSkill}>
              Ekle
            </button>
          </div>
        </fieldset>
      </form>
    </section>
  );
}
