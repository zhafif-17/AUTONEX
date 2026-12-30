import Link from "next/link";
import type { ReactNode } from "react";
import { Card, PageTitle } from "@/components/ui";

type LegalSubsection = {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
  ordered?: boolean;
};

type LegalSection = {
  id: string;
  title: string;
  paragraphs?: string[];
  bullets?: string[];
  ordered?: boolean;
  subsections?: LegalSubsection[];
  note?: ReactNode;
};

type LegalDocumentProps = {
  title: string;
  description: string;
  updatedAt: string;
  sections: LegalSection[];
  relatedHref: string;
  relatedLabel: string;
};

const tanggalPembaruan = "30 Desember 2026";

function LegalBullets({
  items,
  ordered = false,
}: {
  items: string[];
  ordered?: boolean;
}) {
  if (ordered) {
    return (
      <ol className="grid gap-2.5">
        {items.map((item, index) => (
          <li
            key={item}
            className="flex gap-3 text-sm leading-relaxed text-brand-400 sm:text-[15px]"
          >
            <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent-50 text-[11px] font-semibold text-accent-600">
              {index + 1}
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ol>
    );
  }

  return (
    <ul className="grid gap-2.5">
      {items.map((item) => (
        <li
          key={item}
          className="flex gap-3 text-sm leading-relaxed text-brand-400 sm:text-[15px]"
        >
          <span
            aria-hidden="true"
            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-500"
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function LegalDocument({
  title,
  description,
  updatedAt,
  sections,
  relatedHref,
  relatedLabel,
}: LegalDocumentProps) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <PageTitle
        title={title}
        description={description}
        action={
          <span className="inline-flex w-fit shrink-0 items-center rounded-full bg-accent-50 px-3 py-1 text-xs font-semibold text-accent-600">
            Diperbarui {updatedAt}
          </span>
        }
      />

      <nav
        aria-label="Daftar isi"
        className="motion-card rounded-2xl border border-silver bg-white p-5 shadow-card sm:p-6"
      >
        <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-400">
          Daftar isi
        </h2>
        <div className="mt-3 grid gap-1 sm:grid-cols-2 sm:gap-x-4">
          {sections.map((section, index) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className="flex min-h-10 items-center gap-2 rounded-lg px-2 text-sm text-brand-600 transition-colors hover:bg-brand-50 hover:text-accent-600"
            >
              <span className="text-xs font-semibold text-accent-600">
                {String(index + 1).padStart(2, "0")}
              </span>
              {section.title}
            </a>
          ))}
        </div>
      </nav>

      <div className="mt-6 grid gap-4">
        {sections.map((section, index) => (
          <section
            key={section.id}
            id={section.id}
            aria-labelledby={`${section.id}-title`}
            className="short-viewport-scroll-mt scroll-mt-32"
          >
            <Card>
              <div className="flex items-start gap-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent-50 text-xs font-semibold text-accent-600">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h2
                  id={`${section.id}-title`}
                  className="pt-0.5 text-lg font-bold text-brand-600 sm:text-xl"
                >
                  {section.title}
                </h2>
              </div>

              <div className="mt-4 grid gap-3">
                {section.paragraphs?.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="text-sm leading-relaxed text-brand-400 sm:text-[15px]"
                  >
                    {paragraph}
                  </p>
                ))}

                {section.bullets ? (
                  <LegalBullets
                    items={section.bullets}
                    ordered={section.ordered}
                  />
                ) : null}

                {section.subsections?.map((subsection) => (
                  <div key={subsection.title} className="grid gap-2">
                    <h3 className="font-semibold text-brand-900">
                      {subsection.title}
                    </h3>
                    {subsection.paragraphs?.map((paragraph) => (
                      <p
                        key={paragraph}
                        className="text-sm leading-relaxed text-brand-400 sm:text-[15px]"
                      >
                        {paragraph}
                      </p>
                    ))}
                    {subsection.bullets ? (
                      <LegalBullets
                        items={subsection.bullets}
                        ordered={subsection.ordered}
                      />
                    ) : null}
                  </div>
                ))}

                {section.note ? (
                  <div className="rounded-xl bg-brand-50 px-4 py-3 text-sm leading-relaxed text-brand-600">
                    {section.note}
                  </div>
                ) : null}
              </div>
            </Card>
          </section>
        ))}
      </div>

      <div className="mt-6 rounded-2xl border border-accent-100 bg-accent-50 p-5 text-sm text-brand-600 sm:p-6">
        Baca juga:{" "}
        <Link
          href={relatedHref}
          className="font-semibold text-accent-600 underline-offset-4 hover:underline"
        >
          {relatedLabel}
        </Link>
      </div>
    </div>
  );
}

const syaratKetentuan: LegalSection[] = [
  {
    id: "pendahuluan",
    title: "Pendahuluan",
    paragraphs: [
      "Selamat datang di AUTONEX, layanan katalog dan penghubung jual beli mobil bekas yang membantu penjual dan pembeli bertemu serta bertukar informasi kendaraan.",
      "Dengan mengakses atau menggunakan situs AUTONEX, Anda dianggap telah membaca, memahami, dan menyetujui ketentuan ini. Apabila Anda mewakili perusahaan atau organisasi, istilah “Anda” mencakup entitas yang Anda wakili.",
      "Ketentuan ini memengaruhi hak dan kewajiban Anda. Jika Anda tidak menyetujui sebagian atau seluruh isinya, silakan berhenti menggunakan layanan AUTONEX.",
    ],
  },
  {
    id: "akun-dan-keamanan",
    title: "Akun dan Keamanan",
    paragraphs: [
      "Akses ke fitur tertentu memerlukan akun yang dibuat melalui login Google. Anda bertanggung jawab menjaga akses akun serta memastikan informasi yang diberikan akurat dan mutakhir.",
      "Nomor telepon bersifat opsional dan dapat ditambahkan setelah Anda berhasil masuk melalui halaman Profil Saya. Anda juga bertanggung jawab atas seluruh aktivitas yang dilakukan menggunakan akun Anda.",
      "Segera beri tahu kami apabila Anda mengetahui atau menduga adanya akses tidak sah terhadap akun.",
    ],
    bullets: [
      "Gunakan perangkat dan koneksi internet yang aman saat mengakses layanan.",
      "Jangan memperbolehkan orang lain menggunakan akun Anda untuk kegiatan yang melanggar ketentuan ini.",
      "Jaga kerahasiaan data akses dan jangan membagikannya kepada pihak yang tidak berwenang.",
    ],
  },
  {
    id: "penggunaan-layanan",
    title: "Penggunaan Layanan",
    paragraphs: [
      "Anda dapat menggunakan AUTONEX untuk mencari informasi mobil, membandingkan pilihan, menyimpan mobil incaran, menghitung simulasi cicilan, menghubungi penjual, mengajukan penawaran, serta memasang iklan sesuai peran akun.",
      "Anda wajib mematuhi peraturan yang berlaku di Indonesia dan tidak boleh menggunakan layanan untuk kegiatan yang melanggar hukum.",
    ],
    subsections: [
      {
        title: "Anda tidak diperkenankan untuk:",
        bullets: [
          "Menyamar sebagai orang lain atau memberikan klaim palsu mengenai identitas dan afiliasi.",
          "Memasang informasi mobil, foto, atau dokumen yang menyesatkan, palsu, atau bukan milik Anda.",
          "Mengirim spam, ancaman, ujaran kebencian, fitnah, atau materi yang melanggar hak orang lain.",
          "Mengganggu, merusak, atau mengakses sistem AUTONEX tanpa izin, termasuk menyebarkan virus atau kode berbahaya.",
          "Menggunakan proses otomatis untuk mengambil atau menyalin data secara berlebihan tanpa persetujuan.",
          "Menggunakan layanan untuk penipuan, pencucian uang, atau aktivitas ilegal lainnya.",
        ],
      },
    ],
  },
  {
    id: "iklan-dan-transaksi",
    title: "Iklan, Peran Pengguna, dan Transaksi",
    paragraphs: [
      "Penjual bertanggung jawab atas kebenaran informasi yang dicantumkan dalam iklan, termasuk data kendaraan, harga, foto, laporan inspeksi, kelengkapan dokumen, dan ketersediaan unit. Penjual juga wajib memastikan bahwa kendaraan yang ditawarkan merupakan miliknya atau ia berwenang untuk menjualnya.",
      "Pembeli bertanggung jawab untuk memeriksa kondisi kendaraan secara langsung, memverifikasi dokumen, dan menilai kelayakan harga sebelum mengambil keputusan. Laporan inspeksi yang tampil pada iklan berasal dari penjual dan tidak menggantikan pemeriksaan fisik oleh pihak yang kompeten.",
      "AUTONEX berperan sebagai wadah informasi dan komunikasi, bukan pihak yang menjual kendaraan, kecuali dinyatakan lain secara jelas. Kesepakatan jual beli, pembayaran, pengiriman, dan perpindahan hak milik merupakan tanggung jawab penjual dan pembeli.",
      "AUTONEX dapat meninjau, menyembunyikan, atau menghapus iklan yang melanggar ketentuan, tidak akurat, atau tidak sesuai dengan kebijakan layanan.",
    ],
  },
  {
    id: "konten-dan-kekayaan-intelektual",
    title: "Konten dan Kekayaan Intelektual",
    paragraphs: [
      "Merek, logo, tampilan situs, teks, gambar, dan materi lain yang disediakan AUTONEX dilindungi oleh hukum kekayaan intelektual. Anda tidak boleh menyalin, mengubah, atau menggunakannya untuk kepentingan komersial tanpa izin.",
      "Dengan mengunggah foto, deskripsi, atau materi lain ke AUTONEX, Anda memberikan izin kepada kami untuk menampilkan, menyalin, dan mengolah materi tersebut sebatas diperlukan untuk menjalankan layanan. Anda tetap bertanggung jawab atas kepemilikan dan legalitas materi yang diunggah.",
    ],
  },
  {
    id: "layanan-pihak-ketiga",
    title: "Layanan Pihak Ketiga",
    paragraphs: [
      "AUTONEX dapat menggunakan layanan pihak ketiga, seperti login Google, penyedia hosting, pengiriman email, atau layanan pendukung lainnya. Penggunaan layanan pihak ketiga juga tunduk pada ketentuan dan kebijakan masing-masing penyedia.",
      "Kami tidak bertanggung jawab atas gangguan atau perubahan layanan pihak ketiga di luar kendali kami.",
    ],
  },
  {
    id: "batasan-tanggung-jawab",
    title: "Batasan Tanggung Jawab",
    paragraphs: [
      "Layanan AUTONEX disediakan “sebagaimana adanya” dan “sebagaimana tersedia”. Kami berupaya menjaga layanan berjalan baik, tetapi tidak menjamin bahwa situs akan selalu bebas dari kesalahan, gangguan, atau virus.",
      "Kami tidak menjamin kelengkapan, ketepatan waktu, atau keakuratan informasi yang diunggah pengguna. Anda menggunakan layanan atas risiko sendiri dan tetap perlu melakukan verifikasi sebelum mengambil keputusan.",
      "Sejauh diizinkan oleh hukum, AUTONEX tidak bertanggung jawab atas kerugian langsung maupun tidak langsung yang timbul dari penggunaan situs, ketidakmampuan mengakses layanan, atau transaksi antara pengguna, termasuk kerusakan perangkat, kehilangan data, atau kehilangan keuntungan. Ketentuan ini tidak menghilangkan hak yang tidak dapat dibatasi menurut hukum yang berlaku.",
    ],
  },
  {
    id: "perubahan-dan-penghentian-layanan",
    title: "Perubahan dan Penghentian Layanan",
    paragraphs: [
      "AUTONEX dapat menambah, mengubah, menunda, atau menghentikan fitur dan layanan kapan saja untuk pengembangan, pemeliharaan, atau alasan keamanan.",
      "Kami dapat membatasi atau menangguhkan akun yang melanggar ketentuan ini, menimbulkan risiko kerugian bagi pengguna lain, atau melanggar hukum.",
    ],
  },
  {
    id: "pembaruan-ketentuan",
    title: "Pembaruan Ketentuan",
    paragraphs: [
      "Ketentuan ini dapat diperbarui sewaktu-waktu sesuai perkembangan layanan dan peraturan. Versi terbaru akan selalu tersedia di halaman ini beserta tanggal pembaruannya.",
      "Dengan tetap menggunakan AUTONEX setelah pembaruan, Anda dianggap menyetujui ketentuan yang berlaku. Jika tidak setuju, Anda dapat berhenti menggunakan layanan.",
    ],
  },
  {
    id: "hukum-dan-sengketa",
    title: "Hukum yang Berlaku dan Penyelesaian Sengketa",
    paragraphs: [
      "Ketentuan ini tunduk pada hukum Republik Indonesia.",
      "Jika timbul perselisihan, para pihak akan berupaya menyelesaikannya terlebih dahulu secara musyawarah dengan itikad baik. Apabila tidak tercapai kesepakatan, penyelesaian dapat ditempuh melalui mekanisme yang tersedia berdasarkan hukum yang berlaku.",
    ],
  },
  {
    id: "hubungi-kami",
    title: "Hubungi Kami",
    paragraphs: [
      "Pertanyaan, laporan pelanggaran, atau kendala terkait layanan dapat disampaikan melalui fitur chat AUTONEX setelah Anda masuk, atau melalui informasi yang tersedia pada halaman FAQ.",
    ],
    note: (
      <>
        Pelajari juga cara AUTONEX melindungi data Anda di{" "}
        <Link
          href="/kebijakan-privasi"
          className="font-semibold text-accent-600 underline-offset-4 hover:underline"
        >
          Kebijakan Privasi
        </Link>
        .
      </>
    ),
  },
];

const kebijakanPrivasi: LegalSection[] = [
  {
    id: "pendahuluan",
    title: "Pendahuluan",
    paragraphs: [
      "Kebijakan Privasi ini menjelaskan cara AUTONEX menghormati, mengumpulkan, menggunakan, menyimpan, dan melindungi data pribadi pengguna layanan.",
      "Kami memproses data pribadi dengan mengacu pada Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi beserta peraturan turunan dan peraturan lain yang berlaku di Indonesia.",
      "Dengan menggunakan AUTONEX, Anda memahami bahwa data tertentu diperlukan agar layanan dapat berjalan dengan aman dan sesuai kebutuhan Anda.",
    ],
  },
  {
    id: "definisi",
    title: "Definisi",
    paragraphs: [
      "Data Pribadi adalah informasi tentang orang perseorangan yang teridentifikasi atau dapat diidentifikasi, baik sendiri maupun bersama informasi lain, melalui sistem elektronik maupun non-elektronik.",
      "Pemrosesan Data Pribadi mencakup pengumpulan, pencatatan, pengolahan, penyimpanan, pembaruan, penampilan, transfer, pengungkapan, pembatasan, penghapusan, atau pemusnahan data.",
    ],
  },
  {
    id: "data-yang-dikumpulkan",
    title: "Data yang Kami Kumpulkan",
    subsections: [
      {
        title: "Data yang Anda berikan",
        bullets: [
          "Informasi akun dari login Google, seperti nama, alamat email, dan foto profil yang tersedia.",
          "Nomor telepon yang Anda tambahkan secara opsional melalui halaman Profil Saya.",
          "Data iklan jika Anda berperan sebagai penjual, termasuk data kendaraan, foto, harga, deskripsi, serta informasi kontak yang dicantumkan.",
          "Isi komunikasi melalui chat, penawaran harga, permintaan test drive, ulasan, laporan, atau tanggapan kepada dukungan.",
          "Alamat email yang Anda daftarkan untuk newsletter dan jawaban survei yang Anda kirimkan.",
        ],
      },
      {
        title: "Data yang terekam saat layanan digunakan",
        bullets: [
          "Alamat IP dan perkiraan lokasi yang berasal dari jaringan atau perangkat.",
          "Waktu akses, halaman atau fitur yang dibuka, serta aktivitas akun seperti waktu masuk dan penggunaan menu.",
          "Preferensi penggunaan, termasuk mobil yang disimpan, riwayat pencarian, dan pilihan yang tersimpan di perangkat melalui cookies atau teknologi serupa.",
          "Informasi perangkat dan peramban, seperti jenis perangkat, sistem operasi, jenis peramban, dan pengenal teknis.",
          "Catatan server untuk keamanan, pemantauan gangguan, dan peningkatan kinerja layanan.",
        ],
      },
    ],
  },
  {
    id: "dasar-hukum-dan-tujuan",
    title: "Dasar Hukum dan Tujuan Pemrosesan",
    paragraphs: [
      "Kami memproses Data Pribadi berdasarkan persetujuan Anda, pelaksanaan layanan yang Anda minta, kewajiban hukum, atau kepentingan sah yang wajar dengan tetap memperhatikan hak Anda.",
      "Persetujuan bersifat sukarela. Anda dapat menarik persetujuan tersebut kapan saja, meskipun hal itu dapat memengaruhi ketersediaan fitur tertentu.",
    ],
    subsections: [
      {
        title: "Data digunakan untuk:",
        bullets: [
          "Membuat dan mengelola akun serta memverifikasi identitas melalui login Google.",
          "Menjalankan fitur katalog, pencarian, perbandingan, wishlist, simulasi cicilan, iklan, chat, penawaran, dan permintaan test drive.",
          "Menyimpan nomor telepon dan data profil yang Anda isi agar penjual atau pembeli dapat berinteraksi sesuai peran.",
          "Menjawab pertanyaan, menangani laporan, dan menyelesaikan kendala layanan.",
          "Mengirim informasi layanan, promosi, atau newsletter jika Anda menyetujuinya; Anda dapat berhenti berlangganan kapan saja.",
          "Menjaga keamanan, mendeteksi penyalahgunaan atau penipuan, dan memenuhi kewajiban hukum.",
          "Menganalisis dan meningkatkan kualitas fitur serta pengalaman pengguna.",
        ],
      },
    ],
  },
  {
    id: "penyimpanan-dan-keamanan",
    title: "Penyimpanan dan Keamanan Data",
    paragraphs: [
      "Data disimpan pada sistem yang dikelola AUTONEX dan/atau penyedia layanan yang bekerja sama dengan kami, seperti penyedia hosting, basis data, dan layanan pendukung.",
      "Kami menerapkan langkah teknis dan organisasi yang wajar untuk melindungi data dari akses tidak sah, perubahan, pengungkapan, atau penghancuran. Namun, tidak ada sistem yang sepenuhnya bebas risiko.",
      "Penyedia layanan yang terlibat dalam pemrosesan data dipilih dengan mempertimbangkan kemampuan perlindungan data dan kewajiban kerahasiaan yang sesuai.",
    ],
  },
  {
    id: "jangka-waktu-retensi",
    title: "Jangka Waktu Pemrosesan dan Retensi",
    paragraphs: [
      "Kami memproses dan menyimpan Data Pribadi selama akun Anda aktif atau selama diperlukan untuk mencapai tujuan pemrosesan yang dijelaskan dalam kebijakan ini.",
      "Setelah data tidak lagi diperlukan, kami akan menghapus atau menganonimkan data tersebut. Dalam kondisi tertentu, kami dapat menyimpan data lebih lama apabila diwajibkan atau diizinkan oleh hukum, misalnya untuk kewajiban perpajakan, akuntansi, penyelesaian sengketa, atau permintaan aparat yang berwenang.",
      "Data yang wajib kami pertahankan akan disimpan secara terbatas dan hanya dapat diakses oleh pihak yang berwenang.",
    ],
  },
  {
    id: "hak-subjek-data",
    title: "Hak Anda sebagai Subjek Data Pribadi",
    paragraphs: [
      "Sesuai peraturan pelindungan data pribadi yang berlaku, Anda memiliki hak untuk:",
    ],
    bullets: [
      "Memperoleh informasi tentang identitas pihak yang memproses data, tujuan pemrosesan, dan jenis data yang digunakan.",
      "Mengakses dan memperoleh salinan Data Pribadi yang kami simpan.",
      "Memperbaiki atau memperbarui data yang tidak akurat atau tidak lengkap.",
      "Menarik persetujuan dan meminta penghentian pemrosesan untuk tujuan tertentu.",
      "Meminta penghapusan atau pemusnahan Data Pribadi, sepanjang tidak bertentangan dengan kewajiban hukum kami.",
      "Mengajukan keberatan terhadap pemrosesan tertentu dan menggunakan hak lain yang diatur oleh peraturan perundang-undangan.",
    ],
    note: "Untuk menggunakan hak tersebut, Anda dapat menghubungi kami melalui saluran pada bagian Hubungi Kami. Kami dapat meminta informasi tambahan untuk memastikan bahwa permintaan berasal dari pemilik data.",
  },
  {
    id: "pengendalian-dan-transfer",
    title: "Pengendalian dan Transfer Data",
    paragraphs: [
      "Kami dapat melibatkan pihak ketiga sebagai pengelola bersama atau pemroses data, baik yang berada di Indonesia maupun di luar Indonesia, untuk mendukung operasional layanan.",
      "Jika terjadi transfer Data Pribadi ke luar Indonesia, kami akan memastikan pengalihan dilakukan sesuai hukum yang berlaku dan disertai perlindungan yang setara atau memadai, termasuk melalui perjanjian pemrosesan data atau mekanisme lain yang sah.",
    ],
  },
  {
    id: "pengungkapan-data",
    title: "Pengungkapan Data",
    paragraphs: [
      "Kami tidak menggunakan Data Pribadi untuk tujuan yang berbeda dari yang dijelaskan dalam kebijakan ini, kecuali dengan persetujuan Anda atau dasar hukum yang sah.",
      "Kami tidak menjual Data Pribadi Anda untuk kepentingan komersial pihak lain. Pengungkapan hanya dilakukan kepada penyedia layanan yang membantu operasional, informasi yang Anda tampilkan secara publik melalui iklan atau profil, pihak berwenang jika diwajibkan hukum, atau pihak lain untuk melindungi hak, keamanan, dan keselamatan pengguna.",
    ],
  },
  {
    id: "data-pribadi-anak",
    title: "Data Pribadi Anak",
    paragraphs: [
      "Layanan AUTONEX tidak ditunjukkan secara khusus untuk anak-anak di bawah usia 13 tahun, dan kami tidak dengan sengaja mengumpulkan Data Pribadi mereka.",
      "Jika Anda mengetahui bahwa anak di bawah usia 13 tahun telah memberikan Data Pribadi tanpa persetujuan orang tua atau wali, sampaikan kepada kami agar data tersebut dapat segera ditindaklanjuti dan dihapus.",
    ],
  },
  {
    id: "cookies",
    title: "Cookies dan Teknologi Serupa",
    paragraphs: [
      "AUTONEX dapat menggunakan cookies, pixel tag, local storage, atau teknologi serupa untuk mengingat preferensi, menjaga sesi login, memahami penggunaan layanan, dan meningkatkan kualitas situs.",
      "Anda dapat mengatur, menolak, atau menghapus cookies melalui pengaturan peramban. Namun, menonaktifkan cookies tertentu dapat membuat sebagian fitur tidak berfungsi optimal.",
    ],
  },
  {
    id: "perubahan-kebijakan",
    title: "Perubahan Kebijakan Privasi",
    paragraphs: [
      "Kebijakan ini dapat diperbarui sewaktu-waktu sejalan dengan perubahan layanan, teknologi, atau ketentuan yang berlaku. Versi terbaru akan tersedia di halaman ini dan mencantumkan tanggal pembaruan.",
      "Jika terdapat perubahan yang bersifat material terhadap cara kami memproses Data Pribadi, kami akan memberikan pemberitahuan melalui email terdaftar, fitur situs, atau sarana lain yang wajar. Penggunaan layanan setelah pembaruan menandakan Anda telah mengetahui kebijakan yang berlaku.",
    ],
  },
  {
    id: "hubungi-kami",
    title: "Hubungi Kami",
    paragraphs: [
      "Jika Anda memiliki pertanyaan, keberatan, atau permintaan terkait Kebijakan Privasi ini dan pemrosesan Data Pribadi Anda, silakan hubungi pengelola AUTONEX melalui fitur chat yang tersedia setelah Anda masuk atau melalui halaman FAQ.",
    ],
    note: (
      <>
        Baca juga{" "}
        <Link
          href="/syarat-dan-ketentuan"
          className="font-semibold text-accent-600 underline-offset-4 hover:underline"
        >
          Syarat dan Ketentuan
        </Link>{" "}
        penggunaan layanan AUTONEX.
      </>
    ),
  },
];

export function SyaratKetentuanPage() {
  return (
    <LegalDocument
      title="Syarat dan Ketentuan"
      description="Aturan penggunaan layanan AUTONEX bagi pembeli, penjual, dan pengunjung yang mengakses katalog mobil bekas."
      updatedAt={tanggalPembaruan}
      sections={syaratKetentuan}
      relatedHref="/kebijakan-privasi"
      relatedLabel="Kebijakan Privasi"
    />
  );
}

export function KebijakanPrivasiPage() {
  return (
    <LegalDocument
      title="Kebijakan Privasi"
      description="Penjelasan cara AUTONEX mengumpulkan, menggunakan, menyimpan, dan melindungi data pribadi pengguna layanan."
      updatedAt={tanggalPembaruan}
      sections={kebijakanPrivasi}
      relatedHref="/syarat-dan-ketentuan"
      relatedLabel="Syarat dan Ketentuan"
    />
  );
}
