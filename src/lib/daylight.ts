// Perkiraan matahari terbit dan terbenam di Jakarta, dalam jam
export const SUNRISE = 5.7;
export const SUNSET = 18.2;

export type Phase = "dawn" | "day" | "dusk" | "night";

export function phaseAt(hour: number): Phase {
  if (hour < SUNRISE - 0.7 || hour >= SUNSET + 0.3) return "night";
  if (hour < SUNRISE + 2.3) return "dawn";
  return hour < SUNSET - 2.2 ? "day" : "dusk";
}

/** Letak matahari atau bulan: across 0 (terbit) sampai 1 (terbenam), high 0 (ufuk) sampai 1 (puncak) */
export function orbitAt(hour: number) {
  const night = phaseAt(hour) === "night";
  const start = night ? SUNSET + 0.3 : SUNRISE - 0.7;
  const length = (night ? SUNRISE - 0.7 + 24 : SUNSET + 0.3) - start;
  const across = ((hour - start + 24) % 24) / length;
  return { body: night ? "moon" : "sun", across, high: 1 - Math.abs(2 * across - 1) };
}
