# Improve 01: animasi

Status: tahap 1 selesai, tahap 2 belum dikerjakan.

Penggaris adalah ciri khas situs, jadi animasi dipusatkan di sana. Sebelum rencana ini, satu-satunya animasi adalah garis penggaris yang tumbuh dari kiri ke kanan saat halaman dibuka.

## Yang dikerjakan

| No | Tempat | Animasi | Tahap |
| --: | :-- | :-- | :-- |
| 1 | Penggaris saat kursor lewat | Garis di dekat kursor sedikit meninggi. Di Blog, judul post muncul di garis merahnya | 1 |
| 2 | Menu | Garis bawah bergeser ke menu yang dibuka | 1 |
| 3 | Link dan tombol | Warna berubah lembut, sekitar 150 ms | 1 |
| 4 | Penggaris saat pindah halaman | Bentuk garis berubah ke bentuk halaman berikutnya | 2 |

Tahap 2 terpisah karena penggaris harus tetap ada saat halaman berganti.

## Yang tidak dianimasikan

- Judul dan isi tulisan
- Avatar dan lencana
- Resume
- Studio, kecuali perubahan warna tombol

## Syarat

- Semua animasi mati saat `prefers-reduced-motion: reduce`
- Tanpa library tambahan
- Informasi yang muncul lewat kursor juga harus bisa didapat di ponsel dan dengan keyboard
