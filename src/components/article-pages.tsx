"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  ChevronRight,
  Clock,
  MessageCircle,
} from "lucide-react";
import {
  articleHref,
  automotiveArticles,
  categoriesForArticles,
  type Article,
} from "@/lib/articles";
import { useArticles } from "@/components/use-articles";
import { PageTitle } from "@/components/ui";

function ArticleMeta({ article }: { article: Article }) {
  return (
    <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-brand-400">
      <span className="inline-flex items-center gap-1.5">
        <CalendarDays size={14} aria-hidden="true" />
        {article.date}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <Clock size={14} aria-hidden="true" />
        {article.readTime}
      </span>
    </span>
  );
}

function ArticleCard({ article }: { article: Article }) {
  return (
    <Link
      href={articleHref(article.slug)}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-silver bg-white shadow-card transition-colors hover:border-accent-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500"
    >
      <span className="relative block aspect-[16/9] w-full overflow-hidden bg-snow">
        <Image
          src={article.image}
          alt={article.imageAlt}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <span className="absolute top-3 left-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-accent-600 shadow-sm">
          {article.category}
        </span>
      </span>
      <span className="flex flex-1 flex-col p-4 sm:p-5">
        <h2 className="line-clamp-2 text-base font-semibold text-brand-600 transition-colors group-hover:text-accent-600 sm:text-lg">
          {article.title}
        </h2>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-brand-400">
          {article.excerpt}
        </p>
        <span className="mt-auto pt-4">
          <ArticleMeta article={article} />
        </span>
        <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-accent-600">
          Baca artikel
          <ChevronRight size={16} aria-hidden="true" />
        </span>
      </span>
    </Link>
  );
}

export function ArticlesPage() {
  const [category, setCategory] = useState("Semua");
  const { articles } = useArticles();
  const categories = useMemo(() => categoriesForArticles(articles), [articles]);
  const filtered = useMemo(
    () =>
      category === "Semua"
        ? articles
        : articles.filter((article) => article.category === category),
    [articles, category],
  );
  const [featured, ...rest] = filtered;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <PageTitle
        title="Artikel & Panduan Otomotif"
        description="Tips singkat, panduan jual beli, dan hitungan kredit yang membantu Anda mengambil keputusan tanpa menyesal."
      />

      <div
        className="mb-6 flex flex-wrap gap-2"
        role="group"
        aria-label="Filter kategori artikel"
      >
        {categories.map((item) => {
          const active = item === category;
          return (
            <button
              key={item}
              type="button"
              aria-pressed={active}
              onClick={() => setCategory(item)}
              className={`inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium transition-colors ${
                active
                  ? "border-brand-600 bg-brand-600 text-white"
                  : "border-silver bg-white text-brand-600 hover:border-accent-300 hover:text-accent-600"
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>

      {featured ? (
        <Link
          href={articleHref(featured.slug)}
          className="group grid overflow-hidden rounded-2xl border border-silver bg-white shadow-card transition-colors hover:border-accent-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500 lg:grid-cols-2"
        >
          <span className="relative block aspect-[16/9] w-full overflow-hidden bg-snow lg:aspect-auto lg:h-full lg:min-h-64">
            <Image
              src={featured.image}
              alt={featured.imageAlt}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
            <span className="absolute top-3 left-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-accent-600 shadow-sm">
              Pilihan editor
            </span>
          </span>
          <span className="flex flex-col justify-center p-5 sm:p-6">
            <span className="text-xs font-semibold text-accent-600">
              {featured.category}
            </span>
            <h2 className="mt-2 text-xl font-bold leading-snug text-brand-600 transition-colors group-hover:text-accent-600 sm:text-2xl">
              {featured.title}
            </h2>
            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-brand-400">
              {featured.excerpt}
            </p>
            <span className="mt-4">
              <ArticleMeta article={featured} />
            </span>
            <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-accent-600">
              Baca artikel
              <ChevronRight size={16} aria-hidden="true" />
            </span>
          </span>
        </Link>
      ) : null}

      {rest.length ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:mt-8 lg:grid-cols-3">
          {rest.map((article) => (
            <ArticleCard key={article.slug} article={article} />
          ))}
        </div>
      ) : null}

      {!filtered.length ? (
        <div className="rounded-2xl border border-dashed border-silver bg-white px-6 py-12 text-center">
          <h2 className="text-lg font-semibold text-brand-600">
            Belum ada artikel di kategori ini
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-brand-400">
            Coba pilih kategori lain untuk melihat panduan otomotif lainnya.
          </p>
        </div>
      ) : null}

      <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-silver bg-brand-50 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <h2 className="text-lg font-bold text-brand-600">
            Sudah paham teorinya?
          </h2>
          <p className="mt-1 text-sm text-brand-400">
            Lihat mobil seken yang sudah melalui inspeksi di katalog AUTONEX.
          </p>
        </div>
        <Link
          href="/mobil"
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg bg-accent-500 px-4 text-sm font-semibold text-white hover:bg-accent-600"
        >
          Cari mobil
        </Link>
      </div>
    </div>
  );
}

export function ArticleDetailPage({
  article,
  articles = automotiveArticles,
}: {
  article: Article;
  articles?: Article[];
}) {
  const related = articles
    .filter((item) => item.slug !== article.slug)
    .slice(0, 3);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <Link
        href="/artikel"
        className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-accent-600 hover:text-accent-700"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Artikel &amp; Panduan
      </Link>

      <article className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
        <div className="min-w-0">
          <span className="inline-flex rounded-full bg-accent-50 px-3 py-1 text-xs font-semibold text-accent-700">
            {article.category}
          </span>
          <h1 className="mt-3 text-3xl font-bold leading-tight text-brand-600 sm:text-4xl">
            {article.title}
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-brand-400">
            {article.excerpt}
          </p>
          <div className="mt-4">
            <ArticleMeta article={article} />
          </div>

          <div className="relative mt-6 block aspect-[16/9] w-full overflow-hidden rounded-2xl border border-silver bg-snow">
            <Image
              src={article.image}
              alt={article.imageAlt}
              fill
              sizes="(min-width: 1024px) 760px, 100vw"
              className="object-cover"
              priority
            />
          </div>

          <div className="mt-8 max-w-3xl">
            {article.sections.map((section) => (
              <section key={section.heading} className="mt-6 first:mt-0">
                <h2 className="text-xl font-bold text-brand-600">
                  {section.heading}
                </h2>
                {section.paragraphs.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="mt-3 text-base leading-relaxed text-brand-500"
                  >
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}
          </div>

          <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-silver bg-brand-50 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-brand-600">
                Lanjut ke langkah berikutnya
              </h2>
              <p className="mt-1 text-sm text-brand-400">
                Terapkan panduan ini langsung di AUTONEX.
              </p>
            </div>
            <Link
              href={article.ctaHref}
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1 rounded-lg bg-accent-500 px-4 text-sm font-semibold text-white hover:bg-accent-600"
            >
              {article.cta}
              <ChevronRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <aside className="grid content-start gap-4 lg:sticky lg:top-6">
          <div className="rounded-2xl border border-silver bg-white p-5 shadow-card">
            <h2 className="text-base font-bold text-brand-600">
              Butuh bantuan memilih?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-brand-400">
              Tim AUTONEX siap membantu membandingkan mobil dan menghitung
              cicilan yang sesuai anggaran Anda.
            </p>
            <Link
              href="/mobil"
              className="mt-3 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-accent-600 hover:text-accent-700"
            >
              <MessageCircle size={16} aria-hidden="true" />
              Lihat katalog mobil
            </Link>
          </div>
          <div className="rounded-2xl border border-silver bg-white p-5 shadow-card">
            <h2 className="text-base font-bold text-brand-600">
              Hitung cicilan
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-brand-400">
              Masukkan harga mobil dan DP untuk melihat perkiraan cicilan
              bulanan.
            </p>
            <Link
              href="/simulasi-cicilan"
              className="mt-3 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-accent-600 hover:text-accent-700"
            >
              Buka simulator
              <ChevronRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </aside>
      </article>

      <section aria-labelledby="related-title" className="mt-10">
        <h2
          id="related-title"
          className="text-xl font-bold text-brand-600 sm:text-2xl"
        >
          Artikel lainnya
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {related.map((item) => (
            <ArticleCard key={item.slug} article={item} />
          ))}
        </div>
      </section>
    </div>
  );
}

export function ArticleDetailRoute({
  slug,
  initialArticle,
}: {
  slug: string;
  initialArticle?: Article;
}) {
  const { articles, ready } = useArticles();
  const article = articles.find((item) => item.slug === slug);

  if (!article) {
    if (!ready && initialArticle) {
      return (
        <ArticleDetailPage
          article={initialArticle}
          articles={automotiveArticles}
        />
      );
    }
    if (!ready) {
      return (
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <div className="h-5 w-40 animate-pulse rounded bg-brand-100" />
          <div className="mt-4 h-10 w-3/4 animate-pulse rounded bg-brand-100" />
          <div className="mt-3 h-5 w-2/3 animate-pulse rounded bg-brand-100" />
          <div className="mt-6 aspect-[16/9] w-full animate-pulse rounded-2xl bg-brand-100" />
        </div>
      );
    }
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-brand-600 sm:text-3xl">
          Artikel tidak ditemukan
        </h1>
        <p className="mx-auto mt-3 max-w-md text-brand-400">
          Artikel ini tidak tersedia atau sudah dihapus oleh admin.
        </p>
        <Link
          href="/artikel"
          className="mt-6 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg bg-accent-500 px-4 text-sm font-semibold text-white hover:bg-accent-600"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Lihat semua artikel
        </Link>
      </div>
    );
  }

  return <ArticleDetailPage article={article} articles={articles} />;
}
