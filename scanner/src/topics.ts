const HALF_DAY = 12 * 3_600_000;

/**
 * Her taramada konuların bir dilimini sırayla seçer: 12 saatlik her dilimde bir sonraki n konu.
 * Böylece tarama başına maliyet sabit kalır, ama bütün konular dönüşümlü olarak taranır.
 */
export function pickTopics<T>(topics: T[], n: number, now: Date): T[] {
  if (n >= topics.length) return [...topics];
  const slot = Math.floor(now.getTime() / HALF_DAY);
  const start = (slot * n) % topics.length;
  return Array.from({ length: n }, (_, i) => topics[(start + i) % topics.length]);
}
