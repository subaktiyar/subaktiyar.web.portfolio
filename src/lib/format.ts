export const period = (start: number, end: number | null, open = "now") =>
  end === start ? `${start}` : `${start} – ${end ?? open}`;

const monthYear = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });
/** "Mar 2025", atau "Mar 2025 – Mar 2028" bila ada masa berlaku */
export const monthRange = (from: Date, to: Date | null) =>
  [from, to].flatMap((d) => (d ? monthYear.format(d).replace("Sept", "Sep") : [])).join(" – ");
/** Nilai untuk <input type="month"> */
export const isoMonth = (d: Date) => d.toISOString().slice(0, 7);

// Kolom DATE dibaca sebagai tengah malam UTC
const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
export const shortDate = (d: Date) => day.format(d).replace("Sept", "Sep");
export const isoDate = (d: Date) => d.toISOString().slice(0, 10);

const longDay = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
export const longDate = (d: Date) => longDay.format(d);

/** Tanggal hari ini di Jakarta, dalam bentuk yang sama dengan kolom DATE */
export const jakartaToday = () =>
  new Date(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", dateStyle: "short" }).format(new Date()));

/** Masih berlaku sampai akhir bulan kedaluwarsanya */
export const isExpired = (expiresOn: Date | null) => expiresOn !== null && isoMonth(expiresOn) < isoMonth(jakartaToday());

/** Baris kosong memisahkan paragraf */
export const paragraphs = (text: string) => text.split(/\n\s*\n/).filter((p) => p.trim());

/** Alamat situs, untuk link berbagi dan sitemap */
export const siteUrl = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
