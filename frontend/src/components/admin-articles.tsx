"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useId,
  useState,
  type ChangeEvent,
  type FormEvent,
  type TextareaHTMLAttributes,
} from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  ImagePlus,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { articleHref } from "@/lib/articles";
import {
  fileNameToBannerAlt,
  imageFileToBannerDataUrl,
} from "@/lib/image-upload";
import { apiFetch } from "@/lib/api";
import { mapArtikelToArticle, type ApiArtikel } from "@/lib/api-types";
import { useAuth } from "@/components/auth-provider";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  PageTitle,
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

const ARTIKEL_PER_HALAMAN = 4;

function pageWindow(current: number, total: number): Array<number | "gap"> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }
  const pages: Array<number | "gap"> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) pages.push("gap");
  for (let page = start; page <= end; page += 1) pages.push(page);
  if (end < total - 1) pages.push("gap");
  pages.push(total);
  return pages;
}

const emptySection = (): SectionDraft => ({ heading: "", paragraphs: "" });

const emptyForm = (): ArticleForm => ({
  title: "",
  category: "",
  excerpt: "",
  image: "",
  imageAlt: "",
  cta: "Lihat katalog",
  ctaHref: "/mobil",
  sections: [emptySection()],
});

function splitParagraphs(value: string) {
  return value
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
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
            <h2 className="text-lg font-bold text-brand-600">Akses terbatas</h2>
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

  return <AdminArticlesContent />;
}

function AdminArticlesContent() {
  const [items, setItems] = useState<ApiArtikel[]>([]);
  const [form, setForm] = useState<ArticleForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [noticeTone, setNoticeTone] = useState<"info" | "error">("info");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadName, setUploadName] = useState("");
  const [halaman, setHalaman] = useState(1);
  const fileInputId = useId();
  const uploadedImage = form.image.startsWith("data:");
  const totalHalaman = Math.max(
    1,
    Math.ceil(items.length / ARTIKEL_PER_HALAMAN),
  );
  const halamanAktif = Math.min(halaman, totalHalaman);
  const mulai = (halamanAktif - 1) * ARTIKEL_PER_HALAMAN;
  const itemTampil = items.slice(mulai, mulai + ARTIKEL_PER_HALAMAN);
  const tombolDasar =
    "inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-sm font-semibold text-brand-600 transition-colors hover:bg-brand-50 disabled:cursor-not-allowed disabled:text-brand-300 disabled:hover:bg-transparent";

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadName(file.name);
    setNotice("");
    try {
      const dataUrl = await imageFileToBannerDataUrl(file);
      setForm((current) => ({
        ...current,
        image: dataUrl,
        imageAlt: current.imageAlt.trim()
          ? current.imageAlt
          : fileNameToBannerAlt(file.name),
      }));
      setNoticeTone("info");
      setNotice(
        `Gambar dari perangkat siap dipakai. Klik "${
          editingId ? "Simpan perubahan" : "Terbitkan artikel"
        }" untuk menyimpannya.`,
      );
    } catch (caught) {
      setNoticeTone("error");
      setNotice(
        caught instanceof Error ? caught.message : "Gambar gagal diproses.",
      );
    } finally {
      setUploading(false);
      input.value = "";
    }
  }

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch<{ artikel: ApiArtikel[] }>("/api/artikel");
      setItems(data.artikel ?? []);
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Gagal memuat artikel.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiFetch<{ artikel: ApiArtikel[] }>("/api/artikel")
      .then((data) => {
        if (active) setItems(data.artikel ?? []);
      })
      .catch((caught) => {
        if (!active) return;
        setError(
          caught instanceof Error ? caught.message : "Gagal memuat artikel.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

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

  function resetForm() {
    setForm(emptyForm());
    setEditingId(null);
    setUploadName("");
  }

  function startEdit(item: ApiArtikel) {
    setEditingId(item.id);
    setUploadName("");
    setForm({
      title: item.judul,
      category: item.kategori,
      excerpt: item.ringkasan,
      image: item.gambar,
      imageAlt: item.gambarAlt,
      cta: item.cta,
      ctaHref: item.ctaHref,
      sections: item.sections.map((section) => ({
        heading: section.heading,
        paragraphs: section.paragraphs.join("\n\n"),
      })),
    });
    setNotice("");
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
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
      setNoticeTone("error");
      setNotice(
        "Lengkapi judul, kategori, ringkasan, dan minimal satu bagian.",
      );
      return;
    }
    if (
      sections.some(
        (section) => !section.heading || section.paragraphs.length === 0,
      )
    ) {
      setNoticeTone("error");
      setNotice("Setiap bagian wajib punya subjudul dan isi paragraf.");
      return;
    }
    if (!form.image || (!editingId && !uploadedImage)) {
      setNoticeTone("error");
      setNotice("Pilih gambar artikel dari folder lokal.");
      return;
    }

    const payload = {
      judul: title,
      ringkasan: excerpt,
      kategori: category,
      gambar: form.image,
      gambarAlt: form.imageAlt.trim() || title,
      cta: form.cta.trim() || "Lihat katalog",
      ctaHref: form.ctaHref.trim() || "/mobil",
      sections,
    };

    setBusy(true);
    setNotice("");
    try {
      if (editingId) {
        const data = await apiFetch<{ artikel: ApiArtikel }>(
          `/api/admin/artikel/${editingId}`,
          { method: "PATCH", body: JSON.stringify(payload) },
        );
        setItems((list) =>
          list.map((item) => (item.id === editingId ? data.artikel : item)),
        );
        setNoticeTone("info");
        setNotice(`Artikel "${data.artikel.judul}" diperbarui.`);
      } else {
        const data = await apiFetch<{ artikel: ApiArtikel }>(
          "/api/admin/artikel",
          { method: "POST", body: JSON.stringify(payload) },
        );
        setItems((list) => [data.artikel, ...list]);
        setHalaman(1);
        setNoticeTone("info");
        setNotice(`Artikel "${data.artikel.judul}" berhasil diterbitkan.`);
      }
      resetForm();
    } catch (caught) {
      setNoticeTone("error");
      setNotice(
        caught instanceof Error ? caught.message : "Gagal menyimpan artikel.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function remove(item: ApiArtikel) {
    if (!window.confirm(`Hapus artikel "${item.judul}"?`)) return;
    setBusy(true);
    setNotice("");
    try {
      await apiFetch(`/api/admin/artikel/${item.id}`, { method: "DELETE" });
      setItems((list) => list.filter((row) => row.id !== item.id));
      if (editingId === item.id) resetForm();
      setNoticeTone("info");
      setNotice(`Artikel "${item.judul}" dihapus.`);
    } catch (caught) {
      setNoticeTone("error");
      setNotice(
        caught instanceof Error ? caught.message : "Gagal menghapus artikel.",
      );
    } finally {
      setBusy(false);
    }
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
            {editingId ? "Ubah artikel" : "Tulis artikel baru"}
          </h2>
          <div className="flex items-center gap-2">
            <Badge tone="blue">Khusus Admin</Badge>
            {editingId ? (
              <Button
                type="button"
                variant="quiet"
                onClick={resetForm}
                disabled={busy}
              >
                <X size={16} aria-hidden="true" />
                Batal ubah
              </Button>
            ) : null}
          </div>
        </div>
        <form className="mt-4 grid gap-4" onSubmit={submit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Judul artikel"
              value={form.title}
              onChange={(event) => setValue("title", event.target.value)}
              minLength={8}
              maxLength={160}
              placeholder="Contoh: Tips merawat mesin mobil"
              required
            />
            <Input
              label="Kategori"
              value={form.category}
              onChange={(event) => setValue("category", event.target.value)}
              list="article-category-options"
              minLength={3}
              maxLength={60}
              placeholder="Contoh: Perawatan"
              required
            />
            <datalist id="article-category-options">
              {[...new Set(items.map((article) => article.kategori))].map(
                (category) => (
                  <option key={category} value={category} />
                ),
              )}
            </datalist>
            <div className="grid content-start gap-1.5 text-sm font-medium text-brand-600">
              <span>Gambar dari folder lokal</span>
              <div className="flex min-h-11 items-center gap-2 rounded-lg border border-silver bg-white p-1.5 pl-2.5">
                <input
                  id={fileInputId}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  disabled={uploading || busy}
                  aria-label="Unggah gambar artikel dari folder lokal"
                  className="peer sr-only"
                />
                <label
                  htmlFor={fileInputId}
                  className="inline-flex min-h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-md bg-brand-50 px-2.5 text-sm font-semibold text-brand-600 transition-colors hover:bg-brand-100 peer-focus-visible:ring-2 peer-focus-visible:ring-accent-100 peer-disabled:cursor-not-allowed peer-disabled:opacity-50"
                >
                  <Upload size={14} aria-hidden="true" />
                  Pilih gambar
                </label>
                <span className="min-w-0 flex-1 truncate text-xs font-normal text-brand-400">
                  {uploading
                    ? "Memproses gambar..."
                    : uploadName || "Belum ada file dipilih"}
                </span>
              </div>
              <span className="text-xs font-normal text-brand-400">
                JPG, PNG, atau WEBP maksimal 12 MB. Gambar otomatis dikompres
                sebelum disimpan.
              </span>
            </div>
            <Input
              label="Alt text gambar"
              value={form.imageAlt}
              onChange={(event) => setValue("imageAlt", event.target.value)}
              maxLength={160}
              placeholder="Kosongkan untuk memakai judul"
            />
            <Input
              label="Teks tombol ajakan"
              value={form.cta}
              onChange={(event) => setValue("cta", event.target.value)}
              maxLength={60}
            />
            <Input
              label="Tujuan tombol"
              value={form.ctaHref}
              onChange={(event) => setValue("ctaHref", event.target.value)}
              maxLength={160}
              placeholder="/mobil"
            />
          </div>

          {uploadedImage ? (
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="blue">
                <ImagePlus size={12} aria-hidden="true" className="mr-1" />
                Gambar dari perangkat
              </Badge>
            </div>
          ) : null}
          {form.image && (editingId || uploadedImage) ? (
            <div className="overflow-hidden rounded-xl border border-silver">
              <Image
                src={form.image}
                alt={form.imageAlt || "Pratinjau gambar artikel"}
                width={640}
                height={360}
                unoptimized={!form.image.startsWith("/images/")}
                className="aspect-[16/9] w-full object-cover"
              />
            </div>
          ) : null}

          <TextArea
            label="Ringkasan"
            value={form.excerpt}
            onChange={(event) => setValue("excerpt", event.target.value)}
            rows={3}
            minLength={20}
            maxLength={300}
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
                    maxLength={140}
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
                      disabled={busy}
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
              disabled={busy}
            >
              <Plus size={16} aria-hidden="true" />
              Tambah bagian
            </Button>
          </div>

          <Button
            type="submit"
            className="justify-self-start"
            loading={busy || uploading}
            disabled={busy || uploading}
          >
            {editingId ? "Simpan perubahan" : "Terbitkan artikel"}
          </Button>
        </form>
      </Card>

      {notice ? (
        <p
          role="status"
          className={`mb-4 rounded-lg p-3 text-sm ${
            noticeTone === "error"
              ? "bg-amber-50 text-amber-800"
              : "bg-accent-50 text-accent-800"
          }`}
        >
          {notice}
        </p>
      ) : null}

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-brand-600">
          Artikel terbit ({items.length})
        </h2>
        <Link
          href="/artikel"
          className="inline-flex min-h-11 items-center text-sm font-semibold text-accent-600 hover:text-accent-700"
        >
          Lihat halaman publik
        </Link>
      </div>

      {loading ? (
        <Card>
          <div className="h-5 w-2/3 animate-pulse rounded bg-brand-100" />
          <div className="mt-3 h-5 w-1/2 animate-pulse rounded bg-brand-100" />
        </Card>
      ) : error ? (
        <Card>
          <p className="text-sm text-amber-800">{error}</p>
          <Button
            variant="secondary"
            className="mt-3"
            onClick={() => void load()}
          >
            Muat ulang
          </Button>
        </Card>
      ) : items.length ? (
        <>
          <div className="grid gap-3">
            {itemTampil.map((item) => {
              const article = mapArtikelToArticle(item);
              return (
                <Card key={item.id} className="!p-4">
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
                        variant="secondary"
                        onClick={() => startEdit(item)}
                        disabled={busy}
                        aria-label={`Ubah artikel ${article.title}`}
                      >
                        <Pencil size={16} aria-hidden="true" />
                        Ubah
                      </Button>
                      <Button
                        variant="danger"
                        onClick={() => void remove(item)}
                        disabled={busy}
                        aria-label={`Hapus artikel ${article.title}`}
                      >
                        <Trash2 size={16} aria-hidden="true" />
                        Hapus
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
          {totalHalaman > 1 ? (
            <nav
              aria-label="Navigasi halaman artikel"
              className="mt-6 flex flex-col items-center justify-between gap-3 rounded-2xl border border-silver bg-white px-4 py-3 sm:flex-row"
            >
              <div className="flex flex-wrap items-center justify-center gap-1">
                <button
                  type="button"
                  onClick={() => setHalaman(Math.max(1, halamanAktif - 1))}
                  disabled={halamanAktif === 1}
                  className={tombolDasar}
                >
                  <ChevronLeft size={16} aria-hidden="true" />
                  Sebelumnya
                </button>
                <ul className="flex flex-wrap items-center justify-center gap-1">
                  {pageWindow(halamanAktif, totalHalaman).map((item, index) =>
                    item === "gap" ? (
                      <li
                        key={`gap-${index}`}
                        aria-hidden="true"
                        className="px-1 text-sm text-brand-400"
                      >
                        …
                      </li>
                    ) : (
                      <li key={item}>
                        <button
                          type="button"
                          onClick={() => setHalaman(item)}
                          aria-label={`Halaman ${item}`}
                          aria-current={
                            item === halamanAktif ? "page" : undefined
                          }
                          className={`inline-flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
                            item === halamanAktif
                              ? "bg-accent-500 text-white"
                              : "text-brand-600 hover:bg-brand-50"
                          }`}
                        >
                          {item}
                        </button>
                      </li>
                    ),
                  )}
                </ul>
                <button
                  type="button"
                  onClick={() =>
                    setHalaman(Math.min(totalHalaman, halamanAktif + 1))
                  }
                  disabled={halamanAktif === totalHalaman}
                  className={tombolDasar}
                >
                  Berikutnya
                  <ChevronRight size={16} aria-hidden="true" />
                </button>
              </div>
              <p className="text-xs text-brand-400 sm:text-sm">
                Menampilkan {mulai + 1}–
                {Math.min(items.length, mulai + ARTIKEL_PER_HALAMAN)} dari{" "}
                {items.length} artikel
              </p>
            </nav>
          ) : null}
        </>
      ) : (
        <EmptyState
          title="Belum ada artikel."
          description="Tulis artikel pertama lewat formulir di atas."
        />
      )}
    </>
  );
}
