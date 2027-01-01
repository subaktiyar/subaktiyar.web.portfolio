/**
 * Kota yang bisa dipilih di studio, Profile. Kuncinya disimpan di profile.city dan tampil di resume.
 * Menambah kota cukup satu baris di sini.
 */
export const places = {
  "Jakarta, Indonesia": { name: "Jakarta", lat: -6.2, lon: 106.85, timeZone: "Asia/Jakarta" },
  "Mojokerto, Indonesia": { name: "Mojokerto", lat: -7.47, lon: 112.43, timeZone: "Asia/Jakarta" },
  "Surabaya, Indonesia": { name: "Surabaya", lat: -7.26, lon: 112.75, timeZone: "Asia/Jakarta" },
  "Bandung, Indonesia": { name: "Bandung", lat: -6.92, lon: 107.61, timeZone: "Asia/Jakarta" },
  "Yogyakarta, Indonesia": { name: "Yogyakarta", lat: -7.8, lon: 110.37, timeZone: "Asia/Jakarta" },
} satisfies Record<string, Place>;

export type Place = { name: string; lat: number; lon: number; timeZone: string };
export type City = keyof typeof places;

export const cities = Object.keys(places) as [City, ...City[]];

export const placeOf = (city: string): Place => places[city as City] ?? places["Jakarta, Indonesia"];
