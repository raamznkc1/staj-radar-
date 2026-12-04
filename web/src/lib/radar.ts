import { SECTOR_ORDER } from "./sector.ts";

export const HORIZON = 60; // gün
export const R_MIN = 26;
export const R_MAX = 168;
/** Son tarihi olmayan ilanlar en dıştaki halkada durur. */
export const R_OUTER = 186;

/** Kalan gün → merkeze uzaklık. Karekök, yakın tarihleri (en önemlileri) daha geniş alana yayar. */
export function radiusFor(days: number): number {
  const d = Math.min(Math.max(days, 0), HORIZON);
  return R_MIN + Math.sqrt(d / HORIZON) * (R_MAX - R_MIN);
}

/** Kimlikten 0–1 arası sabit bir sayı; aynı ilan her açılışta aynı yerde görünsün diye. */
export function hash01(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0) / 4294967295;
}

export interface BlipInput {
  id: string;
  sector: string;
  days: number | null;
}

export interface Blip {
  id: string;
  /** Saat yönünde, tepeden derece (0–360). */
  angle: number;
  r: number;
  x: number;
  y: number;
  /** Son tarihi belli değil: dış halkada. */
  undated: boolean;
}

/** Her sektöre radarda bir dilim düşer; ilan dilim içinde kimliğine göre sabit bir açıya oturur. */
export function placeBlips(items: BlipInput[], cx = 200, cy = 200): Blip[] {
  const slice = 360 / SECTOR_ORDER.length;
  return items
    .filter((i) => i.days === null || (i.days >= 0 && i.days <= HORIZON))
    .map((i) => {
      const idx = Math.max(0, SECTOR_ORDER.indexOf(i.sector));
      const angle = (idx + 0.12 + hash01(i.id) * 0.76) * slice;
      const undated = i.days === null;
      // Tarihsizler dış halkada üst üste binmesin diye halkanın biraz içine/dışına dağıtılır.
      const r = undated ? R_OUTER - 6 + hash01(`${i.id}#r`) * 12 : radiusFor(i.days!);
      const rad = (angle * Math.PI) / 180;
      return { id: i.id, angle, r, x: cx + r * Math.sin(rad), y: cy - r * Math.cos(rad), undated };
    });
}
