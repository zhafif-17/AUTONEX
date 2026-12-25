"use client";

import Link from "next/link";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto grid min-h-[55vh] max-w-3xl place-items-center px-4 py-12">
      <section className="w-full rounded-2xl border border-silver bg-white p-6 text-center shadow-card">
        <h1 className="text-2xl font-bold text-brand-600">
          Halaman belum dapat ditampilkan.
        </h1>
        <p className="mt-2 text-sm text-brand-400">
          Coba muat ulang halaman. Jika masalah berlanjut, kembali ke beranda.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            className="min-h-11 rounded-lg bg-accent-500 px-4 text-sm font-semibold text-white hover:bg-accent-600"
            onClick={() => reset()}
          >
            Coba Lagi
          </button>
          <Link
            className="inline-flex min-h-11 items-center rounded-lg border border-brand-600 px-4 text-sm font-semibold text-brand-600 hover:bg-brand-50"
            href="/"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </section>
    </main>
  );
}
