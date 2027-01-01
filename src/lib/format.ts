export const period = (start: number, end: number | null, open = "now") =>
  end === start ? `${start}` : `${start} – ${end ?? open}`;

// Kolom DATE dibaca sebagai tengah malam UTC
const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
export const shortDate = (d: Date) => day.format(d).replace("Sept", "Sep");
export const isoDate = (d: Date) => d.toISOString().slice(0, 10);

const longDay = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
export const longDate = (d: Date) => longDay.format(d);

/** Tanggal hari ini di Jakarta, dalam bentuk yang sama dengan kolom DATE */
export const jakartaToday = () =>
  new Date(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", dateStyle: "short" }).format(new Date()));

/** Baris kosong memisahkan paragraf */
export const paragraphs = (text: string) => text.split(/\n\s*\n/).filter((p) => p.trim());

/** Alamat situs, untuk link berbagi dan sitemap */
export const siteUrl = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
