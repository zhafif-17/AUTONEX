export type ArticleSection = {
  heading: string;
  paragraphs: string[];
};

export type Article = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  readTime: string;
  image: string;
  imageAlt: string;
  cta: string;
  ctaHref: string;
  sections: ArticleSection[];
};

export const automotiveArticles: Article[] = [
  {
    slug: "kesalahan-beli-mobil-bekas",
    title: "5 Kesalahan Beli Mobil Bekas yang Bikin Rugi Puluhan Juta",
    excerpt:
      "Dari terburu-buru sampai malas cek dokumen. Ini lima jebakan paling mahal saat membeli mobil seken.",
    category: "Panduan Pembelian",
    date: "10 Des 2026",
    readTime: "4 menit baca",
    image: "/images/toyota-avanza-front-angle-low-view-844132.webp",
    imageAlt: "Toyota Avanza bekas tampak depan",
    cta: "Cari mobil",
    ctaHref: "/mobil",
    sections: [
      {
        heading: "1. Membeli karena harganya murah",
        paragraphs: [
          "Harga jauh di bawah pasar hampir selalu punya alasan: bekas tabrakan, surat bermasalah, atau kilometer yang sudah diputar mundur. Selisih 30 juta terasa murah sampai biaya perbaikan datang.",
          "Bandingkan dulu harga mobil yang sama di beberapa kota. Kalau satu iklan 20 persen lebih murah, tanyakan alasannya sebelum transfer uang muka.",
        ],
      },
      {
        heading: "2. Tidak meminta riwayat servis",
        paragraphs: [
          "Buku servis dan riwayat bengkel menunjukkan apakah mobil dirawat rutin atau hanya dicuci sebelum dijual. Mobil dengan servis lengkap biasanya lebih aman meski harganya sedikit lebih tinggi.",
        ],
      },
      {
        heading: "3. Melewati inspeksi dan test drive",
        paragraphs: [
          "Dengar suara mesin saat dingin, coba jalan minimal 10 menit, dan rasakan perpindahan transmisi. Masalah halus seperti kopling aus atau kaki-kaki bunyi hanya muncul saat mobil benar-benar dipakai.",
        ],
      },
      {
        heading: "4. Lupa mengecek dokumen",
        paragraphs: [
          "Pastikan STNK, BPKB, dan nomor rangka cocok dengan fisik mobil. Cek juga status pajak dan apakah mobil masih dalam jaminan leasing. Dokumen yang tidak lengkap bisa membuat mobil tidak bisa dibalik nama.",
        ],
      },
      {
        heading: "5. Tidak menghitung biaya kepemilikan",
        paragraphs: [
          "Harga beli hanya awal. Sisakan 5 sampai 10 persen dari harga mobil untuk servis awal, pajak, dan ban baru. Pembeli yang menyiapkan dana ini jarang terkejut di bulan pertama.",
          "Mulai dari katalog yang sudah melalui inspeksi, lalu bandingkan pilihan sesuai anggaran Anda.",
        ],
      },
    ],
  },
  {
    slug: "cicilan-aman-aturan-20-30-50",
    title: "Cicilan Mobil Aman dengan Aturan 20-30-50",
    excerpt:
      "DP 20 persen, cicilan maksimal 30 persen gaji, tenor tidak lebih dari 5 tahun. Sederhana, tapi jarang dipakai.",
    category: "Simulasi Kredit",
    date: "7 Des 2026",
    readTime: "3 menit baca",
    image: "/images/honda-hr-v-1.5-e-2021.jpg",
    imageAlt: "Honda HR-V untuk perhitungan kredit",
    cta: "Buka simulator",
    ctaHref: "/simulasi-cicilan",
    sections: [
      {
        heading: "DP minimal 20 persen",
        paragraphs: [
          "Semakin kecil DP, semakin besar pokok utang dan bunganya. Menyiapkan 20 persen dari harga mobil membantu cicilan tetap ringan dan nilai utang tidak melebihi harga mobil terlalu jauh.",
        ],
      },
      {
        heading: "Cicilan maksimal 30 persen gaji",
        paragraphs: [
          "Aturan lama menyebut 30 persen, tetapi banyak perencana keuangan menyarankan 20 sampai 25 persen untuk total cicilan kendaraan. Sisanya perlu untuk bahan bakar, asuransi, servis, dan biaya hidup.",
          "Gaji 8 juta? Cicilan mobil idealnya di bawah 2,4 juta per bulan.",
        ],
      },
      {
        heading: "Tenor jangan lebih dari 5 tahun",
        paragraphs: [
          "Tenor panjang menurunkan cicilan bulanan, tetapi total bunga naik dan mobil menyusut lebih cepat dari sisa utangnya. Untuk mobil seken, 3 sampai 4 tahun biasanya titik paling seimbang.",
        ],
      },
      {
        heading: "Uji dulu sebelum tanda tangan",
        paragraphs: [
          "Masukkan harga mobil, DP, tenor, dan bunga ke simulator. Kalau angka cicilannya terasa berat, turunkan harga mobil atau perbesar DP, bukan memperpanjang tenor.",
        ],
      },
    ],
  },
  {
    slug: "tips-perawatan-mobil-prima",
    title: "Tips Perawatan Mobil agar Tetap Prima",
    excerpt:
      "Servis rutin bukan cuma soal ganti oli. Kebiasaan kecil ini yang bikin mobil awet dan harga jualnya tinggi.",
    category: "Perawatan",
    date: "4 Des 2026",
    readTime: "4 menit baca",
    image: "/images/mitsubishi-xpander-ultimate-2020.jpg",
    imageAlt: "Mitsubishi Xpander yang dirawat rutin agar tetap prima",
    cta: "Lihat katalog",
    ctaHref: "/mobil",
    sections: [
      {
        heading: "Ganti oli sesuai jadwal, bukan sesuai feeling",
        paragraphs: [
          "Oli adalah darah mobil. Lewat 1.000 kilometer dari jadwal masih aman, lewat 5.000 kilometer mesin mulai bekerja lebih berat dan aus lebih cepat.",
          "Simpan catatan tanggal dan kilometer setiap ganti oli. Kebiasaan sederhana ini membuat Anda tidak pernah menebak-nebak kapan servis berikutnya.",
        ],
      },
      {
        heading: "Cek tekanan angin sebulan sekali",
        paragraphs: [
          "Ban kurang angin membuat konsumsi bahan bakar naik dan ban cepat habis di sisi luar. Cukup 2 menit di pompa bensin, sebulan sekali.",
          "Sekalian periksa ban cadangan. Ban cadangan yang kempet saat dibutuhkan justru lebih menyebalkan daripada ban utama yang bocor.",
        ],
      },
      {
        heading: "Jangan abaikan bunyi dan lampu indikator",
        paragraphs: [
          "Bunyi halus di kaki-kaki atau lampu kuning di dashboard adalah cara mobil bicara. Dibiarkan sebulan, biaya perbaikannya bisa berlipat.",
          "Kalau muncul bunyi atau lampu aneh, segera periksakan. Diagnosa awal jauh lebih murah daripada turun mesin.",
        ],
      },
      {
        heading: "Cuci dan rawat bodi secara rutin",
        paragraphs: [
          "Debu dan kotoran jalan yang menempel lama bisa memudarkan cat. Cuci mobil minimal dua minggu sekali, dan beri wax setiap tiga bulan agar bodi tetap mengkilap.",
          "Mobil yang terawat bukan hanya nyaman dipakai, tapi juga lebih cepat laku dan punya harga jual lebih tinggi saat Anda ingin menggantinya.",
        ],
      },
    ],
  },
  {
    slug: "cek-odometer-palsu",
    title: "Cek Odometer Palsu dalam 3 Menit Tanpa Alat",
    excerpt:
      "Tiga hal sederhana di dalam kabin yang sering membongkar jarak tempuh yang sudah diubah.",
    category: "Inspeksi",
    date: "1 Des 2026",
    readTime: "3 menit baca",
    image: "/images/toyota-avanza-front-angle-low-view-844132.webp",
    imageAlt: "Interior mobil bekas untuk cek odometer",
    cta: "Lihat katalog",
    ctaHref: "/mobil",
    sections: [
      {
        heading: "Lihat pedal dan setir",
        paragraphs: [
          "Pedal yang sudah tipis, setir mengilap, atau jok yang kempes tidak cocok dengan odometer 40 ribu kilometer. Bagian ini aus karena dipakai, bukan karena umur mobil.",
        ],
      },
      {
        heading: "Cek buku servis dan stiker bengkel",
        paragraphs: [
          "Catatan servis menunjukkan kilometer di setiap kunjungan. Kalau odometer sekarang lebih rendah dari catatan terakhir, itu tanda jelas sudah diputar mundur.",
        ],
      },
      {
        heading: "Bandingkan dengan tahun pemakaian",
        paragraphs: [
          "Rata-rata pemakaian mobil pribadi 10 sampai 15 ribu kilometer per tahun. Mobil 2019 dengan klaim 30 ribu kilometer berarti hanya dipakai 5 ribu kilometer per tahun, jarang tetapi bukan mustahil. Tanyakan pola pemakaiannya.",
        ],
      },
      {
        heading: "Kalau ragu, minta inspeksi",
        paragraphs: [
          "Alat scanner bisa membaca jejak kilometer di beberapa modul mobil. Untuk mobil di atas 150 juta, biaya inspeksi independen jauh lebih murah daripada risiko membeli mobil yang jarak tempuhnya tidak jujur.",
        ],
      },
    ],
  },
  {
    slug: "avanza-vs-xpander-bekas",
    title: "Avanza vs Xpander Bekas: Mana yang Lebih Hemat 5 Tahun?",
    excerpt:
      "Selisih harga beli, biaya servis, dan nilai jual kembali. Hitungannya tidak sesederhana yang terlihat.",
    category: "Perbandingan",
    date: "28 Nov 2026",
    readTime: "5 menit baca",
    image: "/images/mitsubishi-xpander-ultimate-2020.jpg",
    imageAlt: "Mitsubishi Xpander bekas",
    cta: "Bandingkan mobil",
    ctaHref: "/bandingkan",
    sections: [
      {
        heading: "Harga beli dan nilai jual",
        paragraphs: [
          "Avanza umumnya lebih murah saat dibeli dan lebih cepat terjual kembali. Xpander menawarkan kabin lebih lebar dan kenyamanan lebih baik, dengan harga bekas yang sedikit lebih tinggi.",
          "Dalam lima tahun, selisih nilai jual keduanya mengecil. Avanza unggul di likuiditas, Xpander unggul di kenyamanan harian.",
        ],
      },
      {
        heading: "Biaya servis dan suku cadang",
        paragraphs: [
          "Avanza punya jaringan bengkel dan suku cadang paling luas, sehingga biaya perawatan cenderung lebih murah dan mudah. Xpander tidak jauh berbeda, tetapi beberapa komponen masih lebih mahal.",
        ],
      },
      {
        heading: "Konsumsi bahan bakar",
        paragraphs: [
          "Untuk pemakaian dalam kota, keduanya berada di kisaran yang mirip. Perbedaan terbesar justru datang dari cara mengemudi dan kondisi ban, bukan dari merek.",
        ],
      },
      {
        heading: "Pilih sesuai pemakaian",
        paragraphs: [
          "Sering membawa penumpang penuh dan barang banyak? Xpander lebih nyaman. Butuh mobil yang mudah dijual dan murah dirawat? Avanza lebih aman. Bandingkan keduanya berdampingan sebelum memutuskan.",
        ],
      },
    ],
  },
  {
    slug: "tukar-tambah-atau-jual-sendiri",
    title: "Tukar Tambah atau Jual Sendiri? Hitung Dulu Selisihnya",
    excerpt:
      "Tukar tambah cepat, jual sendiri lebih untung. Tergantung satu angka: selisih harga yang Anda terima.",
    category: "Strategi",
    date: "25 Nov 2026",
    readTime: "4 menit baca",
    image: "/images/hero-banner-moody-sports-cars.jpg",
    imageAlt: "Dua mobil untuk pertimbangan tukar tambah",
    cta: "Coba tukar tambah",
    ctaHref: "/tukar-tambah",
    sections: [
      {
        heading: "Tukar tambah: cepat, tapi ada potongan",
        paragraphs: [
          "Menukar mobil di dealer menghemat waktu dan proses dokumen, karena semuanya diurus satu pihak. Harga yang ditawarkan biasanya 10 sampai 20 persen di bawah harga jual pasar karena dealer perlu margin.",
        ],
      },
      {
        heading: "Jual sendiri: lebih untung, lebih repot",
        paragraphs: [
          "Menjual sendiri bisa memberi harga 10 sampai 15 persen lebih tinggi, tetapi Anda perlu memotret, menjawab chat, dan menemani calon pembeli test drive. Waktu dan tenaga adalah biaya yang sering terlupakan.",
        ],
      },
      {
        heading: "Rumus sederhananya",
        paragraphs: [
          "Bandingkan harga tukar tambah dengan harga pasar mobil Anda, lalu kurangi biaya iklan dan waktu. Kalau selisihnya di bawah 5 persen, tukar tambah biasanya lebih masuk akal. Di atas 10 persen, jual sendiri lebih menguntungkan.",
        ],
      },
      {
        heading: "Cek kedua jalur sebelum memutuskan",
        paragraphs: [
          "Ajukan penawaran tukar tambah dan pasang iklan dalam waktu bersamaan. Anda tidak harus memilih salah satu sebelum tahu angka sebenarnya.",
        ],
      },
    ],
  },
];

export function articleHref(slug: string) {
  return `/artikel/${slug}`;
}

export const articleImageOptions = [
  {
    value: "/images/toyota-avanza-front-angle-low-view-844132.webp",
    label: "Toyota Avanza tampak depan",
  },
  {
    value: "/images/honda-hr-v-1.5-e-2021.jpg",
    label: "Honda HR-V",
  },
  {
    value: "/images/mitsubishi-xpander-ultimate-2020.jpg",
    label: "Mitsubishi Xpander",
  },
  {
    value: "/images/hero-banner-moody-sports-cars.jpg",
    label: "Deretan mobil",
  },
] as const;

export function categoriesForArticles(articles: Article[]) {
  return ["Semua", ...new Set(articles.map((article) => article.category))];
}

export const articleCategories = categoriesForArticles(automotiveArticles);
