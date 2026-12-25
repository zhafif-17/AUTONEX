# ERD AUTONEX

Diagram relasi database AUTONEX berdasarkan `backend/prisma/schema.prisma` (MySQL/Prisma).

![ERD AUTONEX](./ERD.png)

## Diagram

```mermaid
erDiagram
  User {
    string id PK
    string email UK
    string nama
    string nomorTelepon "nullable"
    string googleSub UK
    Role role "default BUYER"
    boolean isActive "default true"
    datetime createdAt
    datetime updatedAt
  }

  ProfilPenjual {
    string id PK
    string userId FK,UK
    string namaToko
    string kota
    string nomorTelepon
    datetime createdAt
    datetime updatedAt
  }

  Merk {
    int id PK
    string nama UK
    string slug UK
  }

  RentalMobil {
    int id PK
    string nama
    string kota
    string alamat
    string nomorTelepon
    string email "nullable"
    datetime createdAt
    datetime updatedAt
  }

  Mobil {
    string id PK
    string penjualId FK
    int merkId FK
    string slug UK
    string model
    int tahun
    Transmisi transmisi
    decimal harga
    int kilometer
    string kota
    string deskripsi
    StatusIklan status "default AKTIF"
    int jumlahDilihat "default 0"
    datetime createdAt
    datetime updatedAt
  }

  FotoMobil {
    string id PK
    string mobilId FK
    string url
    int urutan
    datetime createdAt
  }

  InspeksiMobil {
    string id PK
    string mobilId FK,UK
    string kondisiMesin
    string kondisiBodi
    string kondisiInterior
    string kondisiKakiKaki
    boolean pernahKecelakaan "default false"
    string nomorSertifikat "nullable"
    datetime tanggalInspeksi
    string catatan "nullable"
    datetime createdAt
    datetime updatedAt
  }

  Wishlist {
    string id PK
    string userId FK
    string mobilId FK
    datetime createdAt
  }

  Penawaran {
    string id PK
    string mobilId FK
    string pembeliId FK
    decimal nominal
    StatusPenawaran status "default PENDING"
    datetime ditanggapiAt "nullable"
    datetime createdAt
    datetime updatedAt
  }

  Percakapan {
    string id PK
    string mobilId FK
    string pembeliId FK
    string penjualId FK
    datetime dibacaPembeliPada "nullable"
    datetime dibacaPenjualPada "nullable"
    datetime createdAt
  }

  Pesan {
    string id PK
    string percakapanId FK
    string pengirimId FK
    string isi
    datetime createdAt
  }

  PermintaanTestDrive {
    string id PK
    string mobilId FK
    string pembeliId FK
    string nama
    string nomorTelepon
    datetime tanggal
    string jam
    string catatan "nullable"
    datetime createdAt
  }

  Ulasan {
    string id PK
    string penawaranId FK,UK
    string mobilId FK
    string pembeliId FK
    int rating
    string komentar "nullable"
    datetime createdAt
  }

  KodeVerifikasi {
    string id PK
    string userId FK
    string kodeHash
    datetime kedaluwarsaAt
    int percobaan "default 0"
    datetime digunakanAt "nullable"
    datetime createdAt
  }

  Banner {
    string id PK
    string gambar
    string alt
    string tautan "nullable"
    int urutan "default 0"
    boolean aktif "default true"
    datetime createdAt
    datetime updatedAt
  }

  Artikel {
    string id PK
    string slug UK
    string judul
    string ringkasan
    string kategori
    string gambar
    string gambarAlt
    string cta
    string ctaHref
    string readTime
    Json sections
    datetime tanggal
    datetime createdAt
    datetime updatedAt
  }

  Newsletter {
    string id PK
    string email UK
    datetime createdAt
  }

  PengajuanJualMobil {
    string id PK
    string merek
    string model
    string tahun
    string tipe
    string mesin
    string transmisi
    string jarakTempuh
    string nomorTelepon
    datetime createdAt
  }

  PengajuanTukarTambah {
    string id PK
    string merek
    string model
    string tahun
    string tipe
    string mesin
    string transmisi
    string jarakTempuh
    string nama
    string nomorTelepon
    string mobilSlug
    datetime createdAt
  }

  User ||--o| ProfilPenjual : "memiliki profil toko"
  User ||--o{ Mobil : "menjual"
  Merk ||--o{ Mobil : "mengelompokkan"
  Mobil ||--o{ FotoMobil : "memiliki foto"
  Mobil ||--o| InspeksiMobil : "memiliki laporan inspeksi"
  User ||--o{ Wishlist : "menyimpan"
  Mobil ||--o{ Wishlist : "disimpan di wishlist"
  User ||--o{ Penawaran : "mengajukan sebagai pembeli"
  Mobil ||--o{ Penawaran : "menerima penawaran"
  Mobil ||--o{ Percakapan : "menjadi topik chat"
  User ||--o{ Percakapan : "pembeli"
  User ||--o{ Percakapan : "penjual"
  Percakapan ||--o{ Pesan : "berisi"
  User ||--o{ Pesan : "mengirim"
  Mobil ||--o{ PermintaanTestDrive : "diminta test drive"
  User ||--o{ PermintaanTestDrive : "mengajukan sebagai pembeli"
  Penawaran ||--o| Ulasan : "diulas sekali"
  Mobil ||--o{ Ulasan : "dinilai"
  User ||--o{ Ulasan : "memberi ulasan"
  User ||--o{ KodeVerifikasi : "menerima kode"
```

## Daftar Tabel

| Tabel | Fungsi |
| --- | --- |
| `User` | Akun pengguna dengan peran BUYER, SELLER, atau ADMIN. |
| `ProfilPenjual` | Profil toko untuk akun SELLER, relasi satu ke satu dengan `User`. |
| `Merk` | Master merek mobil. |
| `RentalMobil` | Master tempat rental mobil. |
| `Mobil` | Iklan mobil milik penjual, terhubung ke `Merk`. |
| `FotoMobil` | Foto iklan mobil, urut 1 sampai 8. |
| `InspeksiMobil` | Laporan inspeksi satu per `Mobil`. |
| `Wishlist` | Mobil favorit pembeli, unik per `(userId, mobilId)`. |
| `Penawaran` | Penawaran harga pembeli pada iklan, status PENDING, DITERIMA, atau DITOLAK. |
| `Percakapan` | Ruang chat unik per `(mobilId, pembeliId)` antara pembeli dan penjual. |
| `Pesan` | Pesan di dalam percakapan, maksimal 1000 karakter. |
| `PermintaanTestDrive` | Jadwal test drive yang diajukan pembeli. |
| `Ulasan` | Ulasan pembeli untuk satu `Penawaran` yang sudah memenuhi syarat, unik per penawaran. |
| `KodeVerifikasi` | Kode verifikasi email ber-hash bcrypt untuk login Google. |
| `Banner` | Banner beranda yang dikelola Admin. |
| `Artikel` | Artikel otomotif yang dikelola Admin, bagian isi disimpan sebagai JSON. |
| `Newsletter` | Email langganan newsletter, unik per email. |
| `PengajuanJualMobil` | Data formulir pengajuan jual mobil. |
| `PengajuanTukarTambah` | Data formulir tukar tambah beserta slug mobil incaran. |

## Enum

- `Role`: `BUYER`, `SELLER`, `ADMIN`
- `Transmisi`: `MANUAL`, `MATIC`
- `StatusIklan`: `AKTIF`, `NONAKTIF`, `TERJUAL`
- `StatusPenawaran`: `PENDING`, `DITERIMA`, `DITOLAK`

## Catatan Relasi

- `User` ke `ProfilPenjual` satu ke nol atau satu.
- `Mobil` ke `InspeksiMobil` satu ke nol atau satu.
- `Penawaran` ke `Ulasan` satu ke nol atau satu, dengan `penawaranId` unik.
- `Wishlist` memiliki batasan unik gabungan `(userId, mobilId)`.
- `Percakapan` memiliki batasan unik gabungan `(mobilId, pembeliId)`.
- `RentalMobil`, `Banner`, `Artikel`, `Newsletter`, `PengajuanJualMobil`, dan `PengajuanTukarTambah` berdiri sendiri tanpa relasi foreign key.
