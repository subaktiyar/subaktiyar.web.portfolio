"use client";
import { useState } from "react";

export function ResumeActions({ markdown }: { markdown: string }) {
  const [label, setLabel] = useState("Copy as Markdown");
  async function copy() {
    try {
      await navigator.clipboard.writeText(markdown);
      setLabel("Copied");
    } catch {
      setLabel("Copy failed");
    }
    setTimeout(() => setLabel("Copy as Markdown"), 2000);
  }
  return (
    <p className="get">
      <a href="/resume.pdf">Download PDF</a>
      <button type="button" onClick={() => window.print()}>
        Print
      </button>
      <button type="button" onClick={copy} aria-live="polite">
        {label}
      </button>
    </p>
  );
}
