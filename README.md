# AUTONEX

AUTONEX adalah prototipe marketplace mobil bekas. Proyek ini menggunakan Next.js App Router, React, TypeScript, dan Tailwind CSS.

## Persyaratan

- Node.js 20.9 atau lebih baru
- npm
- Laragon dengan MySQL 8 dan Redis, atau Docker, hanya bila ingin menjalankan backend API

Struktur proyek: frontend Next.js berada di `frontend/`, backend NestJS berada di `backend/`. Versi dependensi tercatat di `frontend/package-lock.json` dan `backend/package-lock.json`. Frontend membaca data dari backend API, jadi jalankan API dan isi `frontend/.env.local` sebelum membuka halaman.

## Menjalankan di komputer lokal

1. Buka terminal pada folder `frontend/`.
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

### Variabel frontend (`frontend/.env.local`)

| Variabel                      | Fungsi                                                                                              |
| ----------------------------- | --------------------------------------------------------------------------------------------------- |
| `API_INTERNAL_URL`            | Alamat backend untuk rewrite `/api/*` dan `/uploads/*` (default `http://127.0.0.1:4000`).           |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Client ID Google Identity Services; harus sama dengan `GOOGLE_CLIENT_ID` di `backend/.env`.             |
| `NEXT_PUBLIC_API_URL`         | Opsional. Origin WebSocket `/chat` bila API tidak berada di host yang sama dengan halaman.          |
| `NEXT_PUBLIC_SITE_URL`, `SITE_URL` | Opsional. Basis URL metadata, sitemap, dan robots (fallback `http://localhost:3000`).          |

## Backend API

Backend NestJS berada di `backend/` dan memakai Prisma dengan MySQL.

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

3. Salin `backend/.env.example` ke `backend/.env`, lalu sesuaikan `DATABASE_URL`, `SHADOW_DATABASE_URL`, dan `REDIS_URL` dengan kredensial Laragon.
4. Instal dependensi dan jalankan migrasi:

   ```bash
   npm --prefix backend install
   npm --prefix backend run prisma:migrate
   ```

5. Jalankan API:

   ```bash
   npm --prefix backend run start:dev
   ```

API berjalan di `http://localhost:4000`.

### Menjalankan dengan Docker

```bash
docker compose up -d mysql redis
npm --prefix backend run prisma:deploy
```

| Perintah                               | Fungsi                                         |
| -------------------------------------- | ---------------------------------------------- |
| `npm --prefix backend run start:dev`       | Menjalankan API dengan pemantauan berkas.      |
| `npm --prefix backend run build`           | Membuat build produksi API.                    |
| `npm --prefix backend run prisma:generate` | Membuat Prisma Client dari skema.              |
| `npm --prefix backend run prisma:migrate`  | Membuat dan menerapkan migrasi baru.           |
| `npm --prefix backend run prisma:deploy`   | Menerapkan migrasi yang sudah ada.             |
| `npm --prefix backend run prisma:status`   | Memeriksa status migrasi dan koneksi database. |
| `npm --prefix backend run db:seed`         | Mengisi data contoh situs ke database.         |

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

Variabel `JWT_SECRET` dan `GOOGLE_CLIENT_ID` wajib diisi di `backend/.env`. Bila `SMTP_HOST` dibiarkan kosong (mis. di komputer lokal), email tidak dikirim dan kode verifikasi ditulis ke log server dengan awalan `[mode lokal]`.

Frontend memanggil API lewat rewrite Next.js `/api/*` (lihat `next.config.ts` dan `API_INTERNAL_URL` di `.env.local`) agar cookie sesi tetap satu origin. Halaman publik memakai server component, sedangkan halaman akun, penjual, dan admin memakai `apiFetch` di browser dengan header `X-CSRF-Token`. Data dummy Tahap 1 tidak lagi ditampilkan oleh halaman-halaman tersebut.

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
| `GET /api/admin/artikel`               | Semua artikel untuk halaman admin.                                                |
| `POST /api/admin/artikel`              | Menerbitkan artikel baru (judul, kategori, ringkasan, gambar, isi bagian).        |
| `PATCH /api/admin/artikel/:id`         | Mengubah artikel; slug dibuat otomatis dari judul.                                |
| `DELETE /api/admin/artikel/:id`        | Menghapus artikel.                                                                |

Merk yang sudah dipakai iklan tidak dapat dihapus, hanya diubah namanya. Admin tidak dapat mengubah peran atau menonaktifkan akunnya sendiri. Setiap perubahan merk, tempat rental, banner, artikel, peran, dan status akun dicatat di log server dengan email Admin yang melakukannya.

### Konten & Formulir Publik

| Endpoint                 | Fungsi                                                                              |
| ------------------------ | ----------------------------------------------------------------------------------- |
| `GET /api/artikel`       | Daftar artikel publik, terbaru lebih dulu.                                          |
| `GET /api/artikel/:slug` | Detail satu artikel.                                                                |
| `POST /api/newsletter`   | Menyimpan email langganan newsletter (`email`). Idempotent per email.               |
| `POST /api/jual-mobil`   | Menyimpan pengajuan jual mobil (merek, model, tahun, tipe, mesin, transmisi, km, telepon). |
| `POST /api/tukar-tambah` | Menyimpan pengajuan tukar tambah beserta `mobilSlug` mobil incaran.                 |

### Profil (`/api/profil`, `/api/penjual`)

| Endpoint                    | Fungsi                                                                  |
| --------------------------- | ----------------------------------------------------------------------- |
| `GET /api/profil`           | Profil akun yang sedang masuk (email, nama, nomor telepon, peran).      |
| `PATCH /api/profil`         | Mengubah nama (3-100 karakter) dan nomor telepon (10-15 digit).         |
| `GET /api/profil/penjual`   | Profil toko milik penjual beserta penanda `lengkap` (khusus `SELLER`).  |
| `PATCH /api/profil/penjual` | Menyimpan nama toko, kota, dan nomor telepon (khusus `SELLER`).         |
| `GET /api/penjual/:id`      | Profil penjual publik: nama toko, kota, telepon, mobil `AKTIF`, ulasan. |

Email akun berasal dari Google dan tidak dapat diubah lewat API. Profil penjual yang belum lengkap tidak tampil di endpoint publik (`404`), dan penjual wajib melengkapinya sebelum membuat iklan pertama. Teks berisi karakter `<` atau `>` ditolak dengan pesan `Teks mengandung karakter yang tidak diizinkan.`

### Iklan Penjual (`/api/penjual/mobil`)

Seluruh endpoint hanya untuk peran `SELLER` dan hanya berlaku pada iklan milik penjual yang sedang masuk. Permintaan yang mengubah data wajib membawa header `X-CSRF-Token`.

| Endpoint                                     | Fungsi                                                                                     |
| -------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `GET /api/penjual/mobil`                     | Daftar iklan milik penjual beserta statistik dilihat, wishlist, penawaran, dan percakapan. |
| `GET /api/penjual/mobil/:id`                 | Detail iklan milik penjual (foto, inspeksi, statistik).                                    |
| `POST /api/penjual/mobil`                    | Membuat iklan baru; wajib profil penjual lengkap.                                          |
| `PATCH /api/penjual/mobil/:id`               | Mengubah data iklan.                                                                       |
| `PATCH /api/penjual/mobil/:id/status`        | Mengubah status `AKTIF`, `NONAKTIF`, atau `TERJUAL`.                                       |
| `GET /api/penjual/mobil/:id/inspeksi`        | Laporan inspeksi iklan milik penjual (`null` bila belum diisi).                            |
| `PUT /api/penjual/mobil/:id/inspeksi`        | Menyimpan atau memperbarui inspeksi (satu laporan per iklan).                              |
| `DELETE /api/penjual/mobil/:id`              | Menghapus iklan; bila sudah ada penawaran/percakapan hanya dinonaktifkan.                  |
| `POST /api/penjual/mobil/:id/foto`           | Mengunggah 1-8 foto (`multipart/form-data`, field `foto`, opsional `urutan`).              |
| `PATCH /api/penjual/mobil/:id/foto/:fotoId`  | Mengatur `urutan` foto (1-8).                                                              |
| `DELETE /api/penjual/mobil/:id/foto/:fotoId` | Menghapus foto; foto terakhir tidak dapat dihapus.                                         |

Validasi iklan mengikuti PRD Bab 6 bagian Q: model maksimal 100 karakter, tahun 1990 sampai tahun berjalan, harga bilangan bulat lebih dari 0, kilometer 0 sampai 1.000.000, dan deskripsi 50 sampai 3000 karakter. Foto hanya JPG, PNG, atau WEBP maksimal 5 MB; foto ke-9 ditolak dengan pesan `Maksimal 8 foto per iklan.`

Inspeksi mengikuti PRD Bab 6 bagian C: kondisi mesin, bodi dan cat, interior, serta kaki-kaki wajib diisi maksimal 500 karakter; riwayat kecelakaan wajib `Ya` atau `Tidak`; tanggal inspeksi berformat `YYYY-MM-DD`; nomor sertifikat (maksimal 100 karakter) dan catatan (maksimal 500 karakter) opsional. Satu iklan hanya memiliki satu laporan inspeksi dan hanya penjual pemilik iklan yang dapat menyimpannya.

Foto disimpan di `UPLOAD_DIR` (default `backend/uploads`) dengan nama acak dan disajikan pada URL `/uploads/mobil/<nama-berkas>`. Next.js meneruskan `/uploads/*` ke backend lewat rewrite, sehingga gambar tetap satu origin dengan halaman. Folder `backend/uploads` diabaikan Git.

### Katalog Publik (`/api/mobil`)

Endpoint publik, tidak memerlukan sesi.

| Endpoint               | Fungsi                                                                                            |
| ---------------------- | ------------------------------------------------------------------------------------------------- |
| `GET /api/mobil`       | Daftar iklan `AKTIF` beserta master merk; filter `transmisi`, `tahunDari`, `tahunSampai`, `merk`. |
| `GET /api/mobil/:slug` | Detail iklan; menambah `jumlahDilihat` bila pengunjung bukan pemilik.                             |

Filter mengikuti PRD Bab 6 bagian B: `transmisi` hanya `MANUAL` atau `MATIC`; `tahunDari`/`tahunSampai` 1990 sampai tahun berjalan dengan `tahunDari` tidak boleh lebih besar dari `tahunSampai`; `merk` berupa slug dan dapat diulang (`?merk=toyota&merk=honda`) atau dipisah koma (`?merk=toyota,honda`). Hasil diurutkan dari iklan terbaru dan memuat `fotoUtama` serta penanda inspeksi. Filter yang tidak valid ditolak `400`.

Detail mengembalikan `{ tersedia, status, pesan, mobil }`. Iklan `NONAKTIF` atau `TERJUAL` mengembalikan `tersedia: false` dengan `pesan: "Iklan tidak tersedia"` tanpa data penjual. Iklan `AKTIF` memuat foto, inspeksi, dan profil penjual publik (nama toko, kota, nomor telepon) tanpa email. Cookie sesi dibaca bila ada agar pemilik iklan dikenali lewat `adalahPemilik` dan kunjungan pemilik tidak menambah `jumlahDilihat`.

### Wishlist (`/api/wishlist`)

Khusus pengguna dengan peran `BUYER` yang sudah masuk. Permintaan `POST` dan `DELETE` wajib membawa header `X-CSRF-Token`.

| Endpoint                        | Fungsi                                                                          |
| ------------------------------- | ------------------------------------------------------------------------------- |
| `GET /api/wishlist`             | Daftar mobil yang disimpan pembeli beserta penanda `tersedia` dan `keterangan`. |
| `POST /api/wishlist`            | Menambah `mobilId` ke wishlist; idempoten bila sudah tersimpan (`sudahAda`).    |
| `DELETE /api/wishlist/:mobilId` | Menghapus mobil dari wishlist milik pembeli.                                    |

Satu mobil hanya dapat masuk satu kali per pembeli (`unique (userId, mobilId)`). Mobil yang berstatus `NONAKTIF` atau `TERJUAL` tidak dapat ditambahkan ke wishlist baru, tetapi jika sudah tersimpan sebelumnya tetap muncul pada `GET /api/wishlist` dengan `tersedia: false` dan `keterangan: "Tidak tersedia"` tanpa data penjual, serta tetap dapat dihapus.

### Penawaran (`/api/penawaran`, `/api/penjual/penawaran`)

Permintaan yang mengubah data wajib membawa header `X-CSRF-Token`.

| Endpoint                           | Peran    | Fungsi                                                                 |
| ---------------------------------- | -------- | ---------------------------------------------------------------------- |
| `GET /api/penawaran`               | `BUYER`  | Riwayat penawaran pembeli dari yang terbaru beserta status dan ulasan. |
| `POST /api/penawaran`              | `BUYER`  | Mengajukan penawaran harga (`nominal` bulat `> 0` dan `<= 10x harga`). |
| `GET /api/penjual/penawaran`       | `SELLER` | Daftar penawaran masuk pada iklan milik penjual.                       |
| `PATCH /api/penjual/penawaran/:id` | `SELLER` | Menanggapi penawaran `PENDING` menjadi `DITERIMA` atau `DITOLAK`.      |

Penjual tidak dapat menawar iklannya sendiri. Menerima satu penawaran tidak otomatis menolak penawaran lain pada iklan yang sama. Penawaran yang sudah ditanggapi (`DITERIMA` atau `DITOLAK`) tidak dapat diubah kembali (`409`).

### Permintaan Test Drive (`/api/test-drive`, `/api/penjual/test-drive`)

| Endpoint                      | Peran    | Fungsi                                                    |
| ----------------------------- | -------- | --------------------------------------------------------- |
| `POST /api/test-drive`        | `BUYER`  | Mengirim permintaan jadwal test drive pada iklan `AKTIF`. |
| `GET /api/penjual/test-drive` | `SELLER` | Daftar permintaan test drive yang masuk ke penjual.       |

Validasi mengikuti PRD Bab 6 bagian L: `nama` wajib maksimal 100 karakter, `nomorTelepon` 10-15 digit angka, `tanggal` format `YYYY-MM-DD` minimal hari esok, `jam` format `HH:MM` antara `08:00` sampai `17:00`, dan `catatan` opsional maksimal 500 karakter tanpa karakter `<` atau `>`. Satu pembeli dapat mengirim lebih dari satu permintaan untuk mobil yang sama. `POST` wajib membawa header `X-CSRF-Token`.

### Chat Realtime (`/api/percakapan`, Socket.io `/chat`)

| Endpoint / Event           | Peran             | Fungsi                                                             |
| -------------------------- | ----------------- | ------------------------------------------------------------------ |
| `POST /api/percakapan`     | `BUYER`           | Membuat atau mengambil percakapan unik `(mobilId, pembeliId)`.     |
| `GET /api/percakapan`      | `BUYER`, `SELLER` | Daftar percakapan milik akun, urut dari pesan terbaru.             |
| `GET /api/percakapan/:id`  | `BUYER`, `SELLER` | Detail percakapan beserta riwayat pesan (khusus anggota).          |
| `WS /chat` (`gabung`)      | `BUYER`, `SELLER` | Bergabung ke room percakapan setelah memeriksa keanggotaan.        |
| `WS /chat` (`pesan:kirim`) | `BUYER`, `SELLER` | Validasi 1-1000 karakter, simpan ke `Pesan`, siarkan `pesan:baru`. |

Koneksi WebSocket `/chat` menggunakan cookie `autonex_session` dan hanya menerima origin dari `CORS_ORIGIN`. `POST /api/percakapan` wajib membawa header `X-CSRF-Token`.

### Ulasan (`/api/ulasan`)

| Endpoint                             | Peran   | Fungsi                                                          |
| ------------------------------------ | ------- | --------------------------------------------------------------- |
| `POST /api/ulasan`                   | `BUYER` | Menyimpan ulasan untuk penawaran yang memenuhi syarat.          |
| `GET /api/ulasan/penjual/:penjualId` | Publik  | Daftar ulasan dan ringkasan rating penjual untuk profil publik. |

Ulasan hanya dapat dibuat bila penawaran milik pembeli tersebut berstatus `DITERIMA` dan iklannya sudah `TERJUAL`. Satu penawaran hanya boleh diulas sekali (`409 Penawaran ini sudah diulas.`). `rating` bilangan bulat 1-5, `komentar` opsional maksimal 500 karakter tanpa tag HTML. `POST` wajib membawa header `X-CSRF-Token`.

### Statistik Iklan & Calon Pembeli (`/api/penjual/mobil/:id/statistik`, `/api/penjual/calon-pembeli`)

| Endpoint                               | Peran    | Fungsi                                                           |
| -------------------------------------- | -------- | ---------------------------------------------------------------- |
| `GET /api/penjual/mobil/:id/statistik` | `SELLER` | Jumlah dilihat, wishlist, penawaran, percakapan, dan test drive. |
| `GET /api/penjual/calon-pembeli`       | `SELLER` | Daftar pembeli yang chat, menawar, atau meminta test drive.      |

Statistik hanya untuk iklan milik penjual (`404` untuk iklan penjual lain). `jumlahDilihat` bertambah saat detail iklan dibuka pengguna selain pemilik. `GET /api/penjual/calon-pembeli` menggabungkan pembeli unik dari `Percakapan`, `Penawaran`, dan `PermintaanTestDrive` pada iklan milik penjual, lengkap dengan daftar iklan, sumber aktivitas, kontak, penawaran, jadwal test drive, serta `ringkasan`. Filter opsional `?mobilId=` membatasi ke satu iklan milik penjual.

### SEO (`/api/sitemap`, `/api/mobil/:slug/metadata`)

| Endpoint                        | Peran  | Fungsi                                                                |
| ------------------------------- | ------ | --------------------------------------------------------------------- |
| `GET /api/sitemap`              | Publik | Daftar URL iklan `AKTIF` beserta `lastmod` dari `updatedAt`.          |
| `GET /api/mobil/:slug/metadata` | Publik | Judul, deskripsi 155 karakter, foto pertama, harga, tahun, transmisi. |

`GET /api/sitemap` hanya memuat iklan berstatus `AKTIF` dan di-cache satu jam (`Cache-Control: public, max-age=3600`). Basis URL diambil dari `SITE_URL`, lalu `NEXT_PUBLIC_SITE_URL`, dengan fallback `http://localhost:3000`. `GET /api/mobil/:slug/metadata` mengembalikan `404` untuk iklan `NONAKTIF`/`TERJUAL` atau slug tak dikenal, dan tidak menambah `jumlahDilihat`. Judul memakai format `[Merk] [Model] [Tahun] [Transmisi] | AUTONEX`.

### Keamanan Backend

- **Helmet + CSP**: header keamanan global dan `Content-Security-Policy` dengan `default-src 'self'`, `frame-ancestors 'none'`, `object-src 'none'`, serta `connect-src` yang memuat `CORS_ORIGIN`. `Cross-Origin-Resource-Policy: cross-origin` agar foto `/uploads` dapat dimuat frontend.
- **Rate limit**: `@nestjs/throttler` berbasis memori. Default 100 permintaan per 60 detik per IP (`RATE_LIMIT_LIMIT`, `RATE_LIMIT_TTL` dalam milidetik). `POST /api/auth/google` dan `POST /api/auth/kirim-ulang` dibatasi 5 permintaan per 15 menit. Kelebihan batas menghasilkan `429` dengan pesan `Terlalu banyak permintaan. Coba lagi beberapa menit lagi.`
- **Validasi input**: `ValidationPipe` global dengan `whitelist`, `forbidNonWhitelisted`, dan `transform`; field asing ditolak `400`.
- **CORS**: hanya origin dari `CORS_ORIGIN` (dipisah koma) yang diizinkan, dengan `credentials`, metode `GET/POST/PATCH/PUT/DELETE`, dan header `Content-Type`/`X-CSRF-Token`.
- **Rahasia**: seluruh kredensial (`DATABASE_URL`, `JWT_SECRET`, `GOOGLE_CLIENT_ID`, SMTP, `CORS_ORIGIN`, dll.) dibaca dari `backend/.env`; `.env` tidak di-commit, salin dari `backend/.env.example`. `JWT_SECRET` wajib minimal 32 karakter acak (`openssl rand -hex 32`); nilai pendek/mudah ditebak ditolak saat API dinyalakan.
- **Token**: token sesi dan token verifikasi ditandatangani dengan issuer `autonex-api` dan dipisah lewat klaim `tahap`, sehingga token verifikasi tidak bisa dipakai sebagai sesi.
- **Google Login**: ID token diverifikasi terhadap `GOOGLE_CLIENT_ID`, penerbit Google, dan `email_verified` sebelum akun dibuat.
- **SMTP**: port 587 memakai STARTTLS wajib dengan TLS minimal 1.2; alamat email di log disamarkan.
- **Reverse proxy**: setel `TRUST_PROXY=true` di `backend/.env` saat API di belakang nginx/Caddy agar rate limit membaca IP klien sebenarnya.

### Data contoh

```bash
npm --prefix backend run db:seed
```

Seed membaca `frontend/src/lib/data.ts`, `frontend/src/lib/banners.ts`, dan `frontend/src/lib/demo-accounts.ts`, lalu mengisi tabel `Merk`, `User`, `ProfilPenjual`, `Mobil`, `FotoMobil`, `InspeksiMobil`, dan `Banner`. Seed aman dijalankan berulang. Setelah seed, seluruh halaman membaca data dari API, bukan langsung dari berkas seed.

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

- `/` — beranda, pencarian, banner, dan mobil unggulan dari API.
- `/mobil` — katalog dan filter mobil dari API.
- `/mobil/[slug]` — detail mobil, inspeksi, simulasi cicilan, chat, wishlist, penawaran, dan test drive.
- `/bandingkan` — perbandingan dua mobil dari katalog.
- `/penjual/[id]` — profil penjual publik beserta ulasan.
- `/jual-mobil` — formulir pengantar penjualan yang tersimpan ke `POST /api/jual-mobil`.
- `/tukar-tambah` — formulir tukar tambah dengan pilihan mobil dari katalog; tersimpan ke `POST /api/tukar-tambah`.
- `/artikel` dan `/artikel/[slug]` — artikel dan panduan otomotif dari API.
- `/faq`, `/tentang-kami`, `/simulasi-cicilan` — halaman informasi.
- `/masuk`, `/verifikasi` — login Google dan verifikasi kode 6 digit.

## Login dan akun uji

Login hanya memakai akun Google. Setelah memilih akun Google, backend mengirim kode 6 digit ke email tersebut; masukkan kode di `/verifikasi` untuk membuat sesi.

Seed membuat akun contoh `admin@autonex.test`, `seller@autonex.test`, dan `buyer@autonex.test` dengan peran ADMIN, SELLER, dan BUYER. Kata sandi seed tidak dipakai karena tidak ada endpoint login email/kata sandi. Untuk menguji area Admin atau Penjual di komputer lokal, masuk dengan akun Google Anda, lalu ubah peran akun tersebut lewat Admin atau langsung di database.

## Data dan gambar

- `frontend/src/lib/data.ts` dan `frontend/src/lib/banners.ts` menjadi sumber data seed; halaman tidak mengimpor mobil contoh secara langsung.
- `frontend/public/data/carsome-vehicle-catalog.json` berisi pilihan merek, model, tahun, varian, mesin, dan transmisi untuk formulir kendaraan.
- `frontend/public/images/` menyimpan banner dan logo; foto mobil berasal dari unggahan penjual di `backend/uploads`.

Untuk memperbarui katalog pilihan kendaraan dari sumber Carsome, jalankan:

```bash
node frontend/scripts/scrape-carsome-catalog.mjs
```

Perintah tersebut memerlukan akses internet dan akan menulis ulang `frontend/public/data/carsome-vehicle-catalog.json`. Tidak diperlukan untuk menjalankan aplikasi biasa.

## Status integrasi

Tahap 2 sudah menyambungkan halaman publik, akun, penjual, dan admin ke backend NestJS/Prisma. Katalog, detail, wishlist, chat realtime, penawaran, test drive, ulasan, iklan, statistik, calon pembeli, serta master pengguna, merk, banner, dan artikel membaca dan menulis ke database.

Artikel, newsletter footer, formulir `/jual-mobil`, dan formulir `/tukar-tambah` kini memiliki endpoint dan tersimpan ke database. Pengajuan jual mobil dan tukar tambah tersimpan sebagai data masuk; belum ada halaman admin untuk meninjau pengajuan tersebut.

Untuk cakupan fitur dan kriteria produk, lihat [PRD-JB-MOBIL.md](./PRD-JB-MOBIL.md).

## Kontributor

- zhafif-17
- rizkyfitrahr13-oss
