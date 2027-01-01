"use client";
import { useEffect, useRef, type ReactNode } from "react";

/** Posisi header saat masih di tempatnya dan saat menempel bertemu di titik ini */
const MEET = -31;

/**
 * Header yang hilang saat scroll ke bawah dan muncul lagi saat scroll ke atas.
 * Keadaannya ada di data-peek: kosong = di tempatnya, off = belum muncul, in = tampil, out = baru pergi.
 */
export function PeekHeader({ children }: { children: ReactNode }) {
  const slot = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const place = slot.current!;
    const top = bar.current!;
    let turn = scrollY;

    const set = (state?: "off" | "in" | "out") => {
      if (!state) {
        delete top.dataset.peek;
        place.style.height = "";
        return;
      }
      if (!top.dataset.peek) place.style.height = `${place.offsetHeight}px`;
      top.dataset.peek = state;
    };

    const update = () => {
      const y = scrollY;
      const state = top.dataset.peek;
      const { top: offset, height } = place.getBoundingClientRect();
      if (offset >= MEET) {
        if (state) set();
        turn = y;
        return;
      }
      if (!state) {
        if (offset < -height) set("off");
        turn = y;
      } else if (state === "in") {
        turn = Math.min(turn, y);
        if (y - turn > 6 && !top.querySelector(":focus-visible")) {
          set("out");
          turn = y;
        }
      } else {
        turn = Math.max(turn, y);
        if (turn - y > 10) {
          set("in");
          turn = y;
        }
      }
      const room = document.documentElement.scrollHeight - innerHeight;
      top.style.setProperty("--read", Math.min(1, Math.max(0, y / room)).toFixed(4));
    };

    const focus = (e: FocusEvent) => {
      if (top.dataset.peek && (e.target as Element).matches(":focus-visible")) set("in");
    };

    update();
    addEventListener("scroll", update, { passive: true });
    top.addEventListener("focusin", focus);
    return () => {
      removeEventListener("scroll", update);
      top.removeEventListener("focusin", focus);
    };
  }, []);

  return (
    <div className="slot" ref={slot}>
      <div className="top" ref={bar}>
        <header className="col">{children}</header>
        <div className="read" aria-hidden="true" />
      </div>
    </div>
  );
}
