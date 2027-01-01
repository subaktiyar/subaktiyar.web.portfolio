"use client";
import { useSyncExternalStore } from "react";

function subscribe(update: () => void) {
  const observer = new MutationObserver(update);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

export function ThemeToggle() {
  const dark = useSyncExternalStore(subscribe, () => document.documentElement.dataset.theme === "dark", () => false);
  function toggle() {
    const theme = dark ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.theme = theme;
    } catch {
      // penyimpanan diblokir: tema tetap berganti untuk halaman ini
    }
  }
  return (
    <button type="button" onClick={toggle}>
      {dark ? "Light theme" : "Dark theme"}
    </button>
  );
}
