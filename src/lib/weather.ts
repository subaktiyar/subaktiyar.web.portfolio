import "server-only";
import { cacheLife } from "next/cache";
import { placeOf } from "./places";
import type { Weather } from "./weather-kind";

const MINUTE = 60;

/** Arti kode cuaca WMO yang dipakai Open-Meteo */
function describe(code: number): Omit<Weather, "temperature"> {
  if (code >= 95) return { kind: "storm", text: "thunderstorm" };
  if (code >= 85 || (code >= 71 && code <= 77)) return { kind: "cloudy", text: "snow" };
  if (code === 65 || code === 67 || code === 82) return { kind: "rain", text: "heavy rain" };
  if (code === 63 || code === 81) return { kind: "rain", text: "rain" };
  if (code >= 61) return { kind: "rain", text: "light rain" };
  if (code >= 51) return { kind: "rain", text: "drizzle" };
  if (code >= 45) return { kind: "cloudy", text: "foggy" };
  if (code === 3) return { kind: "cloudy", text: "cloudy" };
  return { kind: "clear", text: code === 2 ? "partly cloudy" : "clear" };
}

/** Bertanya ke Open-Meteo, gratis tanpa kunci. null bila layanannya tidak menjawab. */
export async function readWeather(city: string): Promise<Weather | null> {
  const { lat, lon } = placeOf(city);
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=weather_code,temperature_2m`;
    const response = await fetch(url, { signal: AbortSignal.timeout(3000) });
    if (!response.ok) return null;
    const { weather_code: code, temperature_2m: temperature } = (await response.json()).current ?? {};
    if (typeof code !== "number" || typeof temperature !== "number") return null;
    return { ...describe(code), temperature: Math.round(temperature) };
  } catch {
    return null;
  }
}

/** Cuaca sekarang, disimpan 30 menit. Bila gagal, dicoba lagi setelah 5 menit. */
export async function getWeather(city: string) {
  "use cache";
  const weather = await readWeather(city);
  cacheLife(
    weather
      ? { stale: 5 * MINUTE, revalidate: 30 * MINUTE, expire: 60 * MINUTE }
      : { stale: 5 * MINUTE, revalidate: 5 * MINUTE, expire: 10 * MINUTE },
  );
  return weather;
}
