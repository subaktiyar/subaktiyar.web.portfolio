"use client";
import { useSyncExternalStore } from "react";
import { Icon } from "./icon";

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
  const label = dark ? "Switch to light theme" : "Switch to dark theme";
  // Kedua ikon dirender dan dipilih lewat CSS, supaya ikon tidak berkedip saat halaman dibuka
  return (
    <button type="button" className="theme" onClick={toggle} aria-label={label} title={label}>
      <Icon name="moon" className="to-dark" />
      <Icon name="sun" className="to-light" />
    </button>
  );
}
