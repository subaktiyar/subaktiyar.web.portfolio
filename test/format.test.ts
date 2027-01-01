import assert from "node:assert/strict";
import { test } from "node:test";
import { isExpired, isoDate, jakartaToday, longDate, monthRange, paragraphs, period, shortDate } from "@/lib/format";

test("rentang tahun", () => {
  assert.equal(period(2024, null), "2024 – now");
  assert.equal(period(2024, null, "Present"), "2024 – Present");
  assert.equal(period(2022, 2024), "2022 – 2024");
  assert.equal(period(2024, 2024), "2024");
});

test("tanggal dan bulan", () => {
  const date = new Date("2026-09-05");
  assert.equal(shortDate(date), "5 Sep");
  assert.equal(longDate(date), "5 September 2026");
  assert.equal(monthRange(new Date("2025-03-01"), null), "Mar 2025");
  assert.equal(monthRange(new Date("2025-09-01"), new Date("2028-09-01")), "Sep 2025 – Sep 2028");
});

test("hari ini mengikuti Jakarta, bukan UTC", (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: new Date("2026-12-31T18:00:00Z") }); // 01.00 di Jakarta
  assert.equal(isoDate(jakartaToday()), "2027-01-01");
});

test("sertifikat berlaku sampai akhir bulan kedaluwarsanya", (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: new Date("2026-06-30T05:00:00Z") });
  assert.equal(isExpired(new Date("2026-06-01")), false);
  assert.equal(isExpired(new Date("2026-05-01")), true);
  assert.equal(isExpired(null), false);
});

test("baris kosong memisahkan paragraf", () => {
  assert.deepEqual(paragraphs("Satu\nlanjut\n\n\nDua\n"), ["Satu\nlanjut", "Dua\n"]);
});
