# Improve 03: kota dan cuaca

Status: selesai.

Langit di sekeliling halaman mengikuti cuaca di kota pemilik situs. Kotanya dipilih di studio, Profile.

## Kota

- Daftarnya di `src/lib/places.ts`. Menambah kota cukup satu baris: nama, koordinat, dan zona waktu
- Yang disimpan di `profile.city` adalah nama lengkap, misalnya `Surabaya, Indonesia`, dan itu yang tampil di resume
- Jam, langit, dan cuaca memakai nama kotanya saja
- Jam terbit dan terbenam dihitung dari koordinat di `src/lib/daylight.ts`, tanpa layanan luar
- Kalimat yang ditulis sendiri, misalnya perkenalan, tidak ikut berubah
- Tanggal terbit post tetap memakai WIB. Periksa lagi kalau menambah kota di luar WIB

## Cuaca

| Kondisi | Langit |
| :-- | :-- |
| Cerah | Seperti di [improve-02-latar-waktu.md](improve-02-latar-waktu.md) |
| Berawan, kabut | Kelabu muda, awan lebih banyak, matahari atau bulan pudar |
| Hujan | Kelabu, garis tegak turun pelan |
| Badai petir | Lebih gelap, garis lebih rapat, petir kecil yang diam |

- Tulisan cuaca dan suhunya tampil di samping jam di Home, misalnya `14:00 in Surabaya, light rain, 27°C`
- Saat `prefers-reduced-motion: reduce`, garis hujan diam
- Petir tidak berkedip, karena bisa berbahaya bagi orang yang peka cahaya

## Sumber data

Open-Meteo, versi gratis tanpa kunci. Syaratnya: situs nonkomersial, kurang dari 10.000 panggilan per hari, dan sumbernya dicantumkan (ada di footer).

- Browser meminta ke `/api/weather`, lalu server meminta ke Open-Meteo. Jawabannya disimpan 30 menit, jadi jumlah panggilan tidak bergantung pada jumlah pengunjung
- Yang dikirim hanya koordinat kota. Lokasi dan IP pengunjung tidak dikirim
- Kalau layanannya tidak menjawab, langit tampil cerah tanpa tulisan cuaca, dan dicoba lagi 5 menit kemudian
