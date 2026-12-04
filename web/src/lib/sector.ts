import { SECTORS, type Sector } from "@staj/shared";
import type { CSSProperties } from "react";

/** Her sektörün renk tonu (HSL hue). Radar, kartlar ve filtreler aynı rengi kullanır. */
const HUES: Record<Sector, number> = {
  "Yazılım / teknoloji": 210,
  "Veri / yapay zekâ": 265,
  "Savunma sanayii": 150,
  Oyun: 300,
  "Finans teknolojisi": 45,
  Telekom: 190,
  "E-ticaret": 25,
  "Otomotiv / üretim": 0,
  Enerji: 60,
  Danışmanlık: 235,
  "FMCG / perakende": 335,
  "Havacılık / lojistik": 175,
  "Sağlık / ilaç": 125,
  "Medya / iletişim": 15,
  "STK / sosyal": 95,
  "Araştırma / kamu": 280,
  Diğer: 0,
};

export function sectorHue(s: string): number {
  return HUES[s as Sector] ?? 0;
}

/** "Diğer" ve bilinmeyen sektörler gri görünür. */
export function sectorStyle(s: string): CSSProperties {
  const known = s in HUES && s !== "Diğer";
  return { "--h": sectorHue(s), "--s": known ? "72%" : "0%" } as CSSProperties;
}

export const SECTOR_ORDER: readonly string[] = SECTORS;
