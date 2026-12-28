# AUTONEX

AUTONEX adalah portal jual beli mobil seken yang mempertemukan penjual dan pembeli lewat katalog berinspeksi, simulasi cicilan, perbandingan mobil, chat realtime, dan pengajuan penawaran.

## Tangkapan Layar

### Katalog Mobil

![Katalog mobil AUTONEX](docs/screenshots/katalog-mobil.png)

### Detail Mobil

![Detail mobil AUTONEX](docs/screenshots/detail-mobil.png)

## Fitur Utama

- Listing mobil seken: katalog mobil dan detail kendaraan.
- Filter berdasarkan transmisi, tahun, dan merk, lengkap dengan pencarian dan urutan.
- Inspeksi kendaraan diisi oleh penjual sendiri pada iklannya.
- Simulasi cicilan leasing dengan input harga, DP, tenor, dan bunga flat per tahun.
- Chat dengan penjual di dalam website menggunakan Socket.io.
- Perbandingan harga, tahun, transmisi, kilometer, kota, dan ringkasan inspeksi hingga empat mobil.
- SEO: judul dan deskripsi halaman, data terstruktur mobil, sitemap, dan robots.
- Login menggunakan akun Google, dilanjutkan verifikasi kode 6 digit yang dikirim ke email.
- Peran Guest (Pengunjung), Buyer (Pembeli), Seller (Penjual), dan Admin (Administrator).
- Tanpa login: pengunjung dapat melihat beranda, katalog, detail kendaraan, pencarian dan filter, serta profil penjual.
- Pembeli: wishlist, menghubungi penjual, mengajukan penawaran, riwayat aktivitas, profil, permintaan test drive, dan ulasan setelah transaksi memenuhi syarat.
- Penjual: membuat iklan, mengunggah foto, mengelola informasi dan harga, mengedit atau menghapus iklan, mengatur status, melihat calon pembeli, menanggapi penawaran, melihat statistik iklan, dan mengelola profil penjual.
- Admin: mengelola akun pengguna, peran, status akun, master merk, banner, dan artikel.
- Formulir pengajuan jual mobil, tukar tambah, dan newsletter.
- Keamanan: verifikasi kode di-hash bcrypt, CSRF double-submit, rate limiting, validasi dan sanitasi input, CORS ketat, Helmet CSP, serta rahasia di berkas `.env`.

## Teknologi

- Frontend: Next.js App Router, React, TypeScript, Tailwind CSS.
- Backend: NestJS, Prisma, MySQL, Redis, BullMQ, Socket.io.
- Penyimpanan foto: folder `UPLOAD_DIR` di backend.

## Menjalankan di Lokal

Prasyarat: Node.js 20.9 atau lebih baru, npm, dan Docker atau Docker Compose. MySQL 8 dan Redis juga bisa dijalankan lewat Laragon.

1. Salin konfigurasi lingkungan:

   ```bash
   cp backend/.env.example backend/.env
   ```

   Sesuaikan `backend/.env` untuk MySQL dan Redis lokal, misalnya `DATABASE_URL="mysql://autonex:autonex_dev@127.0.0.1:3306/autonex"`, `SHADOW_DATABASE_URL="mysql://autonex:autonex_dev@127.0.0.1:3306/autonex_shadow"`, dan `REDIS_URL="redis://127.0.0.1:6379"`. Isi `JWT_SECRET` minimal 32 karakter acak, `GOOGLE_CLIENT_ID`, dan `UPLOAD_DIR="uploads"`. `SMTP_HOST` boleh dikosongkan di lokal, kode verifikasi akan ditulis ke log server.

   Siapkan `frontend/.env.local`:

   ```env
   API_INTERNAL_URL="http://127.0.0.1:4000"
   NEXT_PUBLIC_GOOGLE_CLIENT_ID="GANTI_DENGAN_CLIENT_ID_GOOGLE"
   NEXT_PUBLIC_SITE_URL="http://localhost:3000"
   ```

   `NEXT_PUBLIC_GOOGLE_CLIENT_ID` harus sama dengan `GOOGLE_CLIENT_ID` di backend.

2. Jalankan MySQL dan Redis:

   ```bash
   docker compose up -d mysql redis
   ```

   Database `autonex`, database bayangan `autonex_shadow`, pengguna `autonex`, dan kata sandi pengembangan disiapkan oleh `docker-compose.yml` serta `docker/mysql-init/01-shadow.sh`.

3. Instal dependensi dan jalankan migrasi Prisma:

   ```bash
   npm --prefix backend ci
   npm --prefix frontend ci
   npm --prefix backend run prisma:generate
   npm --prefix backend run prisma:deploy
   ```

   Untuk mengisi data contoh situs, jalankan `npm --prefix backend run db:seed`.

4. Jalankan API dan web di dua terminal:

   ```bash
   npm --prefix backend run start:dev
   ```

   ```bash
   npm --prefix frontend run dev
   ```

   Buka `http://localhost:3000`. API berjalan di `http://localhost:4000` dan diteruskan oleh rewrite Next.js pada `/api/*` dan `/uploads/*`.

## Variabel Lingkungan

Daftar variabel mengikuti `backend/.env.example`. Variabel `NEXT_PUBLIC_*`, `SITE_URL`, dan `NEXT_PUBLIC_API_URL` juga dibaca frontend atau dipakai untuk metadata.

| Variabel | Fungsi |
| --- | --- |
| `DATABASE_URL` | Koneksi MySQL Prisma, contoh `mysql://autonex:PASSWORD@mysql:3306/autonex`. |
| `SHADOW_DATABASE_URL` | Database bayangan untuk `prisma migrate dev`; opsional di produksi. |
| `REDIS_URL` | Koneksi Redis untuk antrean email BullMQ. |
| `MYSQL_ROOT_PASSWORD` | Kata sandi root untuk layanan MySQL Docker Compose. |
| `MYSQL_DATABASE` | Nama database yang dibuat layanan MySQL Docker Compose. |
| `MYSQL_USER` | Pengguna database yang dibuat layanan MySQL Docker Compose. |
| `MYSQL_PASSWORD` | Kata sandi pengguna database untuk layanan MySQL Docker Compose. |
| `JWT_SECRET` | Kunci tanda tangan JWT, minimal 32 karakter acak. |
| `GOOGLE_CLIENT_ID` | Client ID Google untuk verifikasi ID token di backend. |
| `SMTP_HOST` | Host SMTP pengirim email kode verifikasi; kosongkan untuk mode lokal. |
| `SMTP_PORT` | Port SMTP, contoh `587` dengan STARTTLS. |
| `SMTP_USER` | Pengguna SMTP. |
| `SMTP_PASS` | Kata sandi SMTP. |
| `MAIL_FROM` | Nama dan alamat pengirim email. |
| `CORS_ORIGIN` | Origin frontend yang diizinkan, dipisah koma. |
| `RATE_LIMIT_TTL` | Jendela rate limit dalam milidetik, default `60000`. |
| `RATE_LIMIT_LIMIT` | Jumlah permintaan maksimum per jendela, default `100`. |
| `UPLOAD_DIR` | Folder penyimpanan foto iklan, default `./uploads` di lokal atau `/app/uploads` di Docker. |
| `PORT` | Port API, default `4000`. |
| `TRUST_PROXY` | Isi `true` bila API berada di belakang reverse proxy nginx atau Caddy. |
| `NEXT_PUBLIC_API_URL` | Origin publik API dan WebSocket. Di produksi samakan dengan domain web agar cookie sesi dan CSRF tetap same-origin. |
| `NEXT_PUBLIC_SITE_URL` | Basis URL metadata, sitemap, dan robots di frontend. |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Client ID Google Identity Services di frontend. |
| `SITE_URL` | Basis URL sitemap dan metadata dari backend. |
| `API_INTERNAL_URL` | Alamat backend untuk rewrite Next.js, default `http://127.0.0.1:4000`. |

## Login dan Akun Contoh

Login hanya memakai akun Google. Setelah memilih akun Google, backend mengirim kode 6 digit ke email tersebut. Masukkan kode di `/verifikasi` untuk membuat sesi. Seed membuat akun contoh antara lain `admin@autonex.test`, `seller@autonex.test`, dan `buyer@autonex.test` dengan peran masing-masing; tidak ada login email dan kata sandi. Untuk menguji area Admin atau Penjual dengan akun Google Anda, ubah peran akun lewat Admin atau langsung di database.

Siapkan OAuth Client ID jenis **Web application** di Google Cloud Console (Google Identity Services):

- **Authorized JavaScript origins**: `http://localhost:3000` untuk lokal, dan `https://autonex.domain-anda.com` untuk produksi.
- **Authorized redirect URIs**: `http://localhost:3000` untuk lokal, dan `https://autonex.domain-anda.com` untuk produksi (alur tombol Google memakai ID token tanpa pengalihan, tetapi URI ini memudahkan verifikasi consent screen).

Client ID yang sama diisi ke `GOOGLE_CLIENT_ID` (backend), `NEXT_PUBLIC_GOOGLE_CLIENT_ID` (frontend/root `.env`), lalu build ulang web karena nilai `NEXT_PUBLIC_*` dibaca saat build.

## Perintah yang Tersedia

| Perintah | Fungsi |
| --- | --- |
| `npm --prefix frontend run dev` | Menjalankan web Next.js untuk pengembangan. |
| `npm --prefix frontend run build` | Membuat build produksi web. |
| `npm --prefix frontend start` | Menjalankan build produksi web. |
| `npm --prefix frontend run lint` | Menjalankan ESLint frontend. |
| `npm --prefix frontend run typecheck` | Memeriksa tipe TypeScript frontend. |
| `npm --prefix backend run start:dev` | Menjalankan API dengan pemantauan berkas. |
| `npm --prefix backend run build` | Membuat build produksi API. |
| `npm --prefix backend run start:prod` | Menjalankan build produksi API. |
| `npm --prefix backend run lint` | Menjalankan ESLint backend. |
| `npm --prefix backend run typecheck` | Memeriksa tipe TypeScript backend. |
| `npm --prefix backend run prisma:generate` | Membuat Prisma Client dari skema. |
| `npm --prefix backend run prisma:migrate` | Membuat dan menerapkan migrasi baru. |
| `npm --prefix backend run prisma:deploy` | Menerapkan migrasi yang sudah ada. |
| `npm --prefix backend run prisma:status` | Memeriksa status migrasi dan koneksi database. |
| `npm --prefix backend run db:seed` | Mengisi data contoh situs ke database. |

## Deploy ke VPS dengan Docker Compose

1. Siapkan VPS dengan Docker Engine, Docker Compose, domain, dan reverse proxy HTTPS seperti nginx atau Caddy. Arahkan satu domain publik ke VPS; reverse proxy meneruskan halaman web ke layanan web, lalu `/api`, `/uploads`, dan `/socket.io` ke layanan api.
2. Salin konfigurasi produksi:

   ```bash
   cp backend/.env.example backend/.env
   ```

   Isi nilai produksi di `backend/.env`:
   - `MYSQL_ROOT_PASSWORD` dan `MYSQL_PASSWORD` dengan kredensial kuat. `MYSQL_DATABASE` dan `MYSQL_USER` boleh tetap `autonex`.
   - `DATABASE_URL="mysql://autonex:PASSWORD_KUAT@mysql:3306/autonex"` dan `SHADOW_DATABASE_URL="mysql://autonex:PASSWORD_KUAT@mysql:3306/autonex_shadow"`, samakan dengan kredensial MySQL di atas.
   - `REDIS_URL="redis://redis:6379"`
   - `JWT_SECRET` hasil `openssl rand -hex 32`
   - `GOOGLE_CLIENT_ID` dan `NEXT_PUBLIC_GOOGLE_CLIENT_ID` dengan Client ID yang sama
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`
   - `CORS_ORIGIN="https://autonex.domain-anda.com"`
   - `SITE_URL="https://autonex.domain-anda.com"`, `NEXT_PUBLIC_SITE_URL="https://autonex.domain-anda.com"`, dan `NEXT_PUBLIC_API_URL="https://autonex.domain-anda.com"`
   - `UPLOAD_DIR="/app/uploads"`
   - `TRUST_PROXY="true"`

   Nilai `NEXT_PUBLIC_*` dan `SITE_URL` dibaca saat build image web. Samakan `NEXT_PUBLIC_API_URL` dengan domain web agar permintaan API dan koneksi Socket.io chat memakai origin yang sama dengan cookie sesi dan CSRF.
3. Jalankan seluruh layanan. Port `3000` dan `4000` hanya terikat ke `127.0.0.1` VPS, sedangkan `3306` dan `6379` juga terikat ke localhost:

   ```bash
   docker compose --env-file backend/.env up -d --build
   ```

   Volume `mysql_data` menyimpan data MySQL, `redis_data` menyimpan data Redis, sedangkan `uploads_data` menyimpan foto iklan di `UPLOAD_DIR`.
4. Terapkan migrasi database di container API:

   ```bash
   docker compose --env-file backend/.env exec api npm run prisma:deploy
   ```

   Isi data contoh bila diperlukan dengan `docker compose --env-file backend/.env exec api npm run db:seed`.
5. Atur DNS `autonex.domain-anda.com` ke IP VPS. Siapkan sertifikat Let's Encrypt, lalu pasang reverse proxy HTTPS. Contoh konfigurasi Nginx ada di `docs/nginx-autonex.conf.example`:

   ```bash
   sudo certbot certonly --standalone -d autonex.domain-anda.com
   sudo cp docs/nginx-autonex.conf.example /etc/nginx/conf.d/autonex.conf
   sudo nginx -t
   sudo systemctl reload nginx
   ```

   Ganti `domain-anda.com` di konfigurasi Nginx dan `backend/.env`. Tambahkan `https://autonex.domain-anda.com` ke Authorized JavaScript origins Client ID Google di Google Cloud Console. Setelah mengubah nilai `NEXT_PUBLIC_*` atau `SITE_URL`, build ulang web dengan `docker compose --env-file backend/.env up -d --build web`.

## Data dan Gambar

- `frontend/src/lib/data.ts`, `frontend/src/lib/banners.ts`, dan `frontend/src/lib/demo-accounts.ts` menjadi sumber data seed; halaman membaca data dari API.
- `frontend/public/data/carsome-vehicle-catalog.json` berisi pilihan merek, model, tahun, varian, mesin, dan transmisi untuk formulir kendaraan.
- `frontend/public/images/` menyimpan banner dan logo; foto mobil berasal dari unggahan penjual di `UPLOAD_DIR`.
- `docs/screenshots/` menyimpan tangkapan layar katalog dan detail mobil untuk README.
- `docs/ERD.md` dan `docs/ERD.png` menyimpan diagram relasi database AUTONEX.
