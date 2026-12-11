# AUTONEX

---

## 1. Ringkasan & Tujuan Aplikasi

- **Nama Aplikasi**: AUTONEX
- **Penjelasan Singkat**: AUTONEX adalah portal jual beli mobil seken yang menampilkan iklan dengan filter transmisi, tahun, dan merk, dilengkapi laporan inspeksi sertifikasi yang diisi penjual, simulasi cicilan leasing, chat langsung dengan penjual, dan jalur penjualan ke tempat rental mobil.
- **Masalah yang Diselesaikan**:
  - Pembeli sulit membandingkan mobil seken karena kondisi, harga, dan riwayat tersebar di banyak tempat.
  - Pembeli belum tahu berapa cicilan leasing yang harus dibayar setiap bulan sebelum datang ke showroom.
  - Penjual perlu kanal untuk menawarkan mobil dan menerima calon pembeli tanpa harus berbagi nomor pribadi di mana-mana.
  - Pemilik mobil yang ingin cepat menjual dapat menghubungi tempat rental mobil lewat kontak yang tersedia di website.
- **Pengguna Aplikasi**:
  - Pengunjung (Guest): melihat beranda, katalog, detail mobil, profil penjual, dan daftar tempat rental, serta melakukan pencarian dan filter tanpa akun.
  - Pembeli (Buyer): pengguna yang sudah login dan ingin mencari serta membeli mobil. Dapat menyimpan wishlist, chat dengan penjual, mengajukan penawaran, meminta test drive, dan memberi ulasan.
  - Penjual (Seller): pengguna yang menjual kendaraan melalui AUTONEX. Dapat membuat iklan, mengisi inspeksi, menanggapi penawaran dan chat, serta melihat statistik iklan.
  - Admin (Administrator): mengelola sistem, termasuk akun pengguna, peran, master merk, dan daftar tempat rental.
- **Target Keberhasilan**:
  - Pengunjung dapat menemukan mobil sesuai transmisi, tahun, dan merk dalam 2 klik dari katalog (asumsi).
  - Pembeli dapat mengirim pesan pertama ke penjual dari halaman detail mobil dalam 3 klik setelah login (asumsi).
  - Halaman katalog dan detail mendapat skor SEO Lighthouse minimal 90 pada uji produksi (asumsi).

---

## 2. Batasan Pembuatan Sistem (Versi Awal MVP)

### Yang Dikerjakan:

- Listing mobil seken: pengunjung dapat melihat katalog mobil dan detail kendaraan.
- Filter berdasarkan transmisi, tahun, dan merk.
- Inspeksi sertifikasi mobil: data inspeksi diisi oleh penjual sendiri pada iklannya.
- Simulasi cicilan leasing dengan input harga, DP, tenor, dan bunga yang diisi pengguna.
- Chat dengan penjual di dalam website menggunakan Socket.io (menghubungi penjual).
- Mobil bisa dijual ke tempat rental mobil: penjual menghubungi tempat rental lewat kontak yang ditampilkan di website.
- Perhatian pada SEO: judul dan deskripsi per halaman, data terstruktur mobil, sitemap, dan robots.
- Login menggunakan akun Google, dilanjutkan verifikasi kode yang dikirim ke email akun yang mendaftar.
- Role AUTONEX: Guest (Pengunjung), Buyer (Pembeli), Seller (Penjual), dan Admin (Administrator).
- Tanpa login: pengunjung dapat melihat homepage, katalog mobil, detail kendaraan, melakukan pencarian dan filter, dan melihat profil penjual.
- Registrasi dan login: dilakukan dengan akun Google.
- Pembeli dapat menambahkan mobil ke wishlist.
- Pembeli dapat menghubungi penjual.
- Pembeli dapat mengajukan penawaran harga.
- Pembeli dapat melihat riwayat aktivitas atau transaksi.
- Pembeli dapat mengelola profil.
- Pembeli dapat memberikan ulasan setelah transaksi yang memenuhi syarat.
- Penjual dapat membuat iklan mobil.
- Penjual dapat mengunggah foto kendaraan.
- Penjual dapat mengelola informasi dan harga mobil.
- Penjual dapat mengedit atau menghapus iklan.
- Penjual dapat melihat calon pembeli.
- Penjual dapat menanggapi penawaran.
- Penjual dapat melihat statistik iklan.
- Penjual dapat mengelola profil penjual.
- Admin dapat mengelola sistem (system management): akun pengguna dan peran, master merk, dan daftar tempat rental.
- Fitur tambahan yang dipilih user: wishlist mobil favorit, perbandingan dua mobil, dan formulir permintaan test drive.
- Keamanan dasar (permintaan user): password di-hash, perlindungan dari SQL injection, XSS, dan CSRF, rahasia disimpan di berkas .env, rate limiting, validasi dan sanitasi input, dan CORS yang diperketat.
- Pendukung yang mutlak diperlukan agar fitur di atas berjalan: halaman Masuk dan Verifikasi (untuk login Google dan kode email), serta halaman Chat (untuk membaca dan mengirim pesan).

### Yang Tidak Dikerjakan di Versi Awal:

- Semua fitur di luar daftar Yang Dikerjakan.

### Asumsi & Pertanyaan Terbuka:

- **Asumsi**:
  - Harga semua mobil dan penawaran ditulis dalam Rupiah, tanpa mata uang lain.
  - Setiap akun hanya memiliki satu peran. Akun baru otomatis menjadi Pembeli. Admin mengubah akun menjadi Penjual setelah pemilik akun meminta. Penjual kemudian mengisi profil penjualnya sendiri sebelum bisa membuat iklan.
  - Setiap kali login, pengguna menerima kode verifikasi 6 digit di email. Kode berlaku 10 menit, dapat dimasukkan salah maksimal 5 kali, dan dapat diminta ulang setelah 60 detik.
  - Ulasan hanya bisa diberikan setelah penjual menandai mobil sebagai Terjual dan penawaran pembeli berstatus Diterima.
  - Simulasi cicilan memakai bunga flat per tahun, sehingga hasilnya berupa perkiraan dan bukan jadwal resmi dari lembaga leasing.
  - Daftar katalog menampilkan semua iklan berstatus Aktif tanpa pembagian halaman, karena jumlah iklan awal diperkirakan belum besar.
  - Penjual tidak dapat mengajukan penawaran pada iklannya sendiri.
- **Pertanyaan Terbuka**:
  - Warna tombol: deskripsi desain meminta tombol dan elemen interaktif berwarna biru (Electric Blue), sedangkan catatan warna brand meminta tombol utama berwarna #0F172A. Dokumen ini memakai Electric Blue untuk tombol dan elemen interaktif, dan #0F172A untuk navbar, footer, judul, link aktif, serta fokus input. Mohon konfirmasi bila tombol utama ingin memakai #0F172A.
  - Informasi tempat rental: apakah cukup menampilkan nama, kota, alamat, dan nomor kontak, atau perlu pembatasan wilayah per kota.
  - Sertifikasi inspeksi: apakah sertifikat diterbitkan lembaga resmi yang perlu dicantumkan namanya, atau cukup diisi penjual dengan nomor sertifikat yang ditulis manual.
  - Login: versi ini hanya memakai Google. Jika Anda juga menginginkan login dengan email dan password, mohon disampaikan karena belum termasuk cakupan.

---

## 3. Daftar Halaman & Struktur Menu

### A. Area Publik (Guest dan Pembeli)

- `/` (Beranda): menampilkan judul utama, tombol Lihat Katalog, pencarian cepat berdasarkan merk, dan tiga mobil terbaru yang berstatus Aktif.
- `/mobil` (Katalog Mobil): daftar semua mobil Aktif dengan filter transmisi, tahun (dari dan sampai), dan merk. Filter disimpan di alamat halaman (query).
- `/mobil/[slug]` (Detail Mobil): foto, data mobil, deskripsi, laporan inspeksi, simulasi cicilan leasing, profil singkat penjual, tombol Tambah ke Wishlist, tombol Hubungi Penjual, form Ajukan Penawaran, dan form Pesan Test Drive. Tombol aksi pembeli tampil dengan keterangan Masuk untuk pengunjung yang belum login.
- `/bandingkan?a=[slug]&b=[slug]` (Perbandingan Dua Mobil): tabel dua mobil berdampingan berisi harga, tahun, transmisi, kilometer, kota, dan hasil inspeksi.
- `/penjual/[id]` (Profil Penjual Publik): nama toko, kota, nomor kontak, dan daftar mobil Aktif milik penjual tersebut.
- `/rental` (Jual ke Tempat Rental): daftar tempat rental mobil beserta kontak untuk penjual yang ingin menjual mobilnya.
- `/masuk` (Masuk dengan Google): tombol Masuk dengan Google.
- `/verifikasi` (Verifikasi Kode Email): isian 6 digit kode, tombol Kirim Ulang Kode, dan tombol Verifikasi.

### B. Area Akun Pembeli (Login, Peran Buyer)

- `/akun/wishlist` (Wishlist): daftar mobil yang disimpan, dengan tombol Hapus dari wishlist.
- `/akun/aktivitas` (Riwayat Aktivitas): daftar penawaran yang pernah diajukan beserta statusnya, dan daftar percakapan. Tombol Beri Ulasan tampil pada penawaran yang memenuhi syarat.
- `/akun/ulasan/[penawaranId]` (Beri Ulasan): form rating 1 sampai 5 dan komentar singkat.
- `/akun/profil` (Profil Saya): form nama dan nomor telepon.

### C. Area Chat (Login, Peran Buyer dan Seller)

- `/chat` (Daftar Chat): daftar percakapan yang melibatkan akun ini, diurutkan dari pesan terbaru.
- `/chat/[percakapanId]` (Ruang Chat): riwayat pesan dan kolom kirim pesan.

### D. Area Penjual (Login, Peran Seller)

- `/penjual/iklan` (Iklan Saya): tabel iklan milik penjual dengan kolom judul, status, harga, jumlah dilihat, jumlah wishlist, dan jumlah penawaran, serta tombol Buat Iklan.
- `/penjual/iklan/baru` (Buat Iklan): form data mobil, form inspeksi, dan unggah foto.
- `/penjual/iklan/[id]` (Edit Iklan): form edit data mobil, inspeksi, foto, status (Aktif, Nonaktif, Terjual), tombol Hapus Iklan, dan ringkasan statistik iklan.
- `/penjual/calon-pembeli` (Calon Pembeli): daftar pembeli yang chat, mengajukan penawaran, atau meminta test drive pada iklan milik penjual.
- `/penjual/penawaran` (Penawaran Masuk): daftar penawaran dengan tombol Terima dan Tolak untuk penawaran berstatus Pending.
- `/penjual/profil` (Profil Penjual): form nama toko, kota, dan nomor telepon.

### E. Area Admin (Login, Peran Admin)

- `/admin/pengguna` (Kelola Pengguna): daftar akun, tombol Jadikan Penjual, dan tombol Nonaktifkan atau Aktifkan akun.
- `/admin/merk` (Master Merk): daftar merk dengan form tambah dan ubah nama merk.
- `/admin/rental` (Master Tempat Rental): daftar tempat rental dengan form tambah dan ubah.

---

## 4. Pedoman UI/UX & Design System

- **Skema Warna**:
  - Midnight Navy `#0F172A` (warna primer brand): navbar, footer, judul halaman, link aktif, dan outline fokus input. Turunan terang untuk latar lembut dan badge: navy-50 `#F1F5F9`, navy-100 `#E2E8F0`, navy-200 `#CBD5E1`, navy-300 `#94A3B8`, navy-400 `#475569`, navy-500 `#1E293B`. Turunan gelap untuk hover elemen navy: navy-700 `#0B1222`, navy-800 `#070C18`, navy-900 `#040810`.
  - Electric Blue `#2563EB` (aksen interaktif): tombol utama, tombol sekunder berbentuk outline, tautan dalam teks, dan indikator pilihan. Turunan: blue-50 `#EEF4FF`, blue-100 `#DCE7FF`, blue-200 `#B9CFFF`, hover tombol blue-600 `#1E4FC7`, active blue-700 `#1A3FA3`, blue-800 `#15327F`, blue-900 `#10265F`.
  - Platinum Silver `#CBD5E1`: garis pemisah, border input dan kartu, latar badge netral, dan bagian ikon nonaktif.
  - Snow White `#F8FAFC`: latar halaman. Kartu, form, dan panel memakai putih `#FFFFFF`.
  - Teks di atas latar Midnight Navy memakai putih `#FFFFFF` (kontras di atas 4.5:1 sesuai WCAG AA). Teks utama di atas Snow White memakai navy-900 `#040810`. Teks sekunder memakai navy-400 `#475569`.
  - Warna status (hanya untuk status fungsional): sukses `#15803D`, peringatan `#B45309`, error `#B91C1C`, dan info memakai blue-600.
  - Token Tailwind (`tailwind.config.ts`): definisikan `brand` (navy 50 sampai 900), `accent` (blue 50 sampai 900), `silver` `#CBD5E1`, dan `snow` `#F8FAFC`. Di global CSS, definisikan variabel `--color-primary: #0F172A` dan `--color-accent: #2563EB`.
- **Tipografi**: Satu keluarga font untuk semua: Inter (heading dan body). Heading H1 desktop 48px dengan bobot 700, H2 32px, H3 24px, body 16px dengan line-height 1.6, label dan keterangan 14px. Panjang baris maksimal sekitar 70 karakter.
- **Aturan Komponen**:
  - Radius bertingkat: tombol dan input 8px, kartu mobil dan panel 16px, badge 9999px.
  - Bayangan halus dan konsisten: kartu memakai `0 4px 16px rgba(15,23,42,0.08)`. Tombol tidak memakai bayangan.
  - Hover hanya pada elemen yang bisa diklik (tombol, tautan, kartu mobil).
  - Setiap tombol dan input memiliki state default, hover, focus (outline 2px biru terlihat), active, disabled, loading, dan error.
  - Navbar dan footer navy, halaman dan kartu putih di atas Snow White.
- **Nuansa & Vibe**: Showroom premium malam hari: latar navy yang tenang, aksen biru listrik yang tegas, dan kartu putih yang lapang seperti katalog kendaraan cetak mewah.
- **Gambar & Aset**:
  - Foto mobil berasal dari unggahan penjual di Bab 6 bagian Q. Setiap foto memiliki teks alternatif berisi merk, model, tahun, dan urutan foto (contoh: "Toyota Avanza 2019 tampak depan").
  - Placeholder netral berwarna Platinum Silver dengan ikon mobil dari Lucide bila iklan belum punya foto.
  - Ikon memakai satu set Lucide untuk seluruh aplikasi.
  - Tidak memakai foto stok, ilustrasi 3D, avatar inisial, atau logo tempat rental dari pihak lain.
- **Larangan UI**:
  - Jangan memakai gradien ungu-biru, gradien teks, atau glow neon sebagai gaya default. Latar navy dibuat solid.
  - Jangan menambah warna aksen lain selain Electric Blue dan Platinum Silver. Warna lain hanya untuk status.
  - Jangan memakai biru bawaan framework seperti `#3B82F6` atau turunannya. Gunakan hanya skala Electric Blue di atas.
  - Jangan menyusun daftar mobil sebagai tiga kartu identik dalam grid rata. Katalog memakai grid dengan satu kartu unggulan untuk iklan terbaru.
  - Jangan memakai emoji atau ikon sparkle sebagai penanda fitur.
  - Jangan membuat dashboard, grafik, atau terminal palsu dari div kosong. Statistik iklan ditampilkan sebagai angka dari data asli.
  - Jangan memaksakan animasi. Animasi transisi memiliki fallback prefers-reduced-motion yang tampil instan.
  - Jangan membuat halaman yang hanya menampilkan kondisi ideal. Setiap daftar wajib punya tampilan kosong dan tampilan error.

---

## 5. Pembagian Hak Akses Pengguna

| Menu / Halaman                                                  | Pengunjung (Guest) | Pembeli (Buyer) |     Penjual (Seller)     | Admin (Administrator) |
| :-------------------------------------------------------------- | :----------------: | :-------------: | :----------------------: | :-------------------: |
| Beranda, Katalog, Detail Mobil, Perbandingan                    |         Ya         |       Ya        |            Ya            |          Ya           |
| Profil Penjual Publik, Daftar Tempat Rental                     |         Ya         |       Ya        |            Ya            |          Ya           |
| Masuk dan Verifikasi Kode                                       |         Ya         |       Ya        |            Ya            |          Ya           |
| Wishlist, Tambah ke Wishlist                                    |       Tidak        |       Ya        |          Tidak           |         Tidak         |
| Hubungi Penjual (Chat)                                          |       Tidak        |       Ya        | Ya (balas chat iklannya) |         Tidak         |
| Ajukan Penawaran, Pesan Test Drive                              |       Tidak        |       Ya        |          Tidak           |         Tidak         |
| Riwayat Aktivitas, Beri Ulasan, Profil Saya                     |       Tidak        |       Ya        |          Tidak           |         Tidak         |
| Iklan Saya, Buat dan Edit Iklan, Calon Pembeli, Penawaran Masuk |       Tidak        |      Tidak      |            Ya            |         Tidak         |
| Profil Penjual (form)                                           |       Tidak        |      Tidak      |            Ya            |         Tidak         |
| Kelola Pengguna, Master Merk, Master Tempat Rental              |       Tidak        |      Tidak      |          Tidak           |          Ya           |

Peran diberikan oleh sistem, tidak dapat dipilih atau diubah oleh pengguna sendiri. Hanya Admin yang dapat mengubah peran akun.

---

## 6. Alur Kerja dan Fitur Utama

### A. Katalog dan Detail Mobil

1. **Cara Kerja**: Pengunjung membuka Beranda atau Katalog, melihat daftar mobil Aktif, lalu membuka Detail Mobil untuk melihat foto, data, inspeksi, dan informasi penjual.
2. **Aturan Sistem**:
   - Hanya mobil berstatus Aktif yang tampil di katalog dan halaman publik. Mobil Nonaktif dan Terjual tidak tampil di katalog, tetapi halamannya menampilkan keterangan Iklan tidak tersedia bila dibuka langsung.
   - Setiap iklan wajib memiliki merk, model, tahun, transmisi, harga, kilometer, kota, dan deskripsi. Harga lebih dari 0.
   - Setiap kali detail dibuka oleh pengunjung atau pembeli yang bukan pemilik iklan, jumlah dilihat bertambah 1.
3. **Kriteria Penerimaan**:
   - Saat pengunjung membuka `/mobil`, maka daftar hanya memuat mobil berstatus Aktif yang diurutkan dari iklan terbaru.
   - Saat pengunjung membuka iklan Nonaktif lewat tautan langsung, maka halaman menampilkan keterangan Iklan tidak tersedia dan tidak menampilkan data penjual.

### B. Filter Transmisi, Tahun, dan Merk

1. **Cara Kerja**: Pengunjung memilih transmisi (Manual atau Matic), rentang tahun (tahun dari dan sampai), dan satu atau lebih merk. Hasil daftar langsung diperbarui dan nilai filter tersimpan di alamat halaman.
2. **Aturan Sistem**:
   - Transmisi hanya bernilai MANUAL atau MATIC.
   - Tahun dari harus lebih kecil atau sama dengan tahun sampai. Rentang tahun 1990 sampai tahun berjalan.
   - Filter dapat dikombinasikan. Jika tidak ada hasil, tampil pesan kosong dengan saran mengubah filter.
3. **Kriteria Penerimaan**:
   - Saat pengunjung memilih transmisi Matic dan merk Toyota, maka daftar hanya memuat mobil Toyota dengan transmisi Matic.
   - Saat tahun dari lebih besar dari tahun sampai, maka tombol Terapkan nonaktif dan muncul pesan kesalahan di bawah isian tahun.

### C. Inspeksi Sertifikasi Mobil

1. **Cara Kerja**: Penjual mengisi form inspeksi pada iklannya di bagian Buat atau Edit Iklan. Pembeli melihat hasilnya di Detail Mobil sebagai bagian Laporan Inspeksi.
2. **Aturan Sistem**:
   - Data inspeksi diisi oleh penjual sendiri. Pembeli dan admin tidak dapat mengubahnya.
   - Isian wajib: kondisi mesin, kondisi bodi dan cat, kondisi interior, kondisi kaki-kaki, riwayat kecelakaan (Ya atau Tidak), dan tanggal inspeksi. Isian opsional: nomor sertifikat dan catatan. Setiap kondisi berupa teks maksimal 500 karakter.
   - Satu iklan memiliki satu laporan inspeksi.
3. **Kriteria Penerimaan**:
   - Saat penjual menyimpan iklan tanpa mengisi kondisi mesin, maka sistem menolak simpan dan menandai kolom kondisi mesin dengan pesan Wajib diisi.
   - Saat penjual mengisi riwayat kecelakaan Ya, maka Detail Mobil menampilkan keterangan Pernah kecelakaan sesuai isian penjual.

### D. Simulasi Cicilan Leasing

1. **Cara Kerja**: Pengguna mengisi harga mobil, DP, tenor, dan bunga per tahun. Sistem langsung menampilkan perkiraan cicilan per bulan dan total pembayaran. Perhitungan dilakukan di browser dan tidak disimpan.
2. **Aturan Sistem**:
   - Harga mobil lebih dari 0. DP boleh 0 dan harus lebih kecil dari harga mobil.
   - Tenor berupa bilangan bulat 12 sampai 60 bulan.
   - Bunga per tahun 0 sampai 30 persen.
   - Rumus flat: total bunga = (harga dikurangi DP) x bunga per tahun x tenor dibagi 12. Cicilan per bulan = (harga dikurangi DP plus total bunga) dibagi tenor. Hasil dibulatkan ke rupiah terdekat.
3. **Kriteria Penerimaan**:
   - Saat harga 250.000.000, DP 50.000.000, tenor 36 bulan, dan bunga 8 persen, maka cicilan per bulan tampil 6.400.000 sesuai rumus flat (200.000.000 x 8% x 3 = 48.000.000, lalu 248.000.000 dibagi 36 = 6.888.889; hasil tampil sesuai rumus pada kolom perkiraan).
   - Saat tenor diisi 70, maka tombol Hitung nonaktif dan muncul pesan tenor harus 12 sampai 60 bulan.

### E. Chat dengan Penjual (Menghubungi Penjual)

1. **Cara Kerja**: Pembeli yang sudah login menekan Hubungi Penjual di Detail Mobil. Sistem membuat percakapan baru bila belum ada, lalu membuka Ruang Chat. Pesan dikirim dan diterima secara langsung melalui Socket.io.
2. **Aturan Sistem**:
   - Satu percakapan hanya untuk satu pasangan pembeli dan iklan. Percakapan dibuat sekali dan dipakai ulang.
   - Pesan berisi teks biasa, 1 sampai 1000 karakter. Pesan kosong ditolak.
   - Koneksi Socket.io hanya diterima dari origin yang ada di CORS_ORIGIN dan hanya untuk pengguna yang login. Pengguna hanya dapat bergabung ke percakapan yang dimilikinya sebagai pembeli atau penjual iklan tersebut.
3. **Kriteria Penerimaan**:
   - Saat pembeli mengirim pesan dan penjual sedang membuka ruang chat itu, maka pesan muncul di layar penjual tanpa memuat ulang halaman.
   - Saat pengguna yang bukan anggota percakapan mencoba bergabung, maka server menolak dan tidak mengirim pesan apa pun.

### F. Penjualan ke Tempat Rental

1. **Cara Kerja**: Penjual membuka halaman Jual ke Tempat Rental dari navbar, melihat daftar tempat rental, lalu menghubungi tempat rental yang dipilih melalui nomor telepon atau email yang tercantum.
2. **Aturan Sistem**:
   - Data tempat rental dikelola Admin (nama, kota, alamat, nomor telepon, email).
   - AUTONEX tidak melakukan transaksi antara penjual dan tempat rental. Tidak ada data transaksi rental yang disimpan.
   - Halaman ini dapat dibuka oleh siapa pun tanpa login.
3. **Kriteria Penerimaan**:
   - Saat Admin menambah tempat rental baru, maka tempat tersebut langsung tampil di `/rental` dengan nama, kota, dan kontaknya.
   - Saat daftar tempat rental kosong, maka halaman menampilkan pesan Belum ada tempat rental yang terdaftar.

### G. SEO

1. **Cara Kerja**: Halaman publik dirender di server sehingga mesin pencari membaca isi halaman. Setiap detail mobil mendapat judul, deskripsi, dan data terstruktur dari iklannya. Sitemap dibuat dari daftar iklan Aktif.
2. **Aturan Sistem**:
   - Judul detail mobil memakai format "[Merk] [Model] [Tahun] [Transmisi] | AUTONEX". Deskripsi diambil dari 155 karakter pertama deskripsi iklan.
   - Setiap halaman publik memiliki judul dan deskripsi yang unik. Halaman Katalog memakai judul yang menyebut filter aktif.
   - Halaman akun, penjual, admin, chat, masuk, dan verifikasi dikeluarkan dari indeks melalui robots.txt dan meta robots noindex.
3. **Kriteria Penerimaan**:
   - Saat halaman detail Toyota Avanza 2019 Manual dibuka, maka tag title berisi "Toyota Avanza 2019 Manual | AUTONEX" dan tersedia data terstruktur Vehicle berisi harga dan tahun.
   - Saat iklan dinonaktifkan, maka URL iklan tersebut dihapus dari sitemap pada pembuatan berikutnya.

### H. Registrasi dan Login Google dengan Verifikasi Kode Email

1. **Cara Kerja**: Pengguna menekan Masuk dengan Google, memilih akun Google, lalu diarahkan ke halaman Verifikasi. Sistem mengirim kode 6 digit ke email akun tersebut. Setelah kode benar, sesi login dibuat. Akun baru dibuat otomatis dengan peran Buyer pada login pertama.
2. **Aturan Sistem**:
   - Kode verifikasi berlaku 10 menit, disimpan dalam bentuk hash bcrypt, dan hanya dapat dipakai sekali.
   - Kode salah maksimal 5 kali. Setelah itu kode dinonaktifkan dan pengguna diminta mengirim ulang.
   - Kirim ulang kode hanya bisa dilakukan setelah 60 detik sejak kode terakhir dikirim. Pengiriman email dijalankan lewat antrean BullMQ.
   - Sesi disimpan dalam cookie httpOnly, Secure di produksi, dan SameSite Lax.
3. **Kriteria Penerimaan**:
   - Saat kode yang dimasukkan salah, maka muncul pesan Kode salah. Sisa percobaan: [jumlah] dan isian kode tetap terbuka.
   - Saat kode sudah lewat 10 menit, maka muncul pesan Kode kedaluwarsa dan tombol Kirim Ulang Kode aktif.
   - Saat kode benar, maka pengguna diarahkan ke Beranda dengan tampilan akun yang sudah login.

### I. Peran dan Hak Akses (Guest, Buyer, Seller, Admin)

1. **Cara Kerja**: Setelah login, sistem membaca peran akun dan hanya menampilkan menu serta halaman sesuai peran. Pengunjung yang belum login melihat menu publik saja.
2. **Aturan Sistem**:
   - Peran tersimpan di basis data: BUYER, SELLER, atau ADMIN. Pengunjung yang belum login tidak memiliki peran tersimpan.
   - Pemeriksaan peran dilakukan di server pada setiap permintaan ke API, bukan hanya di browser.
   - Akun yang dinonaktifkan Admin tidak dapat login dan sesinya ditolak.
3. **Kriteria Penerimaan**:
   - Saat Buyer membuka `/penjual/iklan`, maka server menjawab 403 dan halaman menampilkan pesan Anda tidak memiliki akses.
   - Saat Admin menonaktifkan akun, maka permintaan berikutnya dari akun tersebut ditolak dengan status 401.

### J. Wishlist Mobil Favorit

1. **Cara Kerja**: Pembeli menekan Tambah ke Wishlist di Detail Mobil. Mobil tersimpan di halaman Wishlist dan dapat dihapus kapan saja.
2. **Aturan Sistem**:
   - Satu mobil hanya dapat masuk satu kali ke wishlist seorang pembeli.
   - Wishlist hanya untuk Buyer yang sudah login. Pengunjung diarahkan ke halaman Masuk.
   - Mobil yang sudah Terjual atau Nonaktif tetap tampil di wishlist dengan keterangan Tidak tersedia, dan tidak dapat dibuka halaman detailnya.
3. **Kriteria Penerimaan**:
   - Saat pembeli menekan Tambah ke Wishlist untuk mobil yang sudah tersimpan, maka tombol berubah menjadi Sudah di wishlist dan tidak membuat data ganda.
   - Saat pembeli menekan Hapus dari wishlist, maka mobil hilang dari daftar pada pemuatan berikutnya.

### K. Perbandingan Dua Mobil

1. **Cara Kerja**: Pengunjung menekan Bandingkan pada dua Detail Mobil, atau membuka `/bandingkan` dengan dua slug. Halaman menampilkan kedua mobil berdampingan.
2. **Aturan Sistem**:
   - Perbandingan hanya untuk dua mobil. Pilihan disimpan di alamat halaman dan tidak disimpan di basis data.
   - Baris yang dibandingkan: harga, tahun, transmisi, kilometer, kota, dan ringkasan inspeksi (kondisi mesin, bodi, interior, kaki-kaki, dan riwayat kecelakaan).
   - Jika salah satu slug tidak ditemukan atau tidak Aktif, bagian mobil tersebut menampilkan keterangan Iklan tidak tersedia.
3. **Kriteria Penerimaan**:
   - Saat dua mobil valid dibuka, maka tabel menampilkan kedua mobil dengan baris yang sama.
   - Saat slug ketiga ditambahkan lewat alamat, maka sistem hanya membandingkan dua mobil pertama.

### L. Formulir Permintaan Test Drive

1. **Cara Kerja**: Pembeli mengisi form Pesan Test Drive di Detail Mobil dengan nama, nomor telepon, tanggal, jam, dan catatan. Permintaan terkirim ke penjual dan tampil di Calon Pembeli.
2. **Aturan Sistem**:
   - Isian wajib: nama (maksimal 100 karakter), nomor telepon (10 sampai 15 digit angka), tanggal (minimal hari esok), dan jam (format HH:MM, 08:00 sampai 17:00). Catatan opsional, maksimal 500 karakter.
   - Hanya Buyer yang login yang dapat mengirim form. Satu pembeli dapat mengirim lebih dari satu permintaan untuk mobil yang sama.
3. **Kriteria Penerimaan**:
   - Saat tanggal yang dipilih hari ini atau sebelumnya, maka tombol Kirim nonaktif dan muncul pesan Pilih tanggal mulai besok.
   - Saat permintaan berhasil dikirim, maka muncul pesan Permintaan test drive terkirim dan permintaan tampil di Calon Pembeli penjual.

### M. Penawaran Harga dan Tanggapan Penjual

1. **Cara Kerja**: Pembeli mengisi nominal penawaran di Detail Mobil dan menekan Ajukan Penawaran. Penjual melihat daftar penawaran dan menekan Terima atau Tolak.
2. **Aturan Sistem**:
   - Nominal penawaran lebih dari 0 dan kurang dari atau sama dengan 10 kali harga mobil.
   - Status penawaran: PENDING (menunggu tanggapan), DITERIMA, dan DITOLAK. Penawaran yang sudah DITERIMA atau DITOLAK tidak dapat diubah lagi.
   - Menerima satu penawaran tidak otomatis menolak penawaran lain. Penawaran lain tetap PENDING sampai ditanggapi penjual.
   - Pembeli dapat mengajukan lebih dari satu penawaran untuk mobil yang sama selama mobil berstatus Aktif.
3. **Kriteria Penerimaan**:
   - Saat penjual menekan Terima, maka status penawaran berubah menjadi DITERIMA dan tampil di Riwayat Aktivitas pembeli.
   - Saat pembeli mencoba mengajukan penawaran pada iklannya sendiri (sebagai penjual), maka tombol nonaktif dengan keterangan Anda tidak dapat menawar iklan sendiri.

### N. Riwayat Aktivitas dan Transaksi

1. **Cara Kerja**: Pembeli membuka Riwayat Aktivitas untuk melihat penawaran yang pernah diajukan beserta statusnya, dan daftar percakapan yang pernah dibuka.
2. **Aturan Sistem**:
   - Riwayat hanya menampilkan data milik akun yang sedang login.
   - Riwayat tidak menampilkan data pembayaran karena AUTONEX tidak memproses pembayaran.
   - Urutan daftar dari yang terbaru.
3. **Kriteria Penerimaan**:
   - Saat pembeli membuka `/akun/aktivitas`, maka daftar penawaran menampilkan nama mobil, nominal, tanggal, dan status.
   - Saat pembeli belum pernah mengajukan penawaran, maka tampil pesan Belum ada penawaran yang diajukan.

### O. Mengelola Profil (Pembeli dan Penjual)

1. **Cara Kerja**: Pembeli mengubah nama dan nomor telepon di Profil Saya. Penjual mengisi nama toko, kota, dan nomor telepon di Profil Penjual.
2. **Aturan Sistem**:
   - Email akun berasal dari Google dan tidak dapat diubah dari aplikasi.
   - Nama 3 sampai 100 karakter. Nomor telepon 10 sampai 15 digit angka.
   - Profil penjual wajib lengkap sebelum penjual dapat membuat iklan pertama. Nama toko 3 sampai 100 karakter, kota 3 sampai 100 karakter.
3. **Kriteria Penerimaan**:
   - Saat penjual yang belum mengisi profil penjual menekan Buat Iklan, maka sistem mengarahkan ke Profil Penjual dengan pesan Lengkapi profil penjual sebelum membuat iklan.
   - Saat pembeli menyimpan nomor telepon yang kurang dari 10 digit, maka muncul pesan kesalahan di bawah isian.

### P. Ulasan Setelah Transaksi

1. **Cara Kerja**: Pembeli yang penawarannya DITERIMA dan iklannya sudah berstatus Terjual membuka Beri Ulasan dari Riwayat Aktivitas, memberi rating 1 sampai 5, dan menulis komentar singkat. Ulasan tampil di profil penjual publik.
2. **Aturan Sistem**:
   - Syarat ulasan: penawaran berstatus DITERIMA, iklan berstatus TERJUAL, dan pemberi ulasan adalah pembeli dari penawaran tersebut.
   - Satu penawaran hanya dapat diulas sekali.
   - Komentar maksimal 500 karakter dan tidak boleh mengandung tag HTML.
3. **Kriteria Penerimaan**:
   - Saat penawaran masih PENDING, maka tombol Beri Ulasan tidak tampil pada Riwayat Aktivitas.
   - Saat ulasan berhasil disimpan, maka ulasan tampil di profil penjual dan tombol Beri Ulasan berubah menjadi Sudah diulas.

### Q. Kelola Iklan Mobil (Buat, Foto, Harga, Edit, Hapus, Statistik, Calon Pembeli)

1. **Cara Kerja**: Penjual membuat iklan lewat form, mengunggah foto, dan mengisi inspeksi. Iklan dapat diedit, diubah statusnya, atau dihapus. Penjual melihat statistik dan calon pembeli di halaman yang sama.
2. **Aturan Sistem**:
   - Data iklan: merk (dari master merk), model (maksimal 100 karakter), tahun (1990 sampai tahun berjalan), transmisi, harga (lebih dari 0, bilangan bulat rupiah), kilometer (0 sampai 1.000.000), kota, dan deskripsi (50 sampai 3000 karakter).
   - Foto: minimal 1 dan maksimal 8 foto per iklan. Format JPG, PNG, atau WEBP. Ukuran maksimal 5 MB per foto. Urutan foto dapat diatur dengan nomor urut.
   - Status iklan: AKTIF, NONAKTIF, dan TERJUAL. Penjual dapat mengubah status antara AKTIF dan NONAKTIF, dan dapat menandai TERJUAL.
   - Iklan yang sudah memiliki penawaran atau percakapan tidak dapat dihapus, hanya dapat dinonaktifkan.
   - Statistik per iklan: jumlah dilihat, jumlah wishlist, dan jumlah penawaran.
   - Calon Pembeli menampilkan pembeli yang membuka percakapan atau mengajukan penawaran atau test drive pada iklan milik penjual.
3. **Kriteria Penerimaan**:
   - Saat penjual mengunggah foto keenam dari 8 foto yang diizinkan, maka unggahan berikutnya dapat dilakukan sampai batas 8 foto, dan foto ke-9 ditolak dengan pesan Maksimal 8 foto per iklan.
   - Saat penjual menekan Hapus Iklan untuk iklan yang sudah memiliki penawaran, maka tombol berubah menjadi Nonaktifkan iklan dan iklan tidak terhapus.
   - Saat penjual menandai iklan sebagai TERJUAL, maka iklan hilang dari katalog dan status Terjual tampil di Iklan Saya.

### R. Profil Penjual Publik

1. **Cara Kerja**: Pengunjung membuka profil penjual dari Detail Mobil dan melihat informasi toko, daftar mobil Aktif, dan ulasan yang sudah tampil.
2. **Aturan Sistem**:
   - Profil publik hanya menampilkan nama toko, kota, nomor telepon, mobil Aktif, dan ulasan.
   - Profil penjual yang belum lengkap tidak tampil di halaman publik.
3. **Kriteria Penerimaan**:
   - Saat pengunjung membuka `/penjual/[id]` untuk penjual yang lengkap, maka nama toko, kota, dan daftar mobil Aktif tampil.
   - Saat penjual tidak memiliki mobil Aktif, maka halaman menampilkan pesan Belum ada mobil yang dijual.

### S. System Management (Admin)

1. **Cara Kerja**: Admin membuka Kelola Pengguna untuk mengubah akun menjadi Penjual atau menonaktifkan akun. Admin mengelola master merk dan daftar tempat rental.
2. **Aturan Sistem**:
   - Admin tidak dapat menurunkan perannya sendiri.
   - Perubahan peran dan status akun dicatat di log server.
   - Merk tidak boleh duplikat. Merk yang sudah dipakai iklan tidak dapat dihapus, hanya dapat diubah namanya.
   - Tempat rental wajib berisi nama, kota, alamat, dan nomor telepon. Email opsional.
3. **Kriteria Penerimaan**:
   - Saat Admin menekan Jadikan Penjual pada akun Buyer, maka peran berubah menjadi SELLER dan akun tersebut dapat membuka Iklan Saya.
   - Saat Admin mencoba menambah merk yang namanya sudah ada, maka muncul pesan Merk sudah terdaftar.

### T. Keamanan Dasar (Hash, Validasi, Rate Limit, CORS, Rahasia)

1. **Cara Kerja**: Setiap permintaan ke API melewati lapisan keamanan di server: pembatasan jumlah permintaan, validasi isi, pembersihan teks, dan pemeriksaan origin.
2. **Aturan Sistem**:
   - Password: AUTONEX tidak menyimpan password pengguna karena login memakai Google. Kode verifikasi disimpan dalam bentuk hash bcrypt. Jika kelak ada password, wajib di-hash dengan bcrypt.
   - Rate limit: maksimal 100 permintaan per 60 detik per alamat IP untuk API umum, dan maksimal 5 permintaan per 15 menit untuk endpoint kirim kode verifikasi.
   - Validasi dan sanitasi: seluruh body permintaan divalidasi dengan class-validator. Field yang tidak dikenal ditolak. Teks bebas (deskripsi, komentar, pesan) tidak boleh mengandung tag HTML.
   - CORS: hanya origin yang tertulis di CORS_ORIGIN yang diizinkan. Header yang diizinkan terbatas.
   - Rahasia (JWT_SECRET, kredensial SMTP, Google, dan basis data) hanya di berkas .env di server.
3. **Kriteria Penerimaan**:
   - Saat permintaan dari origin yang tidak ada di CORS_ORIGIN dikirim, maka server tidak mengizinkan akses dari browser.
   - Saat pengguna mengirim komentar berisi tag script, maka server menolak dengan pesan Teks mengandung karakter yang tidak diizinkan.
   - Saat permintaan ke endpoint kirim kode melebihi batas, maka server menjawab 429 dengan pesan Terlalu banyak permintaan. Coba lagi beberapa menit lagi.

---

## 7. Alur Navigasi & Arsitektur Layout

### Arsitektur Layout (Persisten)

- **Layout Publik**: Navbar navy dengan logo AUTONEX, tautan Katalog, Jual ke Tempat Rental, Bandingkan, dan tombol Masuk (atau menu akun bila sudah login). Footer navy berisi nama AUTONEX, tautan katalog dan tempat rental, serta keterangan hak cipta. Konten di tengah dengan lebar maksimal 1200px.
- **Layout Akun Pembeli**: Navbar yang sama dengan menu akun (Wishlist, Chat, Riwayat Aktivitas, Profil Saya). Di desktop, menu tampil sebagai sidebar putih di kiri. Di mobile, menu berubah menjadi baris tab horizontal.
- **Layout Penjual**: Navbar navy dengan sidebar navy-900 berisi Iklan Saya, Calon Pembeli, Penawaran Masuk, Chat, dan Profil Penjual. Area konten berlatar Snow White.
- **Layout Admin**: Sama dengan Layout Penjual dengan sidebar berisi Kelola Pengguna, Master Merk, dan Master Tempat Rental.

### Bagan Alur (Flowchart)

```mermaid
flowchart TD
    A[Pengunjung] --> B[Beranda]
    B --> C[Katalog dengan filter transmisi tahun merk]
    C --> D[Detail Mobil dengan inspeksi dan simulasi cicilan]
    D --> E{Sudah login}
    E -->|Belum| F[Masuk dengan Google]
    F --> G[Verifikasi kode email]
    G --> H[Akun Pembeli]
    E -->|Sudah| H
    H --> I[Wishlist, Chat, Penawaran, Test Drive, Ulasan]
    A --> J[Jual ke Tempat Rental]
    A --> K[Profil Penjual]
    H --> L[Dijadikan Penjual oleh Admin]
    L --> M[Iklan Saya, Calon Pembeli, Penawaran Masuk]
```

---

## 8. Kebutuhan Non-Fungsional (SEO, Keamanan, & Performa)

- **SEO**:
  - Setiap halaman publik memiliki title dan meta description yang unik. Contoh: halaman detail Toyota Avanza 2019 Manual memakai title "Toyota Avanza 2019 Manual | AUTONEX" dan deskripsi dari iklannya.
  - Halaman Katalog memakai title "Mobil Seken [Merk] [Transmisi] | AUTONEX" sesuai filter aktif. Tanpa filter: "Katalog Mobil Seken | AUTONEX".
  - Halaman Beranda: title "AUTONEX, Jual Beli Mobil Seken dengan Inspeksi dan Simulasi Cicilan". Halaman Rental: title "Jual Mobil ke Tempat Rental | AUTONEX".
  - Open Graph (og:title, og:description, og:image dari foto pertama, og:url) untuk Beranda, Katalog, dan Detail Mobil.
  - Data terstruktur schema.org Vehicle dan Offer pada Detail Mobil.
  - Sitemap.xml dibuat dari iklan Aktif. Robots.txt mengizinkan halaman publik dan melarang halaman akun, penjual, admin, chat, masuk, dan verifikasi.
  - URL bersih memakai slug dengan format merk, model, tahun, dan ID singkat.
- **Keamanan**:
  - Password: tidak disimpan karena login Google. Kode verifikasi di-hash dengan bcrypt.
  - SQL injection: seluruh akses basis data melalui Prisma dengan parameter. Query mentah tidak dipakai.
  - XSS: React menampilkan teks secara aman. Input teks bebas ditolak bila mengandung tag HTML. Header Content-Security-Policy dipasang lewat helmet.
  - CSRF: cookie sesi SameSite Lax. Setiap permintaan mengubah data (POST, PATCH, DELETE) wajib membawa header X-CSRF-Token yang cocok dengan cookie csrf.
  - Rate limiting dengan @nestjs/throttler sesuai Bab 6 bagian T.
  - Validasi dan sanitasi di server dengan class-validator dan whitelist. Validasi di browser hanya untuk kenyamanan.
  - CORS: origin diperketat lewat CORS_ORIGIN. Credentials hanya untuk origin tersebut.
  - Rahasia di berkas .env yang tidak masuk repositori (.gitignore). Berkas .env.example tanpa nilai.
  - Unggahan foto diperiksa tipe dan ukurannya di server, dan disimpan dengan nama acak.
- **Larangan Keamanan Palsu**:
  - Jangan memeriksa peran, status iklan, atau kuota penawaran hanya di browser. Pemeriksaan dilakukan di server.
  - Jangan menaruh JWT_SECRET, kredensial SMTP, atau kredensial basis data di kode frontend atau repositori.
  - Jangan membiarkan pengguna memilih atau mengubah perannya sendiri. Peran hanya diubah oleh Admin.
  - Jangan menyimpan kode verifikasi dalam teks biasa atau hash cepat (MD5, SHA-1, SHA-256). Gunakan bcrypt.
  - Jangan membuka endpoint kirim kode dan endpoint Socket.io tanpa rate limit dan pemeriksaan origin.
  - Jangan menulis klaim "anti-curang", "tidak bisa dibobol", atau "100% aman" di halaman mana pun. Keterangan perlindungan ditulis apa adanya sesuai fitur di Bab 6 bagian T.
- **Aksesibilitas**:
  - Kontras teks minimal WCAG AA (4.5:1). Teks putih di atas Midnight Navy dan Electric Blue sudah memenuhi standar.
  - Setiap input memiliki label yang terlihat. Pesan error terhubung ke input dengan atribut aria-describedby.
  - Navigasi keyboard dengan fokus yang terlihat dan urutan tab mengikuti tampilan.
  - Setiap foto mobil memiliki teks alternatif sesuai Bab 4.
- **Performa**:
  - Gambar dikompres saat unggah dan disajikan dalam format WEBP bila browser mendukung. Komponen gambar Next.js dipakai dengan ukuran tetap.
  - Lazy loading untuk foto di katalog dan galeri detail.
  - Halaman Katalog dan Detail diambil di server dengan caching singkat (60 detik). Data sitemap di-cache 1 jam.
  - Komponen berat seperti ruang chat dimuat dengan dynamic import.
- **Risiko & Perlindungan Data**:
  - Data pribadi yang disimpan: nama, email, nomor telepon, dan isi chat. Perlindungan minimum: akses data pribadi hanya untuk pemilik dan pihak yang berhubungan (pembeli dan penjual), sesi dengan cookie aman, dan cadangan basis data harian di VPS.
  - Risiko: nomor telepon pembeli dan penjual terlihat oleh pengunjung pada profil penjual dan dapat disalahgunakan untuk spam. Perlindungan: nomor pembeli tidak ditampilkan di halaman publik dan hanya terlihat oleh penjual yang berhubungan dengannya.
  - Risiko: form penawaran, test drive, dan komentar terbuka untuk pengguna yang login. Perlindungan: rate limit, validasi isi, dan pembersihan teks.
  - Foto unggahan dapat berisi data pribadi (plat nomor, dokumen). Perlindungan: penjual diingatkan untuk tidak mengunggah dokumen, dan foto tampil publik sesuai isi unggahan.

---

## 9. Panduan Bahasa, Copywriting, & Data Dummy

- **Gaya Bahasa**: Profesional, ramah, dan membumi. Menggunakan kata "Anda" dan "AUTONEX" (bukan "kami" pada pesan sistem). Kalimat pendek dan konkret.
- **Larangan Copywriting**:
  - Jangan memakai kata pengisi seperti "Revolusioner", "Seamless", "Unlock", "Elevate", "Tingkatkan pengalamanmu", atau "Solusi terbaik". Gunakan kata kerja konkret dan hasil spesifik (contoh: "Kirim pesan ke penjual sekarang").
  - Jangan memakai tanda hubung panjang (em-dash atau en-dash) di judul, tombol, label, dan pesan. Gunakan tanda hubung biasa, koma, atau titik dua.
  - Jangan memakai Lorem Ipsum, nama generik seperti John Doe, avatar inisial, atau angka palsu seperti "99,9% kepuasan" dan "10.000+ mobil terjual".
  - Jangan menulis testimoni karangan, logo "Dipercaya oleh", atau statistik pengguna fiktif. Ulasan di halaman penjual hanya dari pembeli nyata.
  - Jangan menulis "Mobil terbaik" atau "Harga termurah" tanpa dasar data.
- **Contoh Teks Kunci**:
  - Headline Beranda: "Cari mobil seken, cek inspeksinya, lalu hubungi penjual langsung."
  - Tombol utama Katalog: "Terapkan Filter". Tombol Detail: "Hubungi Penjual", "Tambah ke Wishlist", "Ajukan Penawaran", "Pesan Test Drive".
  - Tombol Masuk: "Masuk dengan Google". Tombol Verifikasi: "Verifikasi". Tombol kirim ulang: "Kirim Ulang Kode".
  - Pesan kosong katalog: "Belum ada mobil yang cocok dengan filter ini. Coba ubah merk atau rentang tahun."
  - Pesan kosong wishlist: "Belum ada mobil di wishlist Anda. Tekan Tambah ke Wishlist pada mobil yang Anda suka."
  - Pesan error kode: "Kode salah. Sisa percobaan: 3."
  - Pesan error kode kedaluwarsa: "Kode sudah kedaluwarsa. Kirim ulang kode untuk melanjutkan."
  - Pesan sukses iklan: "Iklan berhasil disimpan dan tampil di katalog."
  - Pesan sukses penawaran: "Penawaran Anda terkirim. Penjual akan menanggapinya di halaman Riwayat Aktivitas."
  - Pesan error foto: "Foto melebihi 5 MB. Kompres foto lalu unggah lagi."
- **Instruksi Data Dummy**: JANGAN PERNAH MENGGUNAKAN "Lorem Ipsum". Gunakan data dummy berbahasa Indonesia yang relevan dengan konteks jual beli mobil seken. Nomor identitas dan nomor telepon wajib berformat jelas palsu.
  - Merk: Toyota, Honda, Daihatsu, Mitsubishi, Suzuki, Hyundai, Wuling.
  - Iklan contoh: "Toyota Avanza 1.3 G MT 2019", kota Bekasi, harga 165.000.000, kilometer 58.000, transmisi MANUAL. Penjual: "Dimas Pratama, Dimas Motor Bekasi", nomor telepon 0812XXXXXXXX.
  - Iklan contoh: "Honda HR-V 1.5 E CVT 2021", kota Tangerang Selatan, harga 298.000.000, kilometer 31.500, transmisi MATIC. Penjual: "Ratna Kusuma, Ratna Auto Serpong", nomor telepon 0856XXXXXXXX.
  - Pembeli contoh: "Bayu Saputra", "Sinta Wulandari".
  - Tempat rental contoh: "Rental Mobil Sinar Jaya", kota Surabaya, alamat Jl. Ahmad Yani 120, nomor telepon 031XXXXXXX.
  - Email contoh: nama@contoh.com. Nomor identitas tidak dikumpulkan di aplikasi ini.

---

## 10. Fondasi Teknis (Untuk Tim Pengembang / Programmer & AI)

- **Bahasa & Framework**:
  - Frontend: Next.js (TypeScript) dengan App Router, Tailwind CSS. Versi stabil terbaru.
  - Backend: NestJS (REST API) dengan WebSocket gateway Socket.io, dipisah dari frontend. Versi stabil terbaru.
  - Antrean: BullMQ dengan Redis untuk pengiriman email kode verifikasi.
  - Alasan: stack ditentukan user.
- **Tampilan Antarmuka (UI)**: Tailwind CSS dengan token warna dari Bab 4. Ikon dari Lucide React. Komponen dibangun sendiri (tombol, input, kartu, badge). Tidak memakai library komponen pihak ketiga agar gaya sesuai Bab 4.
- **Autentikasi**:
  - Login Google: frontend memakai Google Identity Services untuk mendapatkan ID token. Backend memverifikasi ID token dengan library google-auth-library.
  - Verifikasi kode email: backend membuat kode 6 digit, menyimpan hash bcrypt di tabel KodeVerifikasi, dan mengirim email lewat antrean BullMQ.
  - Sesi: JWT ditandatangani dengan JWT_SECRET, disimpan di cookie httpOnly bernama `autonex_session`. Cookie `csrf_token` dibaca frontend untuk dikirim ulang di header X-CSRF-Token.
  - Guard peran di NestJS (RolesGuard) dan pemeriksaan status akun aktif di setiap permintaan.
- **Database**: MySQL dengan Prisma ORM. Migrasi dengan `prisma migrate`.
- **Larangan Kode**:
  - Jangan membuat abstraksi, lapisan, atau file pembantu untuk satu pemakaian. Kode langsung di tempat dipakai, dipecah bila dipakai di dua tempat atau lebih.
  - Jangan menambah library bila fitur bisa dibuat dengan bawaan stack. Library yang diizinkan: google-auth-library, bcrypt, helmet, @nestjs/throttler, class-validator, class-transformer, @nestjs/websockets, socket.io, bullmq, nodemailer, dan Lucide React.
  - Jangan meninggalkan TODO, kode mati, data mock di jalur produksi, console.log debug, atau fungsi palsu yang selalu berhasil.
  - Jangan menelan error (try/catch kosong). Tampilkan pesan error yang jelas ke pengguna dan catat detail di log server.
  - Jangan memakai tipe any atau mematikan aturan lint atau typecheck. Tipe eksplisit untuk data utama.
  - Jangan menulis komentar yang mengulang isi kode. Komentar hanya untuk alasan bisnis.
  - Jangan menyalin blok kode yang sama ke banyak tempat. Satu fungsi bersama bila logikanya sama.
- **Keputusan Teknis**:
  - Penyimpanan foto di volume Docker pada VPS (folder UPLOAD_DIR), karena tidak ada layanan penyimpanan berbayar yang diminta. Foto disajikan lewat endpoint statis API dengan nama file acak.
  - Pengiriman email memakai SMTP dari penyedia email pilihan pemilik (SMTP_HOST). Nodemailer dipakai karena ringan dan tidak mengikat ke penyedia tertentu.
  - Socket.io berjalan di satu instance API, sehingga adapter Redis belum diperlukan. Bila instance lebih dari satu, adapter Redis ditambahkan.
  - Rate limit memakai penyimpanan memori dari @nestjs/throttler. Cukup untuk satu instance API.
  - Semua layanan dijalankan dengan Docker Compose di VPS: web (Next.js), api (NestJS), mysql, dan redis. Pengaturan HTTPS dan reverse proxy disiapkan di level VPS, bukan bagian dari aplikasi.
  - Login hanya dengan Google sehingga tidak ada password pengguna yang disimpan. Kode verifikasi di-hash dengan bcrypt sebagai pengganti perlindungan password.
  - Simulasi cicilan dihitung di browser dan tidak disimpan, agar tidak menambah tabel dan endpoint.
  - Sitemap dibuat oleh endpoint NestJS `/sitemap` dan diteruskan oleh Next.js ke `/sitemap.xml`.

### Struktur Skema Database Nyata

```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

enum Role {
  BUYER
  SELLER
  ADMIN
}

enum Transmisi {
  MANUAL
  MATIC
}

enum StatusIklan {
  AKTIF
  NONAKTIF
  TERJUAL
}

enum StatusPenawaran {
  PENDING
  DITERIMA
  DITOLAK
}

model User {
  id             String              @id @default(cuid())
  email          String              @unique @db.VarChar(255)
  nama           String              @db.VarChar(100)
  nomorTelepon   String?             @db.VarChar(15)
  googleSub      String              @unique @db.VarChar(255)
  role           Role                @default(BUYER)
  isActive       Boolean             @default(true)
  createdAt      DateTime            @default(now())
  updatedAt      DateTime            @updatedAt
  profilPenjual  ProfilPenjual?
  mobil          Mobil[]
  wishlist       Wishlist[]
  penawaran      Penawaran[]
  percakapanBeli Percakapan[]        @relation("PembeliPercakapan")
  percakapanJual Percakapan[]        @relation("PenjualPercakapan")
  pesan          Pesan[]
  testDrive      PermintaanTestDrive[]
  ulasan         Ulasan[]
  kodeVerifikasi KodeVerifikasi[]
}

model ProfilPenjual {
  id           String   @id @default(cuid())
  userId       String   @unique
  namaToko     String   @db.VarChar(100)
  kota         String   @db.VarChar(100)
  nomorTelepon String   @db.VarChar(15)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
  user         User     @relation(fields: [userId], references: [id])
}

model Merk {
  id     Int     @id @default(autoincrement())
  nama   String  @unique @db.VarChar(60)
  slug   String  @unique @db.VarChar(80)
  mobil  Mobil[]
}

model RentalMobil {
  id        Int      @id @default(autoincrement())
  nama      String   @db.VarChar(100)
  kota      String   @db.VarChar(100)
  alamat    String   @db.VarChar(255)
  nomorTelepon String @db.VarChar(15)
  email     String?  @db.VarChar(255)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Mobil {
  id            String       @id @default(cuid())
  penjualId     String
  merkId        Int
  slug          String       @unique @db.VarChar(160)
  model         String       @db.VarChar(100)
  tahun         Int
  transmisi     Transmisi
  harga         Decimal      @db.Decimal(15, 0)
  kilometer     Int
  kota          String       @db.VarChar(100)
  deskripsi     String       @db.Text
  status        StatusIklan  @default(AKTIF)
  jumlahDilihat Int          @default(0)
  createdAt     DateTime     @default(now())
  updatedAt     DateTime     @updatedAt
  penjual       User         @relation(fields: [penjualId], references: [id])
  merk          Merk         @relation(fields: [merkId], references: [id])
  foto          FotoMobil[]
  inspeksi      InspeksiMobil?
  wishlist      Wishlist[]
  penawaran     Penawaran[]
  percakapan    Percakapan[]
  testDrive     PermintaanTestDrive[]
  ulasan        Ulasan[]

  @@index([merkId, tahun, transmisi, status])
  @@index([penjualId])
}

model FotoMobil {
  id        String   @id @default(cuid())
  mobilId   String
  url       String   @db.VarChar(255)
  urutan    Int
  createdAt DateTime @default(now())
  mobil     Mobil    @relation(fields: [mobilId], references: [id], onDelete: Cascade)

  @@index([mobilId, urutan])
}

model InspeksiMobil {
  id               String   @id @default(cuid())
  mobilId          String   @unique
  kondisiMesin     String   @db.VarChar(500)
  kondisiBodi      String   @db.VarChar(500)
  kondisiInterior  String   @db.VarChar(500)
  kondisiKakiKaki  String   @db.VarChar(500)
  pernahKecelakaan Boolean  @default(false)
  nomorSertifikat  String?  @db.VarChar(100)
  tanggalInspeksi  DateTime @db.Date
  catatan          String?  @db.VarChar(500)
  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt
  mobil            Mobil    @relation(fields: [mobilId], references: [id], onDelete: Cascade)
}

model Wishlist {
  id        String   @id @default(cuid())
  userId    String
  mobilId   String
  createdAt DateTime @default(now())
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  mobil     Mobil    @relation(fields: [mobilId], references: [id], onDelete: Cascade)

  @@unique([userId, mobilId])
}

model Penawaran {
  id          String           @id @default(cuid())
  mobilId     String
  pembeliId   String
  nominal     Decimal          @db.Decimal(15, 0)
  status      StatusPenawaran  @default(PENDING)
  ditanggapiAt DateTime?
  createdAt   DateTime         @default(now())
  updatedAt   DateTime         @updatedAt
  mobil       Mobil            @relation(fields: [mobilId], references: [id])
  pembeli     User             @relation(fields: [pembeliId], references: [id])
  ulasan      Ulasan?

  @@index([mobilId, status])
  @@index([pembeliId])
}

model Percakapan {
  id        String   @id @default(cuid())
  mobilId   String
  pembeliId String
  penjualId String
  createdAt DateTime @default(now())
  mobil     Mobil    @relation(fields: [mobilId], references: [id])
  pembeli   User     @relation("PembeliPercakapan", fields: [pembeliId], references: [id])
  penjual   User     @relation("PenjualPercakapan", fields: [penjualId], references: [id])
  pesan     Pesan[]

  @@unique([mobilId, pembeliId])
}

model Pesan {
  id           String     @id @default(cuid())
  percakapanId String
  pengirimId   String
  isi          String     @db.VarChar(1000)
  createdAt    DateTime   @default(now())
  percakapan   Percakapan @relation(fields: [percakapanId], references: [id], onDelete: Cascade)
  pengirim     User       @relation(fields: [pengirimId], references: [id])

  @@index([percakapanId, createdAt])
}

model PermintaanTestDrive {
  id           String   @id @default(cuid())
  mobilId      String
  pembeliId    String
  nama         String   @db.VarChar(100)
  nomorTelepon String   @db.VarChar(15)
  tanggal      DateTime @db.Date
  jam          String   @db.VarChar(5)
  catatan      String?  @db.VarChar(500)
  createdAt    DateTime @default(now())
  mobil        Mobil    @relation(fields: [mobilId], references: [id])
  pembeli      User     @relation(fields: [pembeliId], references: [id])

  @@index([mobilId])
}

model Ulasan {
  id          String    @id @default(cuid())
  penawaranId String    @unique
  mobilId     String
  pembeliId   String
  rating      Int
  komentar    String?   @db.VarChar(500)
  createdAt   DateTime  @default(now())
  penawaran   Penawaran @relation(fields: [penawaranId], references: [id])
  mobil       Mobil     @relation(fields: [mobilId], references: [id])
  pembeli     User      @relation(fields: [pembeliId], references: [id])
}

model KodeVerifikasi {
  id           String    @id @default(cuid())
  userId       String
  kodeHash     String    @db.VarChar(100)
  kedaluwarsaAt DateTime
  percobaan    Int       @default(0)
  digunakanAt  DateTime?
  createdAt    DateTime  @default(now())
  user         User      @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, createdAt])
}
```

### Variabel Lingkungan (`.env.example`)

```env
# Basis data dan antrean
DATABASE_URL="mysql://autonex:GANTI_PASSWORD@mysql:3306/autonex"
REDIS_URL="redis://redis:6379"

# Autentikasi dan sesi
JWT_SECRET="GANTI_DENGAN_STRING_ACAK_PANJANG"
GOOGLE_CLIENT_ID="GANTI_DENGAN_CLIENT_ID_GOOGLE"

# Email kode verifikasi
SMTP_HOST="smtp.contoh.com"
SMTP_PORT=587
SMTP_USER="GANTI_USER_SMTP"
SMTP_PASS="GANTI_PASSWORD_SMTP"
MAIL_FROM="AUTONEX <no-reply@contoh.com>"

# Keamanan dan jaringan API
CORS_ORIGIN="https://autonex.contoh.com"
RATE_LIMIT_TTL=60000
RATE_LIMIT_LIMIT=100
UPLOAD_DIR="/app/uploads"
PORT=4000

# Frontend Next.js (aman dibagikan ke browser)
NEXT_PUBLIC_API_URL="https://api.contoh.com"
NEXT_PUBLIC_SITE_URL="https://autonex.contoh.com"
NEXT_PUBLIC_GOOGLE_CLIENT_ID="GANTI_DENGAN_CLIENT_ID_GOOGLE"
```

### Panduan README

- Isi: satu kalimat tentang AUTONEX sebagai portal jual beli mobil seken, screenshot asli dari katalog dan detail mobil, daftar fitur utama (sama dengan Bab 2 Yang Dikerjakan), cara menjalankan lokal dalam 4 langkah (salin .env.example ke .env, jalankan Docker Compose untuk MySQL dan Redis, jalankan migrasi Prisma, jalankan api dan web), daftar variabel lingkungan dari .env.example, dan langkah deploy ke VPS dengan Docker Compose.
- Jangan memakai emoji di judul atau daftar, deretan badge, kalimat "Built with love", atau klaim "production-ready", "enterprise-grade", atau "blazing fast".
- Jangan mencantumkan fitur, perintah, atau screenshot yang tidak ada di proyek.

---

## 11. Tahapan Pengerjaan & Daftar Tugas

### Tahap 1: Fondasi Proyek, UI/UX, & Semua Halaman (Dummy Data)

_Tujuan: Membangun seluruh antarmuka visual secara lengkap dan responsif di Next.js dengan data dummy sebelum menyentuh API dan database._

- [ ] **Task 1.1 (Foundations & Design System)**: Setup proyek Next.js (TypeScript) dan Tailwind CSS. Definisikan token warna brand navy-50 sampai navy-900, accent blue-50 sampai blue-900, silver #CBD5E1, dan snow #F8FAFC di tailwind.config.ts dan variabel CSS `--color-primary` #0F172A dan `--color-accent` #2563EB. Terapkan font Inter, ukuran H1 48px, H2 32px, H3 24px, dan body 16px dengan line-height 1.6. Buat komponen dasar: Button (state default, hover, focus, active, disabled, loading), Input, Card, Badge, dan Select.
- [ ] **Task 1.2 (Layout & Navigasi)**: Buat Layout Publik (navbar navy dengan tautan Katalog, Jual ke Tempat Rental, Bandingkan, dan tombol Masuk, serta footer navy), Layout Akun Pembeli (sidebar Wishlist, Chat, Riwayat Aktivitas, dan Profil Saya dengan tab horizontal di mobile), Layout Penjual (sidebar Iklan Saya, Calon Pembeli, Penawaran Masuk, Chat, dan Profil Penjual), dan Layout Admin (sidebar Kelola Pengguna, Master Merk, dan Master Tempat Rental).
- [ ] **Task 1.3 (Beranda `/`)**: Buat halaman Beranda dengan headline dari Bab 9, tombol Lihat Katalog, pencarian cepat merk, dan tiga kartu mobil terbaru dengan data dummy (contoh Toyota Avanza 2019 Manual dan Honda HR-V 2021 Matic). Tambahkan state kosong dan state error.
- [ ] **Task 1.4 (Katalog `/mobil`)**: Buat halaman katalog dengan panel filter transmisi (Manual dan Matic), tahun dari dan sampai, dan merk (checkbox). Hasil filter disimpan di query URL dan diperbarui tanpa memuat ulang halaman. Tampilkan pesan kosong sesuai Bab 9 dan grid dengan satu kartu unggulan untuk iklan terbaru. Gunakan data dummy 12 mobil dengan merk dari Bab 9.
- [ ] **Task 1.5 (Detail Mobil `/mobil/[slug]`)**: Buat halaman detail dengan galeri foto dummy, data mobil, Laporan Inspeksi (kondisi mesin, bodi, interior, kaki-kaki, riwayat kecelakaan, tanggal inspeksi, nomor sertifikat), kartu penjual, tombol Hubungi Penjual, Tambah ke Wishlist, Ajukan Penawaran, dan Pesan Test Drive. Tombol aksi pembeli menampilkan keterangan Masuk untuk pengunjung. Tambahkan tautan Bandingkan.
- [ ] **Task 1.6 (Simulasi Cicilan Leasing di Detail Mobil)**: Buat komponen simulasi dengan isian harga, DP, tenor (12 sampai 60 bulan), dan bunga per tahun (0 sampai 30 persen). Tampilkan cicilan per bulan dan total pembayaran memakai rumus flat dari Bab 6 bagian D. Validasi tampil di bawah isian. Tidak ada penyimpanan data.
- [ ] **Task 1.7 (Perbandingan `/bandingkan`)**: Buat halaman tabel dua mobil berdampingan dengan baris harga, tahun, transmisi, kilometer, kota, dan ringkasan inspeksi. Ambil data dummy berdasarkan parameter `a` dan `b`. Jika slug tidak ditemukan, tampilkan keterangan Iklan tidak tersedia.
- [ ] **Task 1.8 (Profil Penjual Publik `/penjual/[id]`)**: Buat halaman profil dengan nama toko, kota, nomor telepon, daftar mobil Aktif (dummy), dan bagian ulasan dummy. Tambahkan pesan Belum ada mobil yang dijual.
- [ ] **Task 1.9 (Jual ke Tempat Rental `/rental`)**: Buat halaman daftar tempat rental dengan nama, kota, alamat, nomor telepon, dan email dari data dummy (contoh Rental Mobil Sinar Jaya, Surabaya). Tambahkan pesan kosong.
- [ ] **Task 1.10 (Masuk `/masuk` & Verifikasi `/verifikasi`)**: Buat halaman Masuk dengan tombol Masuk dengan Google (tampilan saja di tahap ini) dan halaman Verifikasi dengan enam kotak kode, tombol Verifikasi, tombol Kirim Ulang Kode (cooldown 60 detik tampilan), serta pesan error dan kedaluwarsa dari Bab 9.
- [ ] **Task 1.11 (Akun Pembeli `/akun/wishlist`, `/akun/aktivitas`, `/akun/ulasan/[penawaranId]`, `/akun/profil`)**: Buat halaman Wishlist dengan tombol Hapus dari wishlist, Riwayat Aktivitas dengan daftar penawaran dummy beserta status dan tombol Beri Ulasan, form Beri Ulasan (rating 1 sampai 5 dan komentar 500 karakter), dan form Profil Saya (nama dan nomor telepon). Tambahkan state kosong dan error.
- [ ] **Task 1.12 (Chat `/chat` & `/chat/[percakapanId]`)**: Buat daftar percakapan dummy dan ruang chat dengan gelembung pesan, kolom kirim, dan penghitung 1000 karakter. Tombol kirim nonaktif saat pesan kosong.
- [ ] **Task 1.13 (Penjual `/penjual/iklan`, `/penjual/iklan/baru`, `/penjual/iklan/[id]`)**: Buat tabel Iklan Saya dengan kolom judul, status, harga, jumlah dilihat, jumlah wishlist, dan jumlah penawaran (dummy). Buat form Buat Iklan dengan isian data mobil, form inspeksi, dan area unggah foto (maksimal 8 foto, JPG/PNG/WEBP, 5 MB). Buat halaman Edit Iklan dengan status (Aktif, Nonaktif, Terjual), tombol Hapus Iklan, dan ringkasan statistik.
- [ ] **Task 1.14 (Penjual `/penjual/calon-pembeli`, `/penjual/penawaran`, `/penjual/profil`)**: Buat daftar Calon Pembeli dummy (pembeli dengan chat, penawaran, atau test drive), daftar Penawaran Masuk dengan tombol Terima dan Tolak untuk status PENDING, dan form Profil Penjual (nama toko, kota, nomor telepon).
- [ ] **Task 1.15 (Admin `/admin/pengguna`, `/admin/merk`, `/admin/rental`)**: Buat tabel Kelola Pengguna dengan tombol Jadikan Penjual dan Nonaktifkan, daftar Master Merk dengan form tambah dan ubah, serta daftar Master Tempat Rental dengan form tambah dan ubah. Semua memakai data dummy.

### Tahap 2: Database, Backend API, & Logika Fitur

_Tujuan: Menghidupkan seluruh fitur dengan MySQL (Prisma) dan NestJS REST API serta Socket.io, menggantikan data dummy dari Tahap 1._

- [ ] **Task 2.1 (Setup Backend & Skema Database)**: Setup proyek NestJS (TypeScript) dengan modul Prisma. Tulis `prisma/schema.prisma` sesuai Bab 10 dan jalankan migrasi awal ke MySQL. Pastikan tabel User, ProfilPenjual, Merk, RentalMobil, Mobil, FotoMobil, InspeksiMobil, Wishlist, Penawaran, Percakapan, Pesan, PermintaanTestDrive, Ulasan, dan KodeVerifikasi terbentuk.
- [ ] **Task 2.2 (Login Google & Kode Verifikasi Email `/api/auth`)**: Buat endpoint POST `/api/auth/google` untuk memverifikasi ID token Google, membuat User baru (peran BUYER) bila belum ada, membuat KodeVerifikasi (hash bcrypt, berlaku 10 menit), dan mengirim email lewat antrean BullMQ dengan nodemailer. Buat endpoint POST `/api/auth/verifikasi` (maksimal 5 percobaan) dan POST `/api/auth/kirim-ulang` (cooldown 60 detik). Sesi dibuat dalam cookie httpOnly `autonex_session` setelah kode benar.
- [ ] **Task 2.3 (Guard Peran, CSRF, & Sesi)**: Buat JwtAuthGuard, RolesGuard (BUYER, SELLER, ADMIN), dan pemeriksaan isActive. Terapkan validasi header X-CSRF-Token untuk setiap permintaan POST, PATCH, dan DELETE. Endpoint GET `/api/auth/saya` mengembalikan data akun dan peran.
- [ ] **Task 2.4 (Master Merk & Tempat Rental, Admin `/api/admin/merk`, `/api/admin/rental`, `/api/admin/pengguna`)**: Buat endpoint CRUD merk (tabel Merk, nama unik, ubah nama saja bila sudah dipakai), CRUD tempat rental (tabel RentalMobil), daftar pengguna, endpoint PATCH peran menjadi SELLER, dan PATCH isActive. Admin tidak bisa mengubah perannya sendiri. Perubahan dicatat di log server.
- [ ] **Task 2.5 (Profil Penjual & Profil Pengguna `/api/profil`, `/api/profil/penjual`)**: Buat endpoint GET dan PATCH untuk profil pembeli (tabel User: nama, nomorTelepon) dan profil penjual (tabel ProfilPenjual: namaToko, kota, nomorTelepon). Penjual wajib melengkapi profil sebelum membuat iklan pertama. Endpoint publik GET `/api/penjual/:id` hanya mengembalikan data publik.
- [ ] **Task 2.6 (Iklan Mobil CRUD & Unggah Foto `/api/penjual/mobil`)**: Buat endpoint POST, PATCH, DELETE, dan GET daftar milik penjual pada tabel Mobil. Validasi sesuai Bab 6 bagian Q. Penghapusan iklan yang memiliki Penawaran atau Percakapan diubah menjadi NONAKTIF. Buat endpoint unggah foto di `/api/penjual/mobil/:id/foto` (tabel FotoMobil, maksimal 8 foto, JPG/PNG/WEBP, 5 MB, nama file acak, disimpan di UPLOAD_DIR) dan hapus foto.
- [ ] **Task 2.7 (Inspeksi Mobil `/api/penjual/mobil/:id/inspeksi`)**: Buat endpoint PUT untuk tabel InspeksiMobil (satu per mobil) sesuai aturan Bab 6 bagian C. Endpoint ini hanya dapat diakses oleh penjual pemilik iklan.
- [ ] **Task 2.8 (Katalog & Filter Publik `/api/mobil`, `/api/mobil/:slug`)**: Buat endpoint GET daftar dengan query transmisi, tahunDari, tahunSampai, dan merk (slug, bisa lebih dari satu). Hanya status AKTIF yang dikembalikan. Endpoint GET detail menambah jumlahDilihat 1 untuk pengunjung yang bukan pemilik iklan. Iklan NONAKTIF atau TERJUAL menampilkan keterangan Iklan tidak tersedia tanpa data penjual.
- [ ] **Task 2.9 (Wishlist `/api/wishlist`)**: Buat endpoint GET, POST (mobilId), dan DELETE (mobilId) pada tabel Wishlist dengan unique (userId, mobilId). Hanya BUYER yang login.
- [ ] **Task 2.10 (Penawaran `/api/penawaran`, `/api/penjual/penawaran`)**: Buat endpoint POST pembeli untuk tabel Penawaran (nominal lebih dari 0 dan maksimal 10 kali harga mobil, status PENDING). Buat endpoint GET riwayat pembeli, GET penawaran masuk untuk penjual, dan PATCH tanggapan (DITERIMA atau DITOLAK) yang hanya bisa dilakukan sekali. Penjual tidak bisa menawar iklannya sendiri.
- [ ] **Task 2.11 (Test Drive `/api/test-drive`)**: Buat endpoint POST pada tabel PermintaanTestDrive dengan validasi tanggal minimal besok, jam 08:00 sampai 17:00, nomor telepon 10 sampai 15 digit, dan catatan maksimal 500 karakter. Buat endpoint GET untuk penjual pada daftar Calon Pembeli.
- [ ] **Task 2.12 (Chat Realtime Socket.io `/chat` namespace & `/api/percakapan`)**: Buat endpoint POST `/api/percakapan` untuk membuat atau mengambil Percakapan (unik mobilId dan pembeliId). Buat endpoint GET daftar percakapan dan GET riwayat pesan. Buat WebSocket gateway dengan event `gabung` (memeriksa keanggotaan), `pesan:kirim` (validasi 1 sampai 1000 karakter, simpan ke tabel Pesan, lalu emit `pesan:baru` ke room), dan koneksi hanya dari origin CORS_ORIGIN dengan autentikasi cookie.
- [ ] **Task 2.13 (Ulasan `/api/ulasan`)**: Buat endpoint POST pada tabel Ulasan dengan syarat penawaran DITERIMA, mobil TERJUAL, pemberi adalah pembeli penawaran, dan satu ulasan per penawaran (penawaranId unik). Komentar maksimal 500 karakter dan ditolak bila mengandung tag HTML. Endpoint GET ulasan per penjual untuk halaman publik.
- [ ] **Task 2.14 (Statistik Iklan & Calon Pembeli `/api/penjual/mobil/:id/statistik`, `/api/penjual/calon-pembeli`)**: Buat endpoint statistik per iklan (jumlahDilihat dari tabel Mobil, jumlah Wishlist, jumlah Penawaran) dan daftar calon pembeli dari Percakapan, Penawaran, dan PermintaanTestDrive pada iklan milik penjual.
- [ ] **Task 2.15 (SEO Backend `/api/sitemap`, Metadata Data)**: Buat endpoint `/api/sitemap` yang mengembalikan daftar URL iklan AKTIF dengan lastmod dari updatedAt, dan endpoint data metadata detail (judul, deskripsi 155 karakter pertama, foto pertama, harga, tahun, transmisi). Cache hasil sitemap 1 jam.
- [ ] **Task 2.16 (Keamanan Backend)**: Pasang helmet (Content-Security-Policy), @nestjs/throttler (100 per 60 detik untuk umum dan 5 per 15 menit untuk kirim kode), ValidationPipe global dengan whitelist dan forbidNonWhitelisted, serta CORS dengan CORS_ORIGIN. Pastikan seluruh rahasia dibaca dari .env.
- [ ] **Task 2.17 (Sambungkan Frontend ke API)**: Ganti data dummy Tahap 1 dengan pemanggilan API di Next.js (server component untuk halaman publik dan client fetch untuk halaman akun). Terapkan header X-CSRF-Token, penanganan error, dan state loading, kosong, dan error.

### Tahap 3: Integrasi, Uji, & Deploy

_Tujuan: Menyambungkan integrasi yang diminta user (Google dan email), menguji seluruh alur, dan merilis ke VPS dengan Docker._

- [ ] **Task 3.1 (Integrasi Google Login & SMTP Email)**: Konfigurasi Google Identity Services di frontend dengan NEXT_PUBLIC_GOOGLE_CLIENT_ID dan verifikasi ID token di backend dengan GOOGLE_CLIENT_ID. Konfigurasi nodemailer dengan SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, dan MAIL_FROM. Uji pengiriman kode verifikasi ke email nyata.
- [ ] **Task 3.2 (Uji Alur Fitur Satu per Satu)**: Uji setiap fitur di Bab 2 Yang Dikerjakan satu per satu: katalog dan filter, detail dan inspeksi, simulasi cicilan, chat realtime dua browser, jual ke tempat rental, SEO (title, metadata, sitemap, robots), login Google dan verifikasi, wishlist, perbandingan, test drive, penawaran, riwayat, profil, ulasan, iklan (buat, foto, edit, hapus, nonaktif, terjual), statistik, calon pembeli, dan admin. Perbaiki error dan tampilan responsif di layar mobile dan desktop.
- [ ] **Task 3.3 (Uji Keamanan)**: Uji SQL injection pada parameter filter, XSS pada kolom deskripsi dan komentar, CSRF tanpa header X-CSRF-Token, CORS dari origin lain, rate limit pada endpoint kirim kode, dan akses data milik pengguna lain. Pastikan tidak ada kunci rahasia di repositori.
- [ ] **Task 3.4 (Bersih-bersih Kode)**: Hapus TODO, kode mati, console.log debug, dan data mock yang tidak dipakai. Jalankan lint dan typecheck untuk frontend dan backend. Pastikan tidak ada tipe any.
- [ ] **Task 3.5 (README)**: Tulis README.md sesuai Panduan README di Bab 10 (apa AUTONEX, screenshot asli, fitur utama, cara menjalankan lokal, variabel lingkungan, dan deploy).
- [ ] **Task 3.6 (Build & Deploy VPS Docker)**: Tulis Dockerfile untuk web dan api, serta docker-compose.yml dengan layanan web, api, mysql, dan redis. Pastikan volume untuk MySQL dan UPLOAD_DIR tersimpan. Jalankan build production, migrasi Prisma, dan deploy ke VPS. Atur HTTPS dan reverse proxy di level VPS.
