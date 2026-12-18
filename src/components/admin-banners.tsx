"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState, type ChangeEvent, type FormEvent } from "react";
import { ImagePlus, Images, Plus, Trash2, Upload } from "lucide-react";
import { bannerImageOptions } from "@/lib/banners";
import type { ApiBanner } from "@/lib/api-types";
import {
  fileNameToBannerAlt,
  imageFileToBannerDataUrl,
} from "@/lib/image-upload";
import { useAuth } from "@/components/auth-provider";
import { useBanners } from "@/components/use-banners";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  PageTitle,
  Select,
} from "@/components/ui";

type BannerForm = {
  image: string;
  alt: string;
  href: string;
};

const emptyForm = (): BannerForm => ({
  image: bannerImageOptions[0].value,
  alt: "",
  href: "",
});

export function BannersAdminPage() {
  const { account, ready, homePath } = useAuth();

  if (!ready) {
    return (
      <>
        <PageTitle
          title="Kelola Banner Beranda"
          description="Tambah atau hapus banner yang tampil di bagian atas beranda."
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
          title="Kelola Banner Beranda"
          description="Tambah atau hapus banner yang tampil di bagian atas beranda."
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
          title="Kelola Banner Beranda"
          description="Tambah atau hapus banner yang tampil di bagian atas beranda."
        />
        <Card>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold text-brand-600">Akses terbatas</h2>
            <Badge tone="amber">
              {account.role === "SELLER" ? "Penjual" : "Pembeli"}
            </Badge>
          </div>
          <p className="mt-2 text-sm text-brand-400">
            Hanya akun Admin yang dapat menambah atau menghapus banner. Banner
            yang sudah tayang tetap bisa dilihat semua pengunjung di beranda.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-accent-500 px-4 text-sm font-semibold text-white hover:bg-accent-600"
            >
              Lihat beranda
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

  return <AdminBannersContent />;
}

function AdminBannersContent() {
  const {
    banners,
    loading,
    error,
    reload,
    createBanner,
    updateBanner,
    deleteBanner,
  } = useBanners();
  const [form, setForm] = useState<BannerForm>(emptyForm);
  const [notice, setNotice] = useState("");
  const [noticeTone, setNoticeTone] = useState<"info" | "error">("info");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [uploadName, setUploadName] = useState("");
  const fileInputId = useId();
  const uploadedImage = form.image.startsWith("data:");

  function setValue<K extends keyof BannerForm>(key: K, value: BannerForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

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
        alt: current.alt.trim() ? current.alt : fileNameToBannerAlt(file.name),
      }));
      setNoticeTone("info");
      setNotice(
        'Gambar dari perangkat siap dipakai. Klik "Tambah banner" untuk menayangkannya.',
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

  function resetUploadedImage() {
    setForm((current) => ({ ...current, image: bannerImageOptions[0].value }));
    setUploadName("");
    setNoticeTone("info");
    setNotice("Gambar unggahan dibatalkan, memakai gambar galeri.");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const alt = form.alt.trim();
    if (!alt) {
      setNoticeTone("error");
      setNotice("Isi teks alternatif agar banner mudah dipahami.");
      return;
    }

    setSubmitting(true);
    setNotice("");
    try {
      await createBanner({
        gambar: form.image,
        alt,
        tautan: form.href.trim() || undefined,
      });
      setForm(emptyForm());
      setUploadName("");
      setNoticeTone("info");
      setNotice("Banner baru ditambahkan dan langsung tayang di beranda.");
    } catch (caught) {
      setNoticeTone("error");
      setNotice(
        caught instanceof Error ? caught.message : "Gagal menyimpan banner.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleActive(banner: ApiBanner) {
    const nextAktif = banner.aktif === false;
    setBusyId(banner.id);
    setNotice("");
    try {
      await updateBanner(banner.id, { aktif: nextAktif });
      setNoticeTone("info");
      setNotice(
        nextAktif ? "Banner diaktifkan kembali." : "Banner dinonaktifkan.",
      );
    } catch (caught) {
      setNoticeTone("error");
      setNotice(
        caught instanceof Error
          ? caught.message
          : "Gagal memperbarui status banner.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function remove(banner: ApiBanner) {
    if (!window.confirm("Hapus banner ini dari beranda?")) return;
    setBusyId(banner.id);
    setNotice("");
    try {
      await deleteBanner(banner.id);
      setNoticeTone("info");
      setNotice("Banner dihapus dari beranda.");
    } catch (caught) {
      setNoticeTone("error");
      setNotice(
        caught instanceof Error ? caught.message : "Gagal menghapus banner.",
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <PageTitle
        title="Kelola Banner Beranda"
        description="Banner tampil sebagai carousel yang bisa digeser di bagian atas beranda."
      />

      <Card className="mb-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-brand-600">
            Tambah banner baru
          </h2>
          <Badge tone="blue">Khusus Admin</Badge>
        </div>
        <form className="mt-4 grid gap-4" onSubmit={submit}>
          <div className="grid items-start gap-4 sm:grid-cols-2">
            <Select
              label="Gambar dari galeri AUTONEX"
              value={uploadedImage ? "" : form.image}
              onChange={(event) => {
                if (event.target.value) setValue("image", event.target.value);
              }}
            >
              {uploadedImage ? (
                <option value="">Gambar unggahan dipakai</option>
              ) : null}
              {bannerImageOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
            <div className="grid content-start gap-1.5 text-sm font-medium text-brand-600">
              <span>Atau unggah gambar dari perangkat</span>
              <div className="flex min-h-11 items-center gap-2 rounded-lg border border-silver bg-white p-1.5 pl-2.5">
                <input
                  id={fileInputId}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  disabled={uploading || submitting}
                  aria-label="Unggah gambar banner dari folder lokal"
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
                sebelum disimpan ke server.
              </span>
            </div>
            <Input
              label="Teks alternatif gambar"
              value={form.alt}
              onChange={(event) => setValue("alt", event.target.value)}
              maxLength={140}
              placeholder="Contoh: Promo mobil keluarga AUTONEX"
              required
            />
            <Input
              label="Tujuan saat banner diklik (opsional)"
              value={form.href}
              onChange={(event) => setValue("href", event.target.value)}
              maxLength={120}
              placeholder="/mobil"
            />
          </div>
          {uploadedImage ? (
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="blue">
                <ImagePlus size={12} aria-hidden="true" className="mr-1" />
                Gambar dari perangkat
              </Badge>
              <Button
                type="button"
                variant="quiet"
                onClick={resetUploadedImage}
              >
                Batalkan gambar unggahan
              </Button>
            </div>
          ) : null}
          <div className="overflow-hidden rounded-xl border border-silver">
            <Image
              src={form.image}
              alt={form.alt || "Pratinjau banner"}
              width={480}
              height={240}
              unoptimized={uploadedImage}
              className="aspect-[2/1] w-full object-cover"
            />
          </div>
          <Button
            type="submit"
            className="justify-self-start"
            disabled={uploading || submitting}
            loading={uploading || submitting}
          >
            <Plus size={16} aria-hidden="true" />
            Tambah banner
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
          Daftar banner ({banners.length})
        </h2>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center text-sm font-semibold text-accent-600 hover:text-accent-700"
        >
          Lihat beranda
        </Link>
      </div>

      {loading ? (
        <Card>
          <div className="h-5 w-1/2 animate-pulse rounded bg-brand-100" />
          <div className="mt-3 h-5 w-1/3 animate-pulse rounded bg-brand-100" />
        </Card>
      ) : error ? (
        <Card>
          <p className="text-sm text-amber-800">{error}</p>
          <Button
            variant="secondary"
            className="mt-3"
            onClick={() => void reload()}
          >
            Muat ulang
          </Button>
        </Card>
      ) : banners.length ? (
        <div className="grid gap-3">
          {banners.map((banner) => {
            const isActive = banner.aktif !== false;
            const busy = busyId === banner.id;
            return (
              <Card key={banner.id} className="!p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="w-full shrink-0 overflow-hidden rounded-lg border border-silver sm:w-48">
                    <Image
                      src={banner.gambar}
                      alt=""
                      width={240}
                      height={120}
                      unoptimized={banner.gambar.startsWith("data:")}
                      className="aspect-[2/1] w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="blue">
                        <Images size={12} aria-hidden="true" className="mr-1" />
                        Banner
                      </Badge>
                      <Badge tone={isActive ? "green" : "neutral"}>
                        {isActive ? "Aktif" : "Nonaktif"}
                      </Badge>
                      <span className="text-xs text-brand-400">
                        {banner.tautan
                          ? `Tautan: ${banner.tautan}`
                          : "Tanpa tautan klik"}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-brand-600">{banner.alt}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="secondary"
                      loading={busy}
                      disabled={busy}
                      onClick={() => void toggleActive(banner)}
                    >
                      {isActive ? "Nonaktifkan" : "Aktifkan"}
                    </Button>
                    <Button
                      variant="danger"
                      className="shrink-0"
                      loading={busy}
                      disabled={busy}
                      onClick={() => void remove(banner)}
                      aria-label={`Hapus banner ${banner.alt}`}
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
      ) : (
        <EmptyState
          title="Belum ada banner."
          description="Tambahkan banner lewat formulir di atas untuk menampilkannya di beranda."
        />
      )}
    </>
  );
}
