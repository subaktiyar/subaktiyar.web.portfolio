import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";
import { readWeather } from "@/lib/weather";

const answer = (t: TestContext, reply: () => Promise<Response>) => t.mock.method(globalThis, "fetch", reply);
const current = (weather_code: unknown, temperature_2m: unknown) => async () => Response.json({ current: { weather_code, temperature_2m } });

test("kode cuaca menjadi gambar langit dan teks", async (t) => {
  const expected: [number, string, string][] = [
    [0, "clear", "clear"], [1, "clear", "clear"], [2, "clear", "partly cloudy"], [3, "cloudy", "cloudy"], [45, "cloudy", "foggy"],
    [51, "rain", "drizzle"], [61, "rain", "light rain"], [63, "rain", "rain"], [65, "rain", "heavy rain"], [71, "cloudy", "snow"],
    [80, "rain", "light rain"], [81, "rain", "rain"], [82, "rain", "heavy rain"], [85, "cloudy", "snow"], [95, "storm", "thunderstorm"], [99, "storm", "thunderstorm"],
  ];
  for (const [code, kind, text] of expected) {
    answer(t, current(code, 27.6));
    assert.deepEqual(await readWeather("Jakarta, Indonesia"), { kind, text, temperature: 28 }, `kode ${code}`);
    t.mock.restoreAll();
  }
});

test("bertanya untuk koordinat kota yang dipilih", async (t) => {
  const fetch = answer(t, current(0, 30));
  await readWeather("Surabaya, Indonesia");
  const url = new URL(String((fetch.mock.calls[0].arguments as unknown[])[0]));
  assert.deepEqual([url.searchParams.get("latitude"), url.searchParams.get("longitude")], ["-7.26", "112.75"]);
});

test("null saat layanannya mati atau jawabannya tidak dikenal", async (t) => {
  const broken: (() => Promise<Response>)[] = [
    async () => { throw new TypeError("fetch failed"); },
    async () => new Response("Too many requests", { status: 429 }),
    async () => new Response("<html>"),
    async () => Response.json({}),
    current("61", 27),
    current(61, null),
  ];
  for (const reply of broken) {
    answer(t, reply);
    assert.equal(await readWeather("Jakarta, Indonesia"), null);
    t.mock.restoreAll();
  }
});
