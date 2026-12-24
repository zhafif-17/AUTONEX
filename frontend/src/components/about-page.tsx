import { Card, PageTitle } from "@/components/ui";

const values = [
  {
    title: "Informasi yang jelas",
    description:
      "Setiap iklan memuat data kendaraan, harga, kilometer, dan laporan inspeksi dari penjual. Pembeli dapat membaca semuanya sebelum menghubungi.",
  },
  {
    title: "Keputusan yang terukur",
    description:
      "Simulasi cicilan dan perbandingan hingga empat mobil membantu pembeli melihat perkiraan biaya, bukan menebak.",
  },
  {
    title: "Komunikasi langsung",
    description:
      "Chat, penawaran, dan permintaan test drive tercatat di AUTONEX, sehingga pembeli dan penjual tahu langkah berikutnya.",
  },
  {
    title: "Akses sesuai peran",
    description:
      "Fitur dibatasi berdasarkan peran. Pembeli, penjual, dan admin hanya melihat menu yang sesuai kewenangannya.",
  },
  {
    title: "Sederhana untuk dipakai",
    description:
      "Pencarian dan filter disusun agar pembeli dapat menemukan mobil yang cocok tanpa langkah berlapis.",
  },
];

const services = [
  {
    title: "Katalog mobil seken",
    description:
      "Jelajahi iklan mobil aktif dengan filter transmisi, tahun, dan merk. Hasil pencarian tersimpan di alamat halaman agar mudah dibagikan.",
  },
  {
    title: "Inspeksi dari penjual",
    description:
      "Setiap iklan menyertakan laporan kondisi mesin, bodi, interior, dan kaki-kaki yang diisi penjual, lengkap dengan status riwayat kecelakaan.",
  },
  {
    title: "Simulasi cicilan",
    description:
      "Hitung perkiraan cicilan bulanan dari harga mobil, uang muka, tenor, dan bunga per tahun. Perhitungan berjalan di browser dan tidak disimpan.",
  },
  {
    title: "Chat dan penawaran",
    description:
      "Hubungi penjual lewat chat, ajukan penawaran harga, atau minta jadwal test drive. Tanggapan penjual tampil di riwayat aktivitas Anda.",
  },
  {
    title: "Wishlist dan perbandingan",
    description:
      "Simpan mobil favorit, lalu bandingkan hingga empat mobil berdampingan pada harga, tahun, transmisi, kilometer, kota, dan hasil inspeksi.",
  },
  {
    title: "Jual mobil",
    description:
      "Pasang iklan dengan data kendaraan, foto, dan laporan inspeksi. Kelola harga, status iklan, calon pembeli, dan penawaran masuk dari area penjual.",
  },
];

export function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <PageTitle
        title="Tentang Kami"
        description="AUTONEX mempertemukan penjual dan pembeli mobil seken dengan informasi iklan yang terbuka dan proses yang mudah diikuti."
      />

      <div className="grid gap-6">
        <Card>
          <h2 className="text-xl font-bold text-brand-600 sm:text-2xl">
            Siapa Kami
          </h2>
          <div className="mt-4 grid gap-4 text-brand-400 lg:grid-cols-2">
            <p>
              AUTONEX adalah portal jual beli mobil seken. Penjual memasang
              iklan lengkap dengan data kendaraan dan laporan inspeksi yang
              diisi sendiri, lalu pembeli mencari, membandingkan, dan
              menghubungi penjual dari satu tempat.
            </p>
            <p>
              AUTONEX tidak menggantikan pemeriksaan fisik. Laporan inspeksi
              pada setiap iklan berasal dari penjual, sehingga pembeli tetap
              dapat menanyakan kondisi mobil langsung melalui chat sebelum
              mengambil keputusan.
            </p>
          </div>
        </Card>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <h2 className="text-xl font-bold text-brand-600 sm:text-2xl">
              Visi Kami
            </h2>
            <p className="mt-4 text-brand-400">
              Menjadi tempat utama untuk mencari dan menjual mobil seken di
              Indonesia, dengan informasi yang jelas dan proses yang mudah
              diikuti.
            </p>
          </Card>

          <Card>
            <h2 className="text-xl font-bold text-brand-600 sm:text-2xl">
              Misi
            </h2>
            <ul className="mt-4 grid gap-3 text-brand-400">
              <li className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-500"
                />
                Menampilkan data kendaraan dan hasil inspeksi penjual secara
                terbuka pada setiap iklan.
              </li>
              <li className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-500"
                />
                Membantu pembeli memperkirakan cicilan dan membandingkan pilihan
                sebelum menghubungi penjual.
              </li>
              <li className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-500"
                />
                Mempertemukan pembeli dan penjual melalui chat, penawaran harga,
                dan permintaan test drive.
              </li>
              <li className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-500"
                />
                Menjaga akses data sesuai peran pengguna: pengunjung, pembeli,
                penjual, dan admin.
              </li>
            </ul>
          </Card>
        </div>

        <section aria-labelledby="nilai-autonex">
          <h2
            id="nilai-autonex"
            className="text-xl font-bold text-brand-600 sm:text-2xl"
          >
            Nilai-nilai
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {values.map((value, index) => (
              <Card key={value.title} className="!p-5">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-50 text-sm font-semibold text-brand-600">
                  {index + 1}
                </span>
                <h3 className="mt-3 font-semibold text-brand-600">
                  {value.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-400">
                  {value.description}
                </p>
              </Card>
            ))}
          </div>
        </section>

        <section aria-labelledby="layanan-autonex">
          <h2
            id="layanan-autonex"
            className="text-xl font-bold text-brand-600 sm:text-2xl"
          >
            Layanan Kami
          </h2>
          <p className="mt-2 max-w-3xl text-brand-400">
            AUTONEX menyediakan layanan yang mengikuti alur jual beli mobil
            seken, dari mencari iklan sampai berkomunikasi dengan penjual.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <Card key={service.title} className="!p-5">
                <h3 className="font-semibold text-brand-600">
                  {service.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-400">
                  {service.description}
                </p>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
