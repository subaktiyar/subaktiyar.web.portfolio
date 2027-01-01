"use client";
import type { CSSProperties } from "react";
import { orbitAt, phaseAt, type Sun } from "@/lib/daylight";
import { useLocalTime } from "./clock";
import { useWeather } from "./use-weather";

/** Acak tetapi tetap, supaya bintang tidak berpindah setiap kali halaman dibuka */
function scatter(n: number) {
  const v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return (v - Math.floor(v)) * 100;
}

const stars = Array.from({ length: 110 }, (_, i) => ({
  x: scatter(i),
  y: scatter(i + 500),
  r: i % 9 === 0 ? 1.8 : i % 3 === 0 ? 1.3 : 0.9,
}));

const Cloud = () => (
  <svg className="cloud" viewBox="0 0 112 52">
    <path d="M20 50a16 16 0 0 1 2-32 24 24 0 0 1 46-6 18 18 0 0 1 28 14 13 13 0 0 1-2 24z" />
  </svg>
);

/** Langit di sekeliling halaman, mengikuti waktu dan cuaca di kota pemilik. Kosong sampai keduanya diketahui. */
export function Sky({ timeZone, sun }: { timeZone: string; sun: Sun }) {
  const time = useLocalTime(timeZone);
  const weather = useWeather();
  if (!time || weather === undefined) return null;
  const phase = phaseAt(time.hour, sun);
  const orbit = orbitAt(time.hour, sun);
  const kind = weather?.kind ?? "clear"; // tanpa data cuaca, langitnya cerah
  const wet = kind === "rain" || kind === "storm";
  const style = { "--across": orbit.across.toFixed(3), "--high": orbit.high.toFixed(3) } as CSSProperties;
  // key membuat langit baru muncul perlahan saat waktu atau cuacanya berganti
  return (
    <div key={`${phase} ${kind}`} className={`sky ${phase} ${kind}`} style={style} aria-hidden="true">
      {phase === "night" && !wet && (
        <svg className="stars">
          {stars.map((s, i) => (
            <circle key={i} cx={`${s.x.toFixed(1)}%`} cy={`${s.y.toFixed(1)}%`} r={s.r} className={i % 4 ? undefined : "twinkle"} style={{ animationDelay: `${i % 5}s` }} />
          ))}
        </svg>
      )}
      {!wet && <div className={`orb ${orbit.body} ${orbit.across < 0.5 ? "rising" : "setting"}`} />}
      {(phase !== "night" || kind !== "clear") && (
        <div>
          {Array.from({ length: kind === "clear" ? 3 : 7 }, (_, i) => (
            <Cloud key={i} />
          ))}
        </div>
      )}
      {wet && <div className="drops" />}
      {kind === "storm" && (
        <svg className="bolt" viewBox="0 0 36 78">
          <path d="M14 0 0 40h14L4 78l32-50H20L30 0z" />
        </svg>
      )}
    </div>
  );
}
