import assert from "node:assert/strict";
import { test } from "node:test";
import { orbitAt, phaseAt, sunTimes, type Sun } from "@/lib/daylight";
import { cities, placeOf, places } from "@/lib/places";

const clock = (time: string) => Number(time.slice(0, 2)) + Number(time.slice(3)) / 60;
const sun: Sun = { rise: 6, set: 18 };

test("jam terbit dan terbenam cocok dengan data Open-Meteo, selisih paling banyak 4 menit", () => {
  const known: [keyof typeof places, string, string, string][] = [
    ["Jakarta, Indonesia", "2026-01-01", "05:41", "18:10"],
    ["Jakarta, Indonesia", "2026-06-21", "06:01", "17:47"],
    ["Surabaya, Indonesia", "2026-03-20", "05:32", "17:39"],
  ];
  for (const [city, date, rise, set] of known) {
    const times = sunTimes(places[city], new Date(`${date}T05:00:00Z`));
    assert.ok(Math.abs(times.rise - clock(rise)) * 60 <= 4, `${city} ${date} terbit ${times.rise}`);
    assert.ok(Math.abs(times.set - clock(set)) * 60 <= 4, `${city} ${date} terbenam ${times.set}`);
  }
});

test("langit berganti dari malam, pagi, siang, sore, lalu malam lagi", () => {
  const phases = Array.from({ length: 24 * 4 }, (_, i) => phaseAt(i / 4, sun));
  assert.deepEqual(phases.filter((phase, i) => phase !== phases[i - 1]), ["night", "dawn", "day", "dusk", "night"]);
  assert.equal(phaseAt(12, sun), "day");
});

test("matahari dan bulan naik dari kiri, tertinggi di tengah, lalu turun di kanan", () => {
  for (let hour = 0; hour < 24; hour += 0.25) {
    const { body, across, high } = orbitAt(hour, sun);
    assert.equal(body, phaseAt(hour, sun) === "night" ? "moon" : "sun");
    assert.ok(across >= 0 && across <= 1 && high >= 0 && high <= 1, `jam ${hour}`);
  }
  assert.ok(orbitAt(6, sun).across < orbitAt(12, sun).across);
  assert.ok(orbitAt(12, sun).high > 0.9);
  assert.ok(orbitAt(23, sun).across < orbitAt(4, sun).across); // tetap berurutan saat lewat tengah malam
});

test("setiap kota punya koordinat di Indonesia dan zona waktu yang dikenal", () => {
  for (const city of cities) {
    const { name, lat, lon, timeZone } = placeOf(city);
    assert.ok(city.startsWith(`${name}, `), city);
    assert.ok(lat > -11.5 && lat < 6.5 && lon > 94.5 && lon < 141.5, city);
    assert.ok(new Intl.DateTimeFormat("en", { timeZone }), city);
  }
});

test("kota di luar daftar memakai Jakarta", () => {
  assert.equal(placeOf("Atlantis").name, "Jakarta");
});
