import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { faqCategories, faqCount } from "@/lib/faqs";
import { Card, PageTitle } from "@/components/ui";

export function FaqPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <PageTitle
        title="Pertanyaan yang Sering Diajukan"
        description={`${faqCount} jawaban singkat tentang jual beli mobil, inspeksi, simulasi cicilan, tukar tambah, dan akun AUTONEX.`}
      />

      <nav
        aria-label="Kategori pertanyaan"
        className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:overflow-visible sm:px-0"
      >
        <div className="flex w-max gap-2 pb-1 sm:w-auto sm:flex-wrap">
          {faqCategories.map((category) => (
            <a
              key={category.id}
              href={`#${category.id}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-silver bg-white px-4 text-sm font-medium text-brand-600 transition-colors hover:border-brand-600 hover:bg-brand-50"
            >
              {category.label}
              <span className="rounded-full bg-brand-100 px-2 py-0.5 text-xs text-brand-500">
                {category.items.length}
              </span>
            </a>
          ))}
        </div>
      </nav>

      <div className="mt-8 grid gap-10">
        {faqCategories.map((category) => (
          <section
            key={category.id}
            id={category.id}
            className="short-viewport-scroll-mt scroll-mt-32"
            aria-labelledby={`${category.id}-title`}
          >
            <h2
              id={`${category.id}-title`}
              className="text-xl font-bold text-brand-600 sm:text-2xl"
            >
              {category.label}
            </h2>
            <p className="mt-1 text-sm text-brand-400">
              {category.description}
            </p>

            <div className="mt-4 grid gap-3">
              {category.items.map((item, index) => (
                <details
                  key={item.question}
                  className="motion-card group rounded-2xl border border-silver bg-white shadow-card"
                  open={index === 0}
                >
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-4 px-5 py-4 [&::-webkit-details-marker]:hidden">
                    <h3 className="font-semibold leading-snug text-brand-600">
                      {item.question}
                    </h3>
                    <ChevronDown
                      aria-hidden="true"
                      size={20}
                      className="mt-0.5 shrink-0 text-brand-400 transition-transform group-open:rotate-180"
                    />
                  </summary>
                  <div className="px-5 pb-5 text-sm leading-relaxed text-brand-400">
                    {item.answer.map((paragraph) => (
                      <p key={paragraph} className="mt-2 first:mt-0">
                        {paragraph}
                      </p>
                    ))}
                    {item.steps ? (
                      <ol className="mt-3 grid gap-2">
                        {item.steps.map((step, stepIndex) => (
                          <li key={step} className="flex gap-3">
                            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-100 text-xs font-semibold text-brand-600">
                              {stepIndex + 1}
                            </span>
                            <span className="pt-0.5">{step}</span>
                          </li>
                        ))}
                      </ol>
                    ) : null}
                    {item.note ? (
                      <p className="mt-3 rounded-xl bg-brand-50 px-3 py-2 text-brand-600">
                        {item.note}
                      </p>
                    ) : null}
                  </div>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>

      <Card className="mt-10">
        <h2 className="text-lg font-bold text-brand-600">
          Belum menemukan jawaban?
        </h2>
        <p className="mt-1 text-sm text-brand-400">
          Mulai dari katalog untuk melihat mobil aktif, atau baca panduan jual
          beli di halaman artikel.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href="/mobil"
            className="inline-flex min-h-11 items-center rounded-lg border border-accent-500 bg-accent-500 px-4 text-sm font-semibold text-white hover:bg-accent-600"
          >
            Lihat katalog
          </Link>
          <Link
            href="/jual-mobil"
            className="inline-flex min-h-11 items-center rounded-lg border border-brand-600 bg-white px-4 text-sm font-semibold text-brand-600 hover:bg-brand-50"
          >
            Jual mobil
          </Link>
          <Link
            href="/artikel"
            className="inline-flex min-h-11 items-center rounded-lg border border-transparent px-4 text-sm font-semibold text-brand-600 hover:bg-brand-50"
          >
            Baca artikel
          </Link>
        </div>
      </Card>
    </div>
  );
}
