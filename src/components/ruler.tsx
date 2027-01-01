import type { CSSProperties, ReactNode } from "react";
import { RulerHover, type Note } from "./ruler-hover";

const TICKS = 171;
const snap = (p: number) => Math.round(p * (TICKS - 1)) / (TICKS - 1);
export const percent = (p: number) => `${(snap(p) * 100).toFixed(3)}%`;
export const edge = (p: number) => (p > 0.85 ? " end" : p > 0.6 ? " late" : "");

type Props = {
  label: string;
  /** Tinggi garis dalam persen, untuk posisi 0 sampai 1 */
  height: (p: number) => number;
  marks?: number[];
  /** Garis agak tinggi, misalnya awal bulan. Selalu tampil, juga di layar kecil. */
  steps?: number[];
  labels: { at: number; text: string; detail?: string; wideOnly?: boolean }[];
  /** Keterangan garis merah, muncul saat kursor mendekat */
  notes?: Note[];
  flag?: { at: number; text: string };
  children?: ReactNode;
};

/** Deretan garis selebar layar. Artinya ditentukan halaman yang memakainya. */
export function Ruler({ label, height, marks = [], steps = [], labels, notes, flag, children }: Props) {
  const indexes = (list: number[]) => new Set(list.map((m) => Math.round(m * (TICKS - 1))));
  const on = indexes(marks);
  const step = indexes(steps);
  /** Keterangan panjang turun ke baris berikutnya sebelum menyentuh label di kanannya */
  const room = (at: number) => {
    const next = Math.min(...labels.map((l) => l.at).filter((other) => other > at));
    return Number.isFinite(next) ? `calc(${percent(next - at)} - 12px)` : undefined;
  };
  return (
    <div className="ruler" role="img" aria-label={label}>
      {Array.from({ length: TICKS }, (_, i) => {
        const p = i / (TICKS - 1);
        return (
          <i
            key={i}
            className={on.has(i) ? "on" : step.has(i) ? "step" : undefined}
            style={
              {
                left: percent(p),
                "--h": on.has(i) ? undefined : `${(step.has(i) ? 34 : height(p)).toFixed(2)}%`,
                animationDelay: `${i * 3}ms`,
              } as CSSProperties
            }
          />
        );
      })}
      {labels.map((l) => (
        <span key={l.text} className={`below${edge(l.at)}${l.wideOnly ? " wide" : ""}`} style={{ left: percent(l.at), maxWidth: l.detail && room(l.at) }}>
          {l.text}
          {l.detail && (
            <span className="wide" style={{ position: "static" }}>
              <br />
              {l.detail}
            </span>
          )}
        </span>
      ))}
      {flag && (
        <span className={`flag${edge(flag.at)}`} style={{ left: percent(flag.at) }}>
          {flag.text}
        </span>
      )}
      {children}
      <RulerHover notes={notes} />
    </div>
  );
}
