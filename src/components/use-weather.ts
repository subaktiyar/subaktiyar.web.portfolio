"use client";
import { useSyncExternalStore } from "react";
import type { Weather } from "@/lib/weather-kind";

const EVERY = 15 * 60_000;

// Satu data untuk langit, jam, dan footer. undefined = belum tahu, null = tidak tersedia.
let weather: Weather | null | undefined;
let asked = -Infinity;
const listeners = new Set<() => void>();

function set(next: Weather | null) {
  weather = next;
  for (const update of listeners) update();
}

async function ask() {
  if (document.hidden || performance.now() - asked < EVERY) return;
  asked = performance.now();
  // Langit menunggu jawaban pertama paling lama sebentar, lalu tampil cerah dulu
  const wait = setTimeout(() => weather === undefined && set(null), 1500);
  try {
    const response = await fetch("/api/weather", { signal: AbortSignal.timeout(4000) });
    set(response.ok ? await response.json() : null);
  } catch {
    set(null);
  } finally {
    clearTimeout(wait);
  }
}

function subscribe(update: () => void) {
  listeners.add(update);
  void ask();
  const id = setInterval(ask, 60_000);
  document.addEventListener("visibilitychange", ask);
  return () => {
    listeners.delete(update);
    clearInterval(id);
    document.removeEventListener("visibilitychange", ask);
  };
}

/** Cuaca sekarang di kota pemilik situs */
export const useWeather = () => useSyncExternalStore(subscribe, () => weather, () => undefined);
