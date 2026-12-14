# AUTONEX

AUTONEX adalah prototipe marketplace mobil bekas. Proyek ini menggunakan Next.js App Router, React, TypeScript, dan Tailwind CSS.

## Persyaratan

- Node.js 20.9 atau lebih baru
- npm

Versi dependensi tercatat di `package-lock.json`. Tidak diperlukan database atau berkas `.env` untuk menjalankan pratinjau saat ini.

## Menjalankan di komputer lokal

1. Buka terminal pada folder proyek.
2. Instal dependensi:

   ```bash
   npm ci
   ```

3. Jalankan server pengembangan:

   ```bash
   npm run dev
   ```

4. Buka [http://localhost:3000](http://localhost:3000).

Tekan `Ctrl+C` di terminal untuk menghentikan server.

## Build produksi

```bash
npm run build
npm start
```

`npm start` menjalankan hasil build produksi. Jalankan `npm run build` terlebih dahulu.

## Perintah yang tersedia

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Menjalankan Next.js untuk pengembangan dengan Turbopack. |
| `npm run build` | Membuat build produksi. |
| `npm start` | Menjalankan build produksi. |

## Halaman utama

- `/` — beranda, pencarian, merek unggulan, dan mobil di katalog.
- `/mobil` — katalog dan filter mobil.
- `/mobil/[slug]` — detail mobil, inspeksi, dan simulasi cicilan.
- `/jual-mobil` — formulir data kendaraan untuk penjualan.
- `/tukar-tambah` — formulir tukar tambah.
- `/faq` — pertanyaan yang sering diajukan tentang jual beli, cicilan, dan akun.
- `/tentang-kami` — profil, visi, misi, nilai, dan layanan AUTONEX.
- `/masuk` — tampilan masuk dan daftar pratinjau.
- `/verifikasi` — tampilan verifikasi kode.

## Akun demo

Gunakan email dan kata sandi berikut pada halaman `/masuk` untuk membuka area tiap role:

| Role | Email | Kata sandi | Halaman tujuan |
| --- | --- | --- | --- |
| Admin | `admin@autonex.test` | `Admin123!` | `/admin/pengguna` |
| Seller | `seller@autonex.test` | `Seller123!` | `/penjual/iklan` |
| Buyer | `buyer@autonex.test` | `Buyer123!` | `/akun/aktivitas` |

Data akun demo didefinisikan di `src/lib/demo-accounts.ts`. Login ini hanya simulasi sisi klien untuk pratinjau, bukan autentikasi aman untuk produksi.

## Data dan gambar

- `src/lib/data.ts` berisi 12 mobil contoh yang ditampilkan di katalog.
- `public/data/carsome-vehicle-catalog.json` berisi data pilihan merek, model, tahun, varian, mesin, dan transmisi untuk formulir kendaraan.
- `public/images/` menyimpan gambar mobil, banner, dan logo merek. Path gambar untuk mobil contoh diatur pada properti `image` di `src/lib/data.ts`.

Untuk memperbarui katalog pilihan kendaraan dari sumber Carsome, jalankan:

```bash
node scripts/scrape-carsome-catalog.mjs
```

Perintah tersebut memerlukan akses internet dan akan menulis ulang `public/data/carsome-vehicle-catalog.json`. Tidak diperlukan untuk menjalankan aplikasi biasa.

## Status prototipe

Aplikasi saat ini adalah pratinjau Fase 1. Data kendaraan, akun, penawaran, dan interaksi lain masih berupa data contoh; perubahan belum disimpan ke backend atau database. Integrasi autentikasi produksi, email, chat real-time, dan penyimpanan transaksi belum tersedia.

Untuk cakupan fitur dan kriteria produk, lihat [PRD-JB-MOBIL.md](./PRD-JB-MOBIL.md).

## Kontributor

- zhafif-17
- rizkyfitrahr13-oss
