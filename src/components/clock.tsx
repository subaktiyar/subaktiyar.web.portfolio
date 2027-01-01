"use client";
import { useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { percent } from "./ruler";
import { useWeather } from "./use-weather";

const formats = new Map<string, Intl.DateTimeFormat>();

function timeIn(timeZone: string) {
  let format = formats.get(timeZone);
  if (!format) formats.set(timeZone, (format = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit" })));
  return format.format(new Date());
}

function subscribe(update: () => void) {
  const id = setInterval(update, 10_000);
  return () => clearInterval(id);
}

/** Waktu sekarang di zona waktu itu. Kosong sampai browser siap. */
export function useLocalTime(timeZone: string) {
  const text = useSyncExternalStore(subscribe, () => timeIn(timeZone), () => null);
  if (!text) return null;
  const [h, m] = text.split(":").map(Number);
  return { text, hour: h + m / 60 };
}

/** Keterangan cuaca di belakang jam, misalnya ", light rain, 27°C" */
export function WeatherText() {
  const weather = useWeather();
  return weather && `, ${weather.text}, ${weather.temperature}°C`;
}

/** Jam sekarang, sebagai penanda di atas Ruler. Kosong sampai browser siap. */
export function Clock({ name, timeZone, children }: { name: string; timeZone: string; children?: ReactNode }) {
  const time = useLocalTime(timeZone);
  if (!time) return null;
  const at = time.hour / 24;
  return (
    <>
      <i className="on" style={{ left: percent(at) }} />
      <span className="flag now" style={{ left: percent(at), "--at": at.toFixed(3) } as CSSProperties}>
        {time.text} in {name}
        {children}
      </span>
    </>
  );
}
