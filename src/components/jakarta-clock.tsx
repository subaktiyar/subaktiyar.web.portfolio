"use client";
import { useSyncExternalStore } from "react";
import { edge, percent } from "./ruler";

const format = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit" });

function subscribe(update: () => void) {
  const id = setInterval(update, 10_000);
  return () => clearInterval(id);
}

/** Jam sekarang di Jakarta, sebagai penanda di atas Ruler. Kosong sampai browser siap. */
export function JakartaClock() {
  const time = useSyncExternalStore(subscribe, () => format.format(new Date()), () => null);
  if (!time) return null;
  const [h, m] = time.split(":").map(Number);
  const at = (h + m / 60) / 24;
  return (
    <>
      <i className="on" style={{ left: percent(at) }} />
      <span className={`flag${edge(at)}`} style={{ left: percent(at) }}>
        {time} in Jakarta
      </span>
    </>
  );
}
