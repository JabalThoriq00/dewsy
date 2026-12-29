# Halaman Tautan Resmi dewsy🩰

Website statis pengganti Linktree tanpa pelacak pengalihan, dibuat khusus untuk tampilan ponsel dan tablet dengan tema pink. Semua tautan langsung membuka situs tujuan sehingga tidak bergantung pada domain `linktr.ee` yang sering terkena pemblokiran atau PL.

## File utama

- `index.html`: struktur halaman dan dialog berbagi tautan.
- `styles.css`: tampilan responsif (mobile 1 kolom, tablet 2 kolom, desktop rapi di tengah) dan dua tema warna (Pink Terang dan Gelap Velvet).
- `links-config.js`: tempat mengubah nama, handle, bio, foto profil, dan daftar tautan.
- `app.js`: logika tombol salin tautan, ganti tema, dialog bagikan, dan validasi URL.

## Cara mengubah foto profil dan tautan

1. Buka `links-config.js`.
2. Untuk mengganti monogram `D` dengan foto asli, taruh file gambar di folder `dewsy_links/` (misalnya `avatar.jpg`), lalu isi:
   ```js
   avatarUrl: "./avatar.jpg"
   ```
3. Untuk menambah atau mengubah tautan, edit array `links` di file yang sama. Hanya URL dengan awalan `http://` atau `https://` yang akan ditampilkan.
4. Simpan lalu muat ulang halaman.

## Cara online gratis (pengganti Linktree)

Karena tidak memakai backend atau proses build, folder `dewsy_links/` bisa langsung diunggah ke hosting statis:

- **Netlify Drop**: buka `app.netlify.com/drop`, lalu seret seluruh folder `dewsy_links`.
- **Cloudflare Pages**: buat proyek Pages baru dengan metode Direct Upload, lalu unggah folder `dewsy_links`.
- **GitHub Pages / Vercel**: dorong isi folder `dewsy_links` ke repository GitHub, lalu aktifkan deploy statis tanpa perintah build.

Catatan penting soal PL:
- Pakai subdomain sendiri (atau domain murah pribadi) yang bersih, misalnya `dewsy.pages.dev` atau domain `.my.id` sendiri.
- Semua tombol di halaman ini mengarah langsung ke URL asli tanpa shortener tambahan.
