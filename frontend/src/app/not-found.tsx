import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto grid min-h-[55vh] max-w-3xl place-items-center px-4 py-12">
      <section className="w-full rounded-2xl border border-silver bg-white p-6 text-center shadow-card">
        <h1 className="text-2xl font-bold text-brand-600">
          Halaman tidak ditemukan.
        </h1>
        <p className="mt-2 text-sm text-brand-400">
          Periksa alamat halaman atau kembali ke katalog.
        </p>
        <Link
          className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-accent-500 px-4 text-sm font-semibold text-white hover:bg-accent-600"
          href="/mobil"
        >
          Buka Katalog
        </Link>
      </section>
    </main>
  );
}
