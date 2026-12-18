# AUTONEX

AUTONEX adalah prototipe marketplace mobil bekas. Proyek ini menggunakan Next.js App Router, React, TypeScript, dan Tailwind CSS.

## Persyaratan

- Node.js 20.9 atau lebih baru
- npm
- Laragon dengan MySQL 8 dan Redis, atau Docker, hanya bila ingin menjalankan backend API

Versi dependensi tercatat di `package-lock.json`. Pratinjau frontend tidak memerlukan database atau berkas `.env`.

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

## Backend API

Backend NestJS berada di `api/` dan memakai Prisma dengan MySQL.

### Menjalankan dengan Laragon

1. Jalankan MySQL 8 dan Redis dari Laragon.
2. Buat database `autonex` dan `autonex_shadow`, lalu beri akses ke pengguna `autonex`:

   ```sql
   CREATE DATABASE IF NOT EXISTS autonex CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE DATABASE IF NOT EXISTS autonex_shadow CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER IF NOT EXISTS 'autonex'@'127.0.0.1' IDENTIFIED BY 'autonex_dev';
   GRANT ALL PRIVILEGES ON autonex.* TO 'autonex'@'127.0.0.1';
   GRANT ALL PRIVILEGES ON autonex_shadow.* TO 'autonex'@'127.0.0.1';
   FLUSH PRIVILEGES;
   ```

3. Salin `api/.env.example` ke `api/.env`, lalu sesuaikan `DATABASE_URL`, `SHADOW_DATABASE_URL`, dan `REDIS_URL` dengan kredensial Laragon.
4. Instal dependensi dan jalankan migrasi:

   ```bash
   npm --prefix api install
   npm --prefix api run prisma:migrate
   ```

5. Jalankan API:

   ```bash
   npm --prefix api run start:dev
   ```

API berjalan di `http://localhost:4000`.

### Menjalankan dengan Docker

```bash
docker compose up -d mysql redis
npm --prefix api run prisma:deploy
```

| Perintah                               | Fungsi                                         |
| -------------------------------------- | ---------------------------------------------- |
| `npm --prefix api run start:dev`       | Menjalankan API dengan pemantauan berkas.      |
| `npm --prefix api run build`           | Membuat build produksi API.                    |
| `npm --prefix api run prisma:generate` | Membuat Prisma Client dari skema.              |
| `npm --prefix api run prisma:migrate`  | Membuat dan menerapkan migrasi baru.           |
| `npm --prefix api run prisma:deploy`   | Menerapkan migrasi yang sudah ada.             |
| `npm --prefix api run prisma:status`   | Memeriksa status migrasi dan koneksi database. |
| `npm --prefix api run db:seed`         | Mengisi data contoh situs ke database.         |

### Autentikasi (`/api/auth`)

Alur login memakai Google, lalu kode 6 digit dikirim ke email akun tersebut.

| Endpoint                     | Fungsi                                                                           |
| ---------------------------- | -------------------------------------------------------------------------------- |
| `POST /api/auth/google`      | Memverifikasi ID token Google, membuat akun BUYER bila baru, lalu mengirim kode. |
| `POST /api/auth/verifikasi`  | Memeriksa kode 6 digit (maksimal 5 percobaan) dan membuat sesi.                  |
| `POST /api/auth/kirim-ulang` | Mengirim kode baru setelah cooldown 60 detik.                                    |
| `GET /api/auth/saya`         | Mengembalikan data akun dan peran dari sesi aktif.                               |

Aturan yang berlaku: kode ber-hash bcrypt, berlaku 10 menit, hanya sekali pakai, dan pengiriman email lewat antrean BullMQ (Redis) dengan nodemailer. Sesi disimpan pada cookie `autonex_session` (httpOnly, SameSite Lax, Secure di produksi, berlaku 7 hari). Selama verifikasi, cookie sementara `autonex_verifikasi` menyimpan identitas akun.

Setiap endpoint wajib login, kecuali yang ditandai `@Publik()`. Peran dibatasi dengan `@Peran("SELLER", ...)` dan selalu dibaca ulang dari database, bukan dari isi JWT, sehingga akun yang dinonaktifkan Admin langsung ditolak 401.

Perlindungan CSRF memakai pola double-submit: server menyiapkan cookie `csrf` yang bisa dibaca JavaScript, lalu setiap `POST`, `PATCH`, `PUT`, dan `DELETE` wajib mengirim header `X-CSRF-Token` bernilai sama. Tanpa itu server menjawab 403. Endpoint `POST /api/auth/google` dikecualikan karena menjadi titik masuk pertama sebelum cookie terbentuk.

Variabel `JWT_SECRET` dan `GOOGLE_CLIENT_ID` wajib diisi di `api/.env`. Bila `SMTP_HOST` dibiarkan kosong (mis. di komputer lokal), email tidak dikirim dan kode verifikasi ditulis ke log server dengan awalan `[mode lokal]`.

Frontend memanggil API lewat rewrite Next.js `/api/*` (lihat `next.config.ts` dan `API_INTERNAL_URL` di `.env.local`) agar cookie sesi tetap satu origin. Halaman `/masuk`, `/verifikasi`, `/akun/profil`, dan `/penjual/profil` sudah memakai endpoint ini; halaman lain menyusul pada Task 2.17.

### Admin (`/api/admin`)

Seluruh endpoint di bawah hanya untuk peran `ADMIN`; permintaan yang mengubah data wajib membawa header `X-CSRF-Token`.

| Endpoint                               | Fungsi                                                                            |
| -------------------------------------- | --------------------------------------------------------------------------------- |
| `GET /api/admin/merk`                  | Daftar merk beserta jumlah iklan yang memakainya.                                 |
| `POST /api/admin/merk`                 | Menambah merk. Nama duplikat ditolak `Merk sudah terdaftar.`                      |
| `PATCH /api/admin/merk/:id`            | Mengubah nama merk; slug menyesuaikan otomatis.                                   |
| `DELETE /api/admin/merk/:id`           | Menghapus merk yang belum dipakai iklan.                                          |
| `GET /api/admin/rental`                | Daftar tempat rental.                                                             |
| `POST /api/admin/rental`               | Menambah tempat rental (nama, kota, alamat, nomor telepon wajib; email opsional). |
| `PATCH /api/admin/rental/:id`          | Mengubah data tempat rental.                                                      |
| `DELETE /api/admin/rental/:id`         | Menghapus tempat rental.                                                          |
| `GET /api/admin/pengguna`              | Daftar pengguna dengan `cari`, `peran`, `halaman`, `perHalaman`.                  |
| `PATCH /api/admin/pengguna/:id/peran`  | Mengubah peran menjadi `BUYER` atau `SELLER`.                                     |
| `PATCH /api/admin/pengguna/:id/status` | Mengaktifkan atau menonaktifkan akun.                                             |
| `GET /api/banner`                      | Daftar banner aktif untuk beranda (publik).                                       |
| `GET /api/admin/banner`                | Semua banner di halaman admin.                                                    |
| `POST /api/admin/banner`               | Menambah banner baru (URL atau data URL JPG/PNG/WEBP).                            |
| `PATCH /api/admin/banner/:id`          | Mengubah data, urutan, atau status aktif banner.                                  |
| `DELETE /api/admin/banner/:id`         | Menghapus banner.                                                                 |

Merk yang sudah dipakai iklan tidak dapat dihapus, hanya diubah namanya. Admin tidak dapat mengubah peran atau menonaktifkan akunnya sendiri. Setiap perubahan merk, tempat rental, banner, peran, dan status akun dicatat di log server dengan email Admin yang melakukannya.

### Profil (`/api/profil`, `/api/penjual`)

| Endpoint                    | Fungsi                                                                  |
| --------------------------- | ----------------------------------------------------------------------- |
| `GET /api/profil`           | Profil akun yang sedang masuk (email, nama, nomor telepon, peran).      |
| `PATCH /api/profil`         | Mengubah nama (3-100 karakter) dan nomor telepon (10-15 digit).         |
| `GET /api/profil/penjual`   | Profil toko milik penjual beserta penanda `lengkap` (khusus `SELLER`).  |
| `PATCH /api/profil/penjual` | Menyimpan nama toko, kota, dan nomor telepon (khusus `SELLER`).         |
| `GET /api/penjual/:id`      | Profil penjual publik: nama toko, kota, telepon, mobil `AKTIF`, ulasan. |

Email akun berasal dari Google dan tidak dapat diubah lewat API. Profil penjual yang belum lengkap tidak tampil di endpoint publik (`404`), dan penjual wajib melengkapinya sebelum membuat iklan pertama. Teks berisi karakter `<` atau `>` ditolak dengan pesan `Teks mengandung karakter yang tidak diizinkan.`

### Data contoh

```bash
npm --prefix api run db:seed
```

Seed membaca `src/lib/data.ts`, `src/lib/banners.ts`, dan `src/lib/demo-accounts.ts`, lalu mengisi tabel `Merk`, `User`, `ProfilPenjual`, `Mobil`, `FotoMobil`, `InspeksiMobil`, dan `Banner`. Seed aman dijalankan berulang.

## Build produksi

```bash
npm run build
npm start
```

`npm start` menjalankan hasil build produksi. Jalankan `npm run build` terlebih dahulu.

## Perintah yang tersedia

| Perintah        | Fungsi                                                   |
| --------------- | -------------------------------------------------------- |
| `npm run dev`   | Menjalankan Next.js untuk pengembangan dengan Turbopack. |
| `npm run build` | Membuat build produksi.                                  |
| `npm start`     | Menjalankan build produksi.                              |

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

| Role   | Email                 | Kata sandi   | Halaman tujuan    |
| ------ | --------------------- | ------------ | ----------------- |
| Admin  | `admin@autonex.test`  | `Admin123!`  | `/admin/pengguna` |
| Seller | `seller@autonex.test` | `Seller123!` | `/penjual/iklan`  |
| Buyer  | `buyer@autonex.test`  | `Buyer123!`  | `/akun/aktivitas` |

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
