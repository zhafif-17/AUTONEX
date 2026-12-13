"use client";

import Link from "next/link";
import {
  useState,
  type FormEvent,
  type TextareaHTMLAttributes,
} from "react";
import { CalendarDays, Clock, Plus, Trash2 } from "lucide-react";
import {
  articleHref,
  articleImageOptions,
  type Article,
} from "@/lib/articles";
import type { DemoRole } from "@/lib/demo-accounts";
import { useAuth } from "@/components/auth-provider";
import { useArticles } from "@/components/use-articles";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  PageTitle,
  Select,
} from "@/components/ui";

type SectionDraft = {
  heading: string;
  paragraphs: string;
};

type ArticleForm = {
  title: string;
  category: string;
  excerpt: string;
  image: string;
  imageAlt: string;
  cta: string;
  ctaHref: string;
  sections: SectionDraft[];
};

const emptySection = (): SectionDraft => ({ heading: "", paragraphs: "" });

const emptyForm = (): ArticleForm => ({
  title: "",
  category: "",
  excerpt: "",
  image: articleImageOptions[0].value,
  imageAlt: "",
  cta: "Lihat katalog",
  ctaHref: "/mobil",
  sections: [emptySection()],
});

function slugify(value: string) {
  const slug = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug || "artikel-baru";
}

function uniqueSlug(base: string, articles: Article[]) {
  let slug = base;
  let counter = 2;
  while (articles.some((article) => article.slug === slug)) {
    slug = `${base}-${counter}`;
    counter += 1;
  }
  return slug;
}

function todayLabel() {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date());
}

function splitParagraphs(value: string) {
  return value
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

function readTimeFor(sections: SectionDraft[]) {
  const words = sections
    .flatMap((section) => section.paragraphs.split(/\s+/))
    .filter(Boolean).length;
  return `${Math.max(2, Math.ceil(words / 200))} menit baca`;
}

function TextArea({
  label,
  hint,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  hint?: string;
}) {
  return (
    <label className="grid content-start gap-1.5 text-sm font-medium text-brand-600">
      {label}
      <textarea
        className="w-full rounded-lg border border-silver bg-white px-3 py-2.5 text-brand-900 placeholder:text-brand-300 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100"
        {...props}
      />
      {hint ? (
        <span className="text-xs font-normal text-brand-400">{hint}</span>
      ) : null}
    </label>
  );
}

export function ArticlesAdminPage() {
  const { account, ready, homePath } = useAuth();

  if (!ready) {
    return (
      <>
        <PageTitle
          title="Kelola Artikel & Panduan"
          description="Buat dan hapus artikel otomotif yang tampil di situs publik."
        />
        <Card>
          <div className="h-5 w-2/3 animate-pulse rounded bg-brand-100" />
          <div className="mt-3 h-5 w-1/2 animate-pulse rounded bg-brand-100" />
        </Card>
      </>
    );
  }

  if (!account) {
    return (
      <>
        <PageTitle
          title="Kelola Artikel & Panduan"
          description="Buat dan hapus artikel otomotif yang tampil di situs publik."
        />
        <Card>
          <h2 className="text-lg font-bold text-brand-600">
            Masuk sebagai admin
          </h2>
          <p className="mt-2 text-sm text-brand-400">
            Halaman ini hanya dapat diakses oleh akun dengan peran Admin.
          </p>
          <Link
            href="/masuk"
            className="mt-4 inline-flex min-h-11 items-center justify-center rounded-lg bg-accent-500 px-4 text-sm font-semibold text-white hover:bg-accent-600"
          >
            Login/daftar
          </Link>
        </Card>
      </>
    );
  }

  if (account.role !== "ADMIN") {
    return (
      <>
        <PageTitle
          title="Kelola Artikel & Panduan"
          description="Buat dan hapus artikel otomotif yang tampil di situs publik."
        />
        <Card>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold text-brand-600">
              Akses terbatas
            </h2>
            <Badge tone="amber">
              {account.role === "SELLER" ? "Penjual" : "Pembeli"}
            </Badge>
          </div>
          <p className="mt-2 text-sm text-brand-400">
            Hanya akun Admin yang dapat membuat atau menghapus artikel. Akun
            Anda tetap bisa membaca semua artikel di halaman publik.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href="/artikel"
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-accent-500 px-4 text-sm font-semibold text-white hover:bg-accent-600"
            >
              Baca artikel
            </Link>
            <Link
              href={homePath}
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-brand-600 bg-white px-4 text-sm font-semibold text-brand-600 hover:bg-brand-50"
            >
              Kembali ke area saya
            </Link>
          </div>
        </Card>
      </>
    );
  }

  return <AdminArticlesContent role={account.role} />;
}

function AdminArticlesContent({ role }: { role: DemoRole }) {
  const { articles, createArticle, deleteArticle } = useArticles();
  const [form, setForm] = useState<ArticleForm>(emptyForm);
  const [notice, setNotice] = useState("");

  function setValue<K extends keyof ArticleForm>(
    key: K,
    value: ArticleForm[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function setSection(index: number, changes: Partial<SectionDraft>) {
    setForm((current) => ({
      ...current,
      sections: current.sections.map((section, position) =>
        position === index ? { ...section, ...changes } : section,
      ),
    }));
  }

  function addSection() {
    setForm((current) => ({
      ...current,
      sections: [...current.sections, emptySection()],
    }));
  }

  function removeSection(index: number) {
    setForm((current) => ({
      ...current,
      sections: current.sections.filter((_, position) => position !== index),
    }));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = form.title.trim();
    const category = form.category.trim();
    const excerpt = form.excerpt.trim();
    const sections = form.sections
      .map((section) => ({
        heading: section.heading.trim(),
        paragraphs: splitParagraphs(section.paragraphs),
      }))
      .filter((section) => section.heading || section.paragraphs.length);

    if (!title || !category || !excerpt || !sections.length) {
      setNotice("Lengkapi judul, kategori, ringkasan, dan minimal satu bagian.");
      return;
    }
    if (
      sections.some(
        (section) => !section.heading || section.paragraphs.length === 0,
      )
    ) {
      setNotice("Setiap bagian wajib punya subjudul dan isi paragraf.");
      return;
    }

    const article: Article = {
      slug: uniqueSlug(slugify(title), articles),
      title,
      excerpt,
      category,
      date: todayLabel(),
      readTime: readTimeFor(form.sections),
      image: form.image,
      imageAlt: form.imageAlt.trim() || title,
      cta: form.cta.trim() || "Lihat katalog",
      ctaHref: form.ctaHref.trim() || "/mobil",
      sections,
    };

    if (!createArticle(article, role)) {
      setNotice("Artikel hanya dapat ditambahkan oleh akun Admin.");
      return;
    }
    setForm(emptyForm());
    setNotice(`Artikel "${article.title}" berhasil diterbitkan.`);
  }

  function remove(article: Article) {
    if (!window.confirm(`Hapus artikel "${article.title}"?`)) return;
    if (!deleteArticle(article.slug, role)) {
      setNotice("Artikel hanya dapat dihapus oleh akun Admin.");
      return;
    }
    setNotice(`Artikel "${article.title}" dihapus.`);
  }

  return (
    <>
      <PageTitle
        title="Kelola Artikel & Panduan"
        description="Buat artikel otomotif baru atau hapus artikel yang sudah tampil di situs publik."
      />

      <Card className="mb-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-brand-600">
            Tulis artikel baru
          </h2>
          <Badge tone="blue">Khusus Admin</Badge>
        </div>
        <form className="mt-4 grid gap-4" onSubmit={submit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Judul artikel"
              value={form.title}
              onChange={(event) => setValue("title", event.target.value)}
              minLength={8}
              maxLength={140}
              placeholder="Contoh: Tips merawat mesin mobil"
              required
            />
            <Input
              label="Kategori"
              value={form.category}
              onChange={(event) => setValue("category", event.target.value)}
              list="article-category-options"
              minLength={3}
              maxLength={40}
              placeholder="Contoh: Perawatan"
              required
            />
            <datalist id="article-category-options">
              {[...new Set(articles.map((article) => article.category))].map(
                (category) => (
                  <option key={category} value={category} />
                ),
              )}
            </datalist>
            <Select
              label="Gambar"
              value={form.image}
              onChange={(event) => setValue("image", event.target.value)}
            >
              {articleImageOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
            <Input
              label="Alt text gambar"
              value={form.imageAlt}
              onChange={(event) => setValue("imageAlt", event.target.value)}
              maxLength={120}
              placeholder="Kosongkan untuk memakai judul"
            />
            <Input
              label="Teks tombol ajakan"
              value={form.cta}
              onChange={(event) => setValue("cta", event.target.value)}
              maxLength={40}
            />
            <Input
              label="Tujuan tombol"
              value={form.ctaHref}
              onChange={(event) => setValue("ctaHref", event.target.value)}
              maxLength={120}
              placeholder="/mobil"
            />
          </div>

          <TextArea
            label="Ringkasan"
            value={form.excerpt}
            onChange={(event) => setValue("excerpt", event.target.value)}
            rows={3}
            minLength={20}
            maxLength={240}
            placeholder="Satu atau dua kalimat yang membuat pembaca ingin membuka artikel."
            required
          />

          <div className="grid gap-3">
            <p className="text-sm font-semibold text-brand-600">Isi artikel</p>
            {form.sections.map((section, index) => (
              <fieldset
                key={index}
                className="rounded-xl border border-silver bg-brand-50/60 p-4"
              >
                <legend className="px-1 text-sm font-semibold text-brand-600">
                  Bagian {index + 1}
                </legend>
                <div className="grid gap-3">
                  <Input
                    label="Subjudul bagian"
                    value={section.heading}
                    onChange={(event) =>
                      setSection(index, { heading: event.target.value })
                    }
                    maxLength={120}
                    required
                  />
                  <TextArea
                    label="Isi bagian"
                    value={section.paragraphs}
                    onChange={(event) =>
                      setSection(index, { paragraphs: event.target.value })
                    }
                    rows={4}
                    hint="Pisahkan paragraf dengan satu baris kosong."
                    required
                  />
                  {form.sections.length > 1 ? (
                    <Button
                      type="button"
                      variant="quiet"
                      className="justify-self-start"
                      onClick={() => removeSection(index)}
                    >
                      <Trash2 size={16} aria-hidden="true" />
                      Hapus bagian
                    </Button>
                  ) : null}
                </div>
              </fieldset>
            ))}
            <Button
              type="button"
              variant="secondary"
              className="justify-self-start"
              onClick={addSection}
            >
              <Plus size={16} aria-hidden="true" />
              Tambah bagian
            </Button>
          </div>

          <Button type="submit" className="justify-self-start">
            Terbitkan artikel
          </Button>
        </form>
      </Card>

      {notice ? (
        <p
          role="status"
          className="mb-4 rounded-lg bg-accent-50 p-3 text-sm text-accent-800"
        >
          {notice}
        </p>
      ) : null}

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-brand-600">
          Artikel terbit ({articles.length})
        </h2>
        <Link
          href="/artikel"
          className="inline-flex min-h-11 items-center text-sm font-semibold text-accent-600 hover:text-accent-700"
        >
          Lihat halaman publik
        </Link>
      </div>

      {articles.length ? (
        <div className="grid gap-3">
          {articles.map((article) => (
            <Card key={article.slug} className="!p-4">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="blue">{article.category}</Badge>
                    <span className="inline-flex items-center gap-1 text-xs text-brand-400">
                      <CalendarDays size={14} aria-hidden="true" />
                      {article.date}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-brand-400">
                      <Clock size={14} aria-hidden="true" />
                      {article.readTime}
                    </span>
                  </div>
                  <h3 className="mt-2 font-semibold text-brand-600">
                    {article.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-sm text-brand-400">
                    {article.excerpt}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <Link
                    href={articleHref(article.slug)}
                    className="inline-flex min-h-11 items-center justify-center rounded-lg border border-brand-600 bg-white px-4 text-sm font-semibold text-brand-600 hover:bg-brand-50"
                  >
                    Lihat
                  </Link>
                  <Button
                    variant="danger"
                    onClick={() => remove(article)}
                    aria-label={`Hapus artikel ${article.title}`}
                  >
                    <Trash2 size={16} aria-hidden="true" />
                    Hapus
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          title="Belum ada artikel."
          description="Tulis artikel pertama lewat formulir di atas."
        />
      )}
    </>
  );
}
