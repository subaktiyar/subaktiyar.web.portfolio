import type { Place } from "./places";

/** Jam terbit dan terbenam, misalnya 5.25 untuk 05.15 */
export type Sun = { rise: number; set: number };
export type Phase = "dawn" | "day" | "dusk" | "night";

const rad = Math.PI / 180;

/** Selisih zona waktu dengan UTC, dalam jam */
function utcOffset(timeZone: string, date: Date) {
  const clock = (zone: string) => Date.parse(`${date.toLocaleString("sv-SE", { timeZone: zone })}Z`);
  return (clock(timeZone) - clock("UTC")) / 3_600_000;
}

/** Perhitungan umum dari letak bumi, tepat sampai beberapa menit */
export function sunTimes({ lat, lon, timeZone }: Place, date: Date): Sun {
  const day = (date.getTime() - Date.UTC(date.getUTCFullYear(), 0, 0)) / 86_400_000;
  const b = ((360 * (day - 81)) / 364) * rad;
  const drift = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b); // menit
  const tilt = 23.44 * Math.sin(((360 * (284 + day)) / 365) * rad) * rad;
  const half = Math.acos((Math.sin(-0.833 * rad) - Math.sin(lat * rad) * Math.sin(tilt)) / (Math.cos(lat * rad) * Math.cos(tilt))) / rad / 15;
  const noon = 12 + utcOffset(timeZone, date) - lon / 15 - drift / 60;
  return { rise: noon - half, set: noon + half };
}

export function phaseAt(hour: number, sun: Sun): Phase {
  if (hour < sun.rise - 0.7 || hour >= sun.set + 0.3) return "night";
  if (hour < sun.rise + 2.3) return "dawn";
  return hour < sun.set - 2.2 ? "day" : "dusk";
}

/** Letak matahari atau bulan: across 0 (terbit) sampai 1 (terbenam), high 0 (ufuk) sampai 1 (puncak) */
export function orbitAt(hour: number, sun: Sun) {
  const night = phaseAt(hour, sun) === "night";
  const start = night ? sun.set + 0.3 : sun.rise - 0.7;
  const length = (night ? sun.rise - 0.7 + 24 : sun.set + 0.3) - start;
  const across = ((hour - start + 24) % 24) / length;
  return { body: night ? "moon" : "sun", across, high: 1 - Math.abs(2 * across - 1) };
}
