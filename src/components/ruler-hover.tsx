"use client";
import { useEffect, useRef } from "react";

export type Note = { at: number; text: string };

const REACH = 72; // jarak garis yang ikut terangkat, dalam px
const LIFT = 18;
const NEAR = 20; // jarak kursor ke garis merah supaya catatannya muncul

/** Mengangkat garis di dekat kursor dan menampilkan catatan garis merah terdekat. Semua isi catatan juga ada di halaman. */
export function RulerHover({ notes = [] }: { notes?: Note[] }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const note = ref.current;
    const ruler = note?.parentElement;
    if (!note || !ruler) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let timer = 0;

    function show(x: number | null) {
      const width = ruler!.clientWidth;
      for (const tick of ruler!.querySelectorAll<HTMLElement>("i:not(.on)")) {
        const gap = x === null ? REACH : Math.abs(tick.offsetLeft + 1 - x);
        if (gap < REACH && !calm.matches) tick.style.setProperty("--up", `${(LIFT * Math.cos((gap / REACH) * (Math.PI / 2)) ** 2).toFixed(1)}px`);
        else tick.style.removeProperty("--up");
      }
      const near =
        x === null ? [] : notes.filter((n) => Math.abs(n.at * width - x) < NEAR).sort((a, b) => Math.abs(a.at * width - x) - Math.abs(b.at * width - x));
      note!.hidden = !near.length;
      if (!near.length) return;
      note!.textContent = near[0].text;
      note!.style.left = `${Math.max(0, Math.min(near[0].at * width, width - note!.offsetWidth))}px`;
    }
    function move(e: PointerEvent) {
      const x = e.clientX - ruler!.getBoundingClientRect().left;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => show(x));
      clearTimeout(timer);
      // Di layar sentuh tidak ada kursor yang pergi, jadi catatan hilang sendiri
      if (e.pointerType !== "mouse") timer = window.setTimeout(() => show(null), 2500);
    }
    function leave(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      cancelAnimationFrame(frame);
      show(null);
    }
    ruler.addEventListener("pointerdown", move);
    ruler.addEventListener("pointermove", move);
    ruler.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      ruler.removeEventListener("pointerdown", move);
      ruler.removeEventListener("pointermove", move);
      ruler.removeEventListener("pointerleave", leave);
    };
  }, [notes]);

  return <span ref={ref} className="flag note" hidden />;
}
