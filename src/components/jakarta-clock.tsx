"use client";
import { useSyncExternalStore } from "react";
import { edge, percent } from "./ruler";

const format = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit" });

function subscribe(update: () => void) {
  const id = setInterval(update, 10_000);
  return () => clearInterval(id);
}

/** Waktu sekarang di Jakarta. Kosong sampai browser siap. */
export function useJakartaTime() {
  const text = useSyncExternalStore(subscribe, () => format.format(new Date()), () => null);
  if (!text) return null;
  const [h, m] = text.split(":").map(Number);
  return { text, hour: h + m / 60 };
}

/** Jam sekarang di Jakarta, sebagai penanda di atas Ruler. Kosong sampai browser siap. */
export function JakartaClock() {
  const time = useJakartaTime();
  if (!time) return null;
  const at = time.hour / 24;
  return (
    <>
      <i className="on" style={{ left: percent(at) }} />
      <span className={`flag${edge(at)}`} style={{ left: percent(at) }}>
        {time.text} in Jakarta
      </span>
    </>
  );
}
