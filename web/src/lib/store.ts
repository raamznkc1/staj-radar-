import { useEffect, useState } from "react";
import type { DataFile, Profile } from "@staj/shared";

/** localStorage'a bağlı state. Tarayıcı izin vermezse sadece bellekte tutar. */
export function useLocal<T>(key: string, initial: T): [T, (v: T | ((p: T) => T)) => void] {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? { ...initial, ...JSON.parse(raw) } : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* depolama kapalı */
    }
  }, [key, value]);
  return [value, setValue];
}

export const DEFAULT_PROFILE: Profile = {
  department: "Bilgisayar Müh.",
  classYear: 3,
  cities: ["İzmir"],
  remoteOk: true,
  skills: ["python", "java", "javascript", "react", "sql", "yazılım", "ai"],
};

export const STAGES = [
  { id: "kaydedildi", label: "Kaydedilenler" },
  { id: "basvurdum", label: "Başvurdum" },
  { id: "test", label: "Test / ödev" },
  { id: "mulakat", label: "Mülakat" },
  { id: "teklif", label: "Teklif" },
  { id: "red", label: "Olumsuz" },
] as const;
export type Stage = (typeof STAGES)[number]["id"];

export interface Mark {
  stage?: Stage;
  hidden?: boolean;
  note?: string;
  updatedAt?: string;
}
export type Marks = Record<string, Mark>;

export function useMarks() {
  const [marks, setMarks] = useLocal<Marks>("staj-radari:marks", {});
  const update = (id: string, patch: Partial<Mark>) =>
    setMarks((m) => {
      const next = { ...m[id], ...patch, updatedAt: new Date().toISOString() };
      if (!next.stage && !next.hidden && !next.note) {
        const { [id]: _drop, ...rest } = m;
        return rest;
      }
      return { ...m, [id]: next };
    });
  return { marks, update };
}

export type Load = { state: "loading" } | { state: "error"; message: string } | { state: "ready"; data: DataFile };

export function useData(): Load {
  const [load, setLoad] = useState<Load>({ state: "loading" });
  useEffect(() => {
    let alive = true;
    fetch(`./data/listings.json?t=${Date.now()}`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json() as Promise<DataFile>;
      })
      .then((data) => alive && setLoad({ state: "ready", data }))
      .catch((e) => alive && setLoad({ state: "error", message: String(e) }));
    return () => {
      alive = false;
    };
  }, []);
  return load;
}

export function useHashRoute(defaultRoute: string): [string, (r: string) => void] {
  const read = () => location.hash.replace(/^#/, "") || defaultRoute;
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const on = () => setRoute(read());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  });
  return [route, (r) => (location.hash = r)];
}
