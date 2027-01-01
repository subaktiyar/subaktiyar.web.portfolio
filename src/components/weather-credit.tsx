"use client";
import { useWeather } from "./use-weather";

/** Sumber data cuaca, wajib dicantumkan. Hanya tampil bila datanya dipakai. */
export function WeatherCredit() {
  return useWeather() ? (
    <p className="credit">
      Weather by <a href="https://open-meteo.com/">Open-Meteo</a>
    </p>
  ) : null;
}
