import { useEffect, useState } from "react";

/** Sayıyı 0'dan hedefe kısa bir animasyonla çıkarır; "hareketi azalt" açıksa doğrudan gösterir. */
export function useCountUp(target: number, ms = 900): number {
  const [n, setN] = useState(target);
  useEffect(() => {
    if (typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setN(target);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / ms);
      setN(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return n;
}
