export type FaqItem = {
  question: string;
  answer: string[];
  steps?: string[];
  note?: string;
};

export type FaqCategory = {
  id: string;
  label: string;
  description: string;
  items: FaqItem[];
};

export const faqCategories: FaqCategory[] = [
  {
    id: "menjual-mobil",
    label: "Menjual Mobil",
    description:
      "Langkah memasang iklan, menanggapi pembeli, dan menutup penjualan.",
    items: [
      {
        question: "Bagaimana cara menjual mobil di AUTONEX?",
        answer: [
          "Isi formulir Jual Mobil dengan data kendaraan dan kontak Anda. Data ini dipakai untuk memulai proses penjualan.",
          "Untuk memasang iklan penuh, akun Anda perlu peran Penjual. Admin mengaktifkan peran tersebut melalui Kelola Pengguna. Setelah aktif, buka Iklan Saya lalu pilih Buat Iklan.",
        ],
        steps: [
          "Lengkapi Profil Penjual: nama toko, kota, dan nomor telepon.",
          "Buat iklan: data mobil, minimal satu foto, dan laporan inspeksi.",
          "Tunggu calon pembeli menghubungi lewat chat, penawaran, atau permintaan test drive.",
          "Tanggapi penawaran, lalu tandai iklan Terjual setelah transaksi selesai.",
        ],
        note: "Masuk dengan akun Google, lalu minta Admin mengaktifkan peran Penjual bila akun Anda masih Pembeli.",
      },
      {
        question: "Apakah AUTONEX membeli mobil saya?",
        answer: [
          "Tidak. AUTONEX adalah portal iklan yang mempertemukan penjual dan pembeli. AUTONEX tidak membeli mobil, tidak menetapkan harga, dan tidak memproses pembayaran.",
          "Harga dan cara pembayaran disepakati langsung antara Anda dan pembeli.",
        ],
      },
      {
        question: "Apakah ada biaya memasang iklan?",
        answer: [
          "Tidak ada biaya yang ditagih untuk memasang iklan. AUTONEX juga tidak memproses pembayaran dari pembeli.",
        ],
      },
      {
        question: "Dokumen apa yang perlu disiapkan?",
        answer: [
          "AUTONEX tidak meminta unggahan dokumen saat ini. Siapkan dokumen berikut untuk ditunjukkan saat pembeli memeriksa mobil:",
        ],
        steps: [
          "BPKB kendaraan.",
          "STNK dan bukti bayar pajak tahunan.",
          "KTP pemilik kendaraan.",
          "Bukti servis atau riwayat perawatan, jika ada.",
        ],
        note: "Jangan mengirim foto dokumen lewat chat. Tunjukkan dokumen asli saat pemeriksaan langsung.",
      },
      {
        question: "Bagaimana jika mobil masih dalam masa kredit?",
        answer: [
          "AUTONEX tidak melunasi sisa kredit. Sisa kredit dan proses pelunasan diurus penjual dengan perusahaan pembiayaan.",
          "Tulis status kredit pada deskripsi iklan dan jelaskan kepada calon pembeli lewat chat supaya tidak ada kesalahpahaman.",
        ],
      },
      {
        question: "Bagaimana mengubah atau menghapus iklan?",
        answer: [
          "Buka Iklan Saya, lalu pilih iklan yang ingin diubah. Anda dapat mengedit data, foto, inspeksi, dan status iklan.",
          "Iklan yang sudah memiliki penawaran atau percakapan tidak dapat dihapus. Iklan tersebut hanya dapat dinonaktifkan agar hilang dari katalog.",
        ],
      },
      {
        question: "Bagaimana menanggapi calon pembeli?",
        answer: [
          "Calon pembeli dapat menghubungi Anda lewat chat, mengajukan penawaran, atau meminta test drive.",
          "Penawaran masuk tampil di halaman Penawaran Masuk. Tekan Terima atau Tolak. Menerima satu penawaran tidak otomatis menolak penawaran lain.",
          "Setelah iklan berstatus Terjual, pembeli dapat memberi ulasan yang tampil di profil penjual.",
        ],
      },
    ],
  },
  {
    id: "membeli-mobil",
    label: "Membeli Mobil",
    description:
      "Cara mencari mobil, memeriksa kondisi, dan menghubungi penjual.",
    items: [
      {
        question: "Bagaimana cara mencari mobil di AUTONEX?",
        answer: [
          "Buka Katalog, lalu saring berdasarkan transmisi, rentang tahun, dan merk. Anda juga dapat mengurutkan hasil berdasarkan harga, jarak tempuh, tahun, atau perkiraan cicilan.",
          "Simpan mobil ke wishlist atau bandingkan hingga empat mobil untuk melihat harga, tahun, transmisi, kilometer, kota, dan ringkasan inspeksi berdampingan.",
        ],
      },
      {
        question: "Apakah harga mobil bisa ditawar?",
        answer: [
          "Bisa. Buka detail mobil, isi nominal pada form Ajukan Penawaran, lalu kirim. Penjual meninjau dan memilih Terima atau Tolak.",
          "Nominal penawaran harus lebih dari 0 dan tidak lebih dari 10 kali harga iklan. Anda dapat mengajukan lebih dari satu penawaran selama iklan masih Aktif.",
        ],
      },
      {
        question: "Bagaimana cara memastikan kondisi mobil?",
        answer: [
          "Setiap iklan menyertakan laporan inspeksi yang diisi penjual: kondisi mesin, bodi dan cat, interior, kaki-kaki, serta riwayat kecelakaan.",
          "Laporan ini berasal dari penjual, bukan hasil inspeksi independen AUTONEX. Sebaiknya periksa mobil langsung dan minta test drive sebelum membayar.",
        ],
      },
      {
        question: "Apakah saya bisa test drive?",
        answer: [
          "Bisa. Buka detail mobil, pilih Pesan Test Drive, lalu isi nama, nomor telepon, tanggal, jam, dan catatan. Anda perlu masuk sebagai Pembeli.",
          "Tanggal paling cepat hari esok dan jam antara 08:00 sampai 17:00. Permintaan diteruskan ke penjual dan tampil di halaman Calon Pembeli penjual.",
        ],
      },
      {
        question: "Bagaimana cara chat dengan penjual?",
        answer: [
          "Masuk sebagai Pembeli, buka detail mobil, lalu tekan Hubungi Penjual. AUTONEX membuat satu percakapan untuk setiap pasangan pembeli dan iklan.",
          "Pesan berupa teks 1 sampai 1000 karakter. Riwayat percakapan tersimpan di menu Chat.",
        ],
      },
      {
        question: "Bagaimana proses pembayaran?",
        answer: [
          "AUTONEX tidak memproses pembayaran. Pembayaran dilakukan langsung antara pembeli dan penjual atau melalui perusahaan pembiayaan yang dipilih.",
          "Jangan mentransfer uang ke rekening yang tidak Anda kenal. Pastikan nama pemilik rekening, dokumen mobil, dan identitas penjual cocok sebelum membayar.",
        ],
      },
      {
        question: "Apakah mobil dijamin bebas kecelakaan atau banjir?",
        answer: [
          "AUTONEX tidak memberikan garansi kondisi mobil. Riwayat kecelakaan diisi penjual dan ditampilkan apa adanya pada laporan inspeksi.",
          "Gunakan hasil inspeksi sebagai bahan pertanyaan, lalu verifikasi sendiri lewat pemeriksaan fisik atau bengkel pilihan Anda.",
        ],
      },
    ],
  },
  {
    id: "simulasi-cicilan",
    label: "Simulasi Cicilan",
    description: "Perkiraan cicilan bulanan dan batas yang perlu diketahui.",
    items: [
      {
        question: "Bagaimana cara menghitung cicilan?",
        answer: [
          "Buka Simulasi Cicilan, lalu isi harga mobil, uang muka, tenor, dan bunga per tahun. Hasil perkiraan cicilan dan total pembayaran langsung tampil.",
          "Tenor yang tersedia 24, 36, 48, atau 60 bulan. Bunga 0 sampai 30 persen per tahun. Uang muka boleh 0, tetapi harus lebih kecil dari harga mobil.",
        ],
      },
      {
        question: "Apakah hasil simulasi mengikat?",
        answer: [
          "Tidak. Simulasi memakai rumus bunga flat dan hanya memberi perkiraan. Hasil bukan penawaran resmi dari leasing.",
          "Angsuran sebenarnya dapat berbeda karena biaya admin, asuransi, provisi, dan metode bunga yang dipakai perusahaan pembiayaan.",
        ],
      },
      {
        question: "Mengapa cicilan di leasing bisa lebih tinggi?",
        answer: [
          "Perusahaan pembiayaan dapat menambahkan biaya asuransi, biaya administrasi, provisi, dan pajak. Sebagian leasing juga memakai bunga efektif, bukan flat.",
          "Minta rincian tertulis dari leasing sebelum menandatangani kontrak.",
        ],
      },
      {
        question: "Apakah data simulasi disimpan?",
        answer: [
          "Tidak. Perhitungan berjalan di browser dan tidak dikirim ke server. Menutup atau memuat ulang halaman akan menghapus isian.",
        ],
      },
      {
        question: "Apakah uang muka 0 selalu disetujui?",
        answer: [
          "Simulator mengizinkan uang muka 0, tetapi persetujuan tetap ditentukan perusahaan pembiayaan.",
          "Umumnya leasing meminta uang muka sekitar 20 sampai 30 persen dari harga mobil, ditambah biaya lain. Nilai ini berbeda di setiap leasing.",
        ],
      },
    ],
  },
  {
    id: "tukar-tambah",
    label: "Tukar Tambah",
    description:
      "Mengajukan mobil lama sebagai bagian pembayaran mobil pengganti.",
    items: [
      {
        question: "Bagaimana cara mengajukan tukar tambah?",
        answer: [
          "Buka Tukar Tambah, isi data mobil lama, pilih mobil incaran dari katalog, lalu lengkapi nama dan nomor telepon.",
          "Permintaan diteruskan ke penjual mobil incaran. Penjual meninjau data dan membahas nilai tukar dengan Anda.",
        ],
      },
      {
        question: "Apakah AUTONEX menghitung nilai mobil lama saya?",
        answer: [
          "Tidak. AUTONEX tidak memiliki layanan penilaian otomatis. Nilai mobil lama dibahas penjual setelah melihat data dan kondisi mobil.",
          "Nilai akhir dapat berubah setelah pemeriksaan fisik.",
        ],
      },
      {
        question: "Apakah semua mobil bisa ditukar tambah?",
        answer: [
          "Mobil incaran harus berstatus Aktif di katalog AUTONEX. Mobil yang Nonaktif atau Terjual tidak dapat dipilih.",
          "Mobil lama dapat diajukan selama dokumen dan status kreditnya jelas.",
        ],
      },
      {
        question: "Apakah nilai tukar tambah dijamin?",
        answer: [
          "Tidak. Nilai tukar tambah bergantung pada kondisi mobil, tahun, jarak tempuh, kelengkapan dokumen, dan kesepakatan dengan penjual.",
          "AUTONEX tidak menetapkan nilai dan tidak memproses pembayaran selisih.",
        ],
      },
      {
        question: "Bagaimana jika mobil lama masih kredit?",
        answer: [
          "Anda tetap dapat mengajukan tukar tambah, tetapi sisa kredit harus diselesaikan dengan perusahaan pembiayaan Anda.",
          "Jelaskan sisa kredit dan nama leasing pada data mobil lama agar penjual dapat menilai permintaan dengan tepat.",
        ],
      },
    ],
  },
  {
    id: "akun-umum",
    label: "Akun & Umum",
    description: "Masuk, peran pengguna, dan keamanan data.",
    items: [
      {
        question: "Bagaimana cara masuk ke AUTONEX?",
        answer: [
          "Buka halaman Masuk, lalu tekan tombol Google. Setelah kode verifikasi 6 digit dikirim ke email dan dimasukkan, Anda masuk sesuai peran akun.",
          "Pada versi produksi, alur masuk memakai akun Google dan verifikasi kode 6 digit yang dikirim ke email.",
        ],
      },
      {
        question: "Fitur apa saja yang memerlukan akun?",
        answer: [
          "Katalog, detail mobil, artikel, dan profil penjual dapat dibuka tanpa akun.",
          "Wishlist, chat, penawaran, test drive, riwayat aktivitas, dan ulasan memerlukan akun Pembeli. Iklan dan calon pembeli memerlukan akun Penjual.",
        ],
      },
      {
        question: "Bagaimana cara menjadi penjual?",
        answer: [
          "Peran Penjual diberikan Admin melalui halaman Kelola Pengguna. Setelah peran aktif, lengkapi Profil Penjual: nama toko, kota, dan nomor telepon.",
          "Profil penjual harus lengkap sebelum iklan pertama dapat dibuat.",
        ],
      },
      {
        question: "Apakah data saya aman?",
        answer: [
          "AUTONEX tidak menyimpan kata sandi karena login memakai Google. Kode verifikasi disimpan dalam bentuk hash dan hanya berlaku sekali.",
          "Sesi login memakai cookie httpOnly. Data akun hanya dapat dibuka oleh pemilik akun, penjual terkait, atau Admin sesuai kewenangan.",
        ],
      },
      {
        question: "Apakah situs ini sudah memakai data nyata?",
        answer: [
          "Ya. Mobil, penjual, ulasan, dan akun pada situs ini dibaca dari basis data AUTONEX melalui API. Akun dibuat lewat login Google.",
          "Tetap periksa kendaraan dan dokumen aslinya sebelum melakukan pembayaran atau penyerahan dokumen.",
        ],
      },
      {
        question: "Bagaimana memberi ulasan penjual?",
        answer: [
          "Ulasan hanya dapat diberikan setelah penawaran Anda diterima dan iklan ditandai Terjual oleh penjual.",
          "Buka Riwayat Aktivitas, pilih Beri Ulasan, beri rating 1 sampai 5, lalu tulis komentar. Satu penawaran hanya dapat diulas sekali.",
        ],
      },
      {
        question: "Bagaimana melaporkan iklan atau pengguna yang mencurigakan?",
        answer: [
          "Saat ini belum ada kanal pelaporan khusus di dalam aplikasi. Hentikan komunikasi jika penjual meminta transfer di luar kesepakatan atau menolak menunjukkan dokumen.",
          "Jangan mengirim uang, kode verifikasi, atau data rekening kepada pihak yang tidak dapat Anda verifikasi.",
        ],
      },
    ],
  },
];

export const faqCount = faqCategories.reduce(
  (total, category) => total + category.items.length,
  0,
);
