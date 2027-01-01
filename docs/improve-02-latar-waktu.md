# Improve 02: latar mengikuti waktu

Status: selesai.

Halaman publik berbentuk lembar di tengah. Ruang di sekelilingnya menjadi langit yang mengikuti waktu di kota pemilik. Jam di bawah ini untuk Jakarta; kota lain menyesuaikan jam terbit dan terbenamnya.

## Suasana

| Waktu Jakarta | Langit | Gambar |
| :-- | :-- | :-- |
| 05.00–08.00 | Jingga pucat | Matahari terbit, awan |
| 08.00–16.00 | Biru muda | Matahari, awan |
| 16.00–18.30 | Terakota ke ungu | Matahari terbenam, awan |
| 18.30–05.00 | Biru malam | Bulan dan bintang |

Matahari dan bulan naik di sisi kiri, lalu turun di sisi kanan, sesuai jam sebenarnya.

## Aturan

- Berlaku di semua halaman publik. Login, studio, dan cetak resume tidak memakainya
- Setiap suasana punya warna untuk tema terang dan gelap
- Tema tidak berganti otomatis; pilihan tetap di tangan pengunjung
- Tulisan selalu di latar polos, jadi kontrasnya tidak berubah
- Di layar sampai 1120px tidak ada ruang di samping, jadi langit menjadi pita di atas halaman

## Catatan teknis

- Batas waktu dan letak matahari dihitung di `src/lib/daylight.ts`, dan jam terbit serta terbenamnya juga dipakai penggaris
- Gambar dibuat dengan CSS dan SVG di `src/components/sky.tsx`, tanpa file gambar
- Halaman dibuat statis, jadi waktu dihitung di browser dan langit muncul perlahan setelah halaman siap
- Saat `prefers-reduced-motion: reduce`, awan dan bintang diam
