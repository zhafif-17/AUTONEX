"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Search,
  X,
} from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import { formatNumber, formatRupiah } from "@/lib/data";
import { showToast } from "@/lib/notify";
import {
  formatTanggal,
  formatWaktu,
  type ApiCalonPembeli,
  type ApiKatalog,
  type ApiPenawaranMasuk,
  type ApiSellerMobil,
} from "@/lib/api-types";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  PageTitle,
  Select,
} from "@/components/ui";

function statusTone(status: string) {
  return status === "AKTIF" || status === "DITERIMA"
    ? ("green" as const)
    : status === "PENDING"
      ? ("amber" as const)
      : status === "DITOLAK"
        ? ("red" as const)
        : ("neutral" as const);
}

function statusLabel(status: string) {
  switch (status) {
    case "AKTIF":
      return "Aktif";
    case "NONAKTIF":
      return "Nonaktif";
    case "TERJUAL":
      return "Terjual";
    case "PENDING":
      return "Pending";
    case "DITERIMA":
      return "Diterima";
    case "DITOLAK":
      return "Ditolak";
    default:
      return status;
  }
}

const IKLAN_PER_HALAMAN = 10;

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

export function SellerListingsPage() {
  const [items, setItems] = useState<ApiSellerMobil[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cari, setCari] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [urutkan, setUrutkan] = useState("terbaru");
  const [halaman, setHalaman] = useState(1);
  const [filterRingkas, setFilterRingkas] = useState(false);
  const daftarRef = useRef<HTMLDivElement | null>(null);

  async function loadListings() {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch<{ mobil: ApiSellerMobil[] }>(
        "/api/penjual/mobil",
      );
      setItems(data.mobil ?? []);
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Gagal memuat daftar iklan.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    apiFetch<{ mobil: ApiSellerMobil[] }>("/api/penjual/mobil")
      .then((data) => {
        if (active) setItems(data.mobil ?? []);
      })
      .catch((caught) => {
        if (!active) return;
        setError(
          caught instanceof Error
            ? caught.message
            : "Gagal memuat daftar iklan.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const sync = () => setFilterRingkas(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const tampil = useMemo(() => {
    const kunci = cari.trim().toLocaleLowerCase("id");
    const hasil = items.filter((car) => {
      const judul =
        `${car.merk.nama} ${car.model} ${car.tahun}`.toLocaleLowerCase("id");
      return (!kunci || judul.includes(kunci)) && (!filterStatus || car.status === filterStatus);
    });
    const urutan: Record<string, (a: ApiSellerMobil, b: ApiSellerMobil) => number> = {
      terbaru: (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      "harga-tinggi": (a, b) => b.harga - a.harga,
      "harga-rendah": (a, b) => a.harga - b.harga,
      "dilihat-terbanyak": (a, b) => b.statistik.dilihat - a.statistik.dilihat,
    };
    return [...hasil].sort(urutan[urutkan] ?? urutan.terbaru);
  }, [items, cari, filterStatus, urutkan]);

  const totalHalaman = Math.max(1, Math.ceil(tampil.length / IKLAN_PER_HALAMAN));
  const halamanAktif = Math.min(halaman, totalHalaman);
  const iklanTampil = tampil.slice(
    (halamanAktif - 1) * IKLAN_PER_HALAMAN,
    halamanAktif * IKLAN_PER_HALAMAN,
  );
  function pindahHalaman(target: number) {
    setHalaman(Math.min(Math.max(1, target), totalHalaman));
    daftarRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const filterAktif = cari.trim() !== "" || filterStatus !== "";
  function hapusFilter() {
    setCari("");
    setFilterStatus("");
    setUrutkan("terbaru");
    setHalaman(1);
  }

  return (
    <>
      <PageTitle
        title="Iklan Saya"
        description="Kelola status, harga, dan statistik iklan mobil."
        action={
          <Link
            className="inline-flex min-h-11 items-center justify-center self-start rounded-lg bg-accent-500 px-4 text-sm font-semibold text-white hover:bg-accent-600 sm:self-auto"
            href="/penjual/iklan/baru"
          >
            Buat Iklan
          </Link>
        }
      />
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
            onClick={() => void loadListings()}
          >
            Muat ulang
          </Button>
        </Card>
      ) : items.length ? (
        <>
          <div className="mb-4 grid grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)_minmax(0,1.27fr)] items-center gap-1.5 sm:flex sm:flex-wrap sm:gap-3">
            <div className="relative min-w-0 sm:flex-1 sm:basis-0">
              <label className="sr-only" htmlFor="seller-cari-iklan">Cari iklan</label>
              <input
                id="seller-cari-iklan"
                type="text"
                value={cari}
                onChange={(e) => {
                  setCari(e.target.value);
                  setHalaman(1);
                }}
                placeholder={
                  filterRingkas
                    ? "Cari iklan…"
                    : "Cari merek, model, atau tahun…"
                }
                className="min-h-11 w-full rounded-lg border border-silver bg-white pl-1.5 pr-6 text-xs text-brand-900 placeholder:text-brand-300 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100 sm:pl-3 sm:pr-10 sm:text-sm"
              />
              <Search size={16} aria-hidden="true" className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-brand-400 sm:right-3 sm:h-4 sm:w-4" />
            </div>
            <div className="relative min-w-0 sm:flex-none">
              <select
                value={filterStatus}
                onChange={(e) => {
                  setFilterStatus(e.target.value);
                  setHalaman(1);
                }}
                className="min-h-11 w-full appearance-none rounded-lg border border-silver bg-white pl-1.5 pr-[23px] text-[11px] text-brand-600 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100 sm:pl-3 sm:pr-10 sm:text-sm"
                aria-label="Filter status"
              >
                <option value="">Semua status</option>
                <option value="AKTIF">Aktif</option>
                <option value="PENDING">Pending</option>
                <option value="DITOLAK">Ditolak</option>
                <option value="NONAKTIF">Nonaktif</option>
                <option value="TERJUAL">Terjual</option>
              </select>
              <ChevronDown size={16} aria-hidden="true" className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-brand-400 sm:right-3.5 sm:h-4 sm:w-4" />
            </div>
            <div className="relative min-w-0 sm:flex-none">
              <select
                value={urutkan}
                onChange={(e) => {
                  setUrutkan(e.target.value);
                  setHalaman(1);
                }}
                className="min-h-11 w-full appearance-none rounded-lg border border-silver bg-white pl-1.5 pr-[23px] text-[11px] text-brand-600 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100 sm:pl-3 sm:pr-10 sm:text-sm"
                aria-label="Urutkan"
              >
                <option value="terbaru">Terbaru</option>
                <option value="harga-tinggi">Harga tertinggi</option>
                <option value="harga-rendah">Harga terendah</option>
                <option value="dilihat-terbanyak">Dilihat terbanyak</option>
              </select>
              <ChevronDown size={16} aria-hidden="true" className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-brand-400 sm:right-3.5 sm:h-4 sm:w-4" />
            </div>
            {filterAktif ? (
              <button type="button" onClick={hapusFilter} className="col-span-3 inline-flex min-h-11 w-fit items-center gap-1 whitespace-nowrap rounded-lg border border-silver px-3 text-sm font-semibold text-brand-600 transition-colors hover:bg-brand-50 sm:col-auto">
                <X size={16} aria-hidden="true" />
                Hapus filter
              </button>
            ) : null}
          </div>
          {tampil.length === 0 ? (
            <Card>
              <p className="text-sm text-brand-500">Tidak ada iklan cocok dengan filter.</p>
            </Card>
          ) : (
            <>
              <div ref={daftarRef} className="scroll-mt-32" />
              <p className="mb-2 text-xs text-brand-400">
                Menampilkan {(halamanAktif - 1) * IKLAN_PER_HALAMAN + 1}–
                {Math.min(tampil.length, halamanAktif * IKLAN_PER_HALAMAN)} dari{" "}
                {tampil.length} iklan
                {tampil.length !== items.length ? ` (total ${items.length})` : ""}
              </p>
              <div className="hidden overflow-x-auto rounded-2xl border border-silver bg-white md:block">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="bg-brand-50 text-brand-600">
                <tr>
                  {[
                    "Judul",
                    "Status",
                    "Harga",
                    "Dilihat",
                    "Wishlist",
                    "Penawaran",
                    "Aksi",
                  ].map((item) => (
                    <th className="p-4" key={item}>
                      {item}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {iklanTampil.map((car) => (
                  <tr className="border-t border-silver" key={car.id}>
                    <td className="p-4 font-semibold text-brand-600">
                      {car.merk.nama} {car.model} {car.tahun}
                    </td>
                    <td className="p-4">
                      <Badge tone={statusTone(car.status)}>
                        {statusLabel(car.status)}
                      </Badge>
                    </td>
                    <td className="p-4">{formatRupiah(car.harga)}</td>
                    <td className="p-4">{formatNumber(car.statistik.dilihat)}</td>
                    <td className="p-4">
                      {formatNumber(car.statistik.wishlist)}
                    </td>
                    <td className="p-4">
                      {formatNumber(car.statistik.penawaran)}
                    </td>
                    <td className="p-4">
                      <Link
                        className="inline-flex min-h-11 items-center font-semibold text-accent-600"
                        href={`/penjual/iklan/${car.id}`}
                      >
                        Edit iklan
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="grid gap-3 md:hidden">
            {iklanTampil.map((car) => (
              <Card key={car.id} className="!p-4 md:!p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="font-semibold text-brand-600">
                      {car.merk.nama} {car.model} {car.tahun}
                    </h2>
                    <p className="mt-0.5 text-sm text-brand-400">
                      {formatRupiah(car.harga)}
                    </p>
                  </div>
                  <Badge tone={statusTone(car.status)}>
                    {statusLabel(car.status)}
                  </Badge>
                </div>
                <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-silver pt-3 text-xs">
                  <div>
                    <dt className="text-brand-400">Dilihat</dt>
                    <dd className="mt-0.5 font-semibold text-brand-600">
                      {car.statistik.dilihat}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-brand-400">Wishlist</dt>
                    <dd className="mt-0.5 font-semibold text-brand-600">
                      {car.statistik.wishlist}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-brand-400">Penawaran</dt>
                    <dd className="mt-0.5 font-semibold text-brand-600">
                      {car.statistik.penawaran}
                    </dd>
                  </div>
                </dl>
                <Link
                  className="mt-1 inline-flex min-h-11 items-center font-semibold text-accent-600"
                  href={`/penjual/iklan/${car.id}`}
                >
                  Edit iklan
                </Link>
              </Card>
            ))}
          </div>
              {totalHalaman > 1 ? (
                <nav
                  aria-label="Navigasi halaman iklan"
                  className="mt-4 flex flex-col items-center justify-between gap-3 rounded-2xl border border-silver bg-white px-4 py-3 sm:flex-row"
                >
                  <div className="flex flex-wrap items-center justify-center gap-1">
                    <button
                      type="button"
                      onClick={() => pindahHalaman(halamanAktif - 1)}
                      disabled={halamanAktif === 1}
                      className="inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-sm font-semibold text-brand-600 transition-colors hover:bg-brand-50 disabled:cursor-not-allowed disabled:text-brand-300 disabled:hover:bg-transparent"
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
                              onClick={() => pindahHalaman(item)}
                              aria-label={`Halaman ${item}`}
                              aria-current={item === halamanAktif ? "page" : undefined}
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
                      onClick={() => pindahHalaman(halamanAktif + 1)}
                      disabled={halamanAktif === totalHalaman}
                      className="inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-sm font-semibold text-brand-600 transition-colors hover:bg-brand-50 disabled:cursor-not-allowed disabled:text-brand-300 disabled:hover:bg-transparent"
                    >
                      Berikutnya
                      <ChevronRight size={16} aria-hidden="true" />
                    </button>
                  </div>
                  <p className="text-xs text-brand-400 sm:text-sm">
                    Halaman {halamanAktif} dari {totalHalaman}
                  </p>
                </nav>
              ) : null}
            </>
          )}
        </>
      ) : (
        <EmptyState
          title="Belum ada iklan."
          description="Buat iklan untuk mulai menawarkan mobil."
          href="/penjual/iklan/baru"
          action="Buat Iklan"
        />
      )}
    </>
  );
}

type ListingForm = {
  merkId: string;
  model: string;
  tahun: string;
  transmisi: string;
  harga: string;
  kilometer: string;
  kota: string;
  deskripsi: string;
};

type InspectionForm = {
  kondisiMesin: string;
  kondisiBodi: string;
  kondisiInterior: string;
  kondisiKakiKaki: string;
  pernahKecelakaan: string;
  tanggalInspeksi: string;
  nomorSertifikat: string;
  catatan: string;
};

const emptyListing: ListingForm = {
  merkId: "",
  model: "",
  tahun: "",
  transmisi: "",
  harga: "",
  kilometer: "",
  kota: "",
  deskripsi: "",
};

const emptyInspection: InspectionForm = {
  kondisiMesin: "",
  kondisiBodi: "",
  kondisiInterior: "",
  kondisiKakiKaki: "",
  pernahKecelakaan: "",
  tanggalInspeksi: "",
  nomorSertifikat: "",
  catatan: "",
};

export function NewListingPage() {
  const router = useRouter();
  const [merkOptions, setMerkOptions] = useState<ApiKatalog["merk"]>([]);
  const [form, setForm] = useState<ListingForm>(emptyListing);
  const [inspection, setInspection] = useState<InspectionForm>(emptyInspection);
  const [files, setFiles] = useState<File[]>([]);
  const [notice, setNotice] = useState("");
  const [noticeTone, setNoticeTone] = useState<"info" | "error">("info");
  const [needsProfile, setNeedsProfile] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [createdId, setCreatedId] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    apiFetch<ApiKatalog>("/api/mobil")
      .then((data) => setMerkOptions(data.merk ?? []))
      .catch(() => null);
  }, []);

  function setValue<K extends keyof ListingForm>(key: K, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function setInspect<K extends keyof InspectionForm>(key: K, value: string) {
    setInspection((current) => ({ ...current, [key]: value }));
  }

  function selectPhotos(event: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files ?? []);
    if (!selected.length) return;
    if (selected.length > 8) {
      setNoticeTone("error");
      setNotice("Maksimal 8 foto per iklan.");
      return;
    }
    const tooLarge = selected.some((file) => file.size > 5 * 1024 * 1024);
    if (tooLarge) {
      setNoticeTone("error");
      setNotice("Foto melebihi 5 MB. Kompres foto lalu unggah lagi.");
      return;
    }
    setFiles(selected);
    setNoticeTone("info");
    setNotice(`${selected.length} foto siap diunggah.`);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    if (!form.merkId) {
      setNoticeTone("error");
      setNotice("Pilih merk mobil.");
      return;
    }
    if (files.length < 1) {
      setNoticeTone("error");
      setNotice("Unggah minimal 1 foto kendaraan.");
      return;
    }
    if (!inspection.pernahKecelakaan) {
      setNoticeTone("error");
      setNotice("Isi riwayat kecelakaan.");
      return;
    }

    setSubmitting(true);
    setNotice("");
    setNeedsProfile(false);
    let listingId = createdId;

    try {
      if (!listingId) {
        const created = await apiFetch<{ mobil: ApiSellerMobil }>(
          "/api/penjual/mobil",
          {
            method: "POST",
            body: JSON.stringify({
              merkId: Number(form.merkId),
              model: form.model.trim(),
              tahun: Number(form.tahun),
              transmisi: form.transmisi,
              harga: Number(form.harga),
              kilometer: Number(form.kilometer),
              kota: form.kota.trim(),
              deskripsi: form.deskripsi.trim(),
            }),
          },
        );
        listingId = created.mobil.id;
        setCreatedId(listingId);
      }

      const photoData = new FormData();
      for (const file of files) {
        photoData.append("foto", file);
      }
      await apiFetch(`/api/penjual/mobil/${listingId}/foto`, {
        method: "POST",
        body: photoData,
      });

      await apiFetch(`/api/penjual/mobil/${listingId}/inspeksi`, {
        method: "PUT",
        body: JSON.stringify({
          kondisiMesin: inspection.kondisiMesin.trim(),
          kondisiBodi: inspection.kondisiBodi.trim(),
          kondisiInterior: inspection.kondisiInterior.trim(),
          kondisiKakiKaki: inspection.kondisiKakiKaki.trim(),
          pernahKecelakaan: inspection.pernahKecelakaan === "true",
          tanggalInspeksi: inspection.tanggalInspeksi,
          nomorSertifikat: inspection.nomorSertifikat.trim() || undefined,
          catatan: inspection.catatan.trim() || undefined,
        }),
      });

      router.push(`/penjual/iklan/${listingId}`);
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 403) {
        setNeedsProfile(true);
      }
      setNoticeTone("error");
      setNotice(
        caught instanceof Error ? caught.message : "Gagal menyimpan iklan.",
      );
      if (listingId) {
        setNotice(
          `${caught instanceof Error ? caught.message : "Gagal menyimpan iklan."} Iklan sudah dibuat; lengkapi foto/inspeksi lewat halaman edit.`,
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <PageTitle
        title="Buat Iklan"
        description="Isi data mobil, laporan inspeksi, dan foto kendaraan."
      />
      <form className="grid gap-6" onSubmit={(e) => void submit(e)}>
        <Card>
          <h2 className="text-xl font-bold text-brand-600">Data Mobil</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Select
              label="Merk"
              value={form.merkId}
              onChange={(event) => setValue("merkId", event.target.value)}
              required
            >
              <option value="">Pilih merk</option>
              {merkOptions.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nama}
                </option>
              ))}
            </Select>
            <Input
              label="Model"
              required
              minLength={1}
              maxLength={100}
              value={form.model}
              onChange={(event) => setValue("model", event.target.value)}
            />
            <Input
              label="Tahun"
              type="number"
              min={1990}
              max={new Date().getFullYear()}
              required
              value={form.tahun}
              onChange={(event) => setValue("tahun", event.target.value)}
            />
            <Select
              label="Transmisi"
              required
              value={form.transmisi}
              onChange={(event) => setValue("transmisi", event.target.value)}
            >
              <option value="">Pilih transmisi</option>
              <option value="MANUAL">Manual</option>
              <option value="MATIC">Matic</option>
            </Select>
            <Input
              label="Harga (Rupiah)"
              type="number"
              min={1}
              step={1}
              required
              value={form.harga}
              onChange={(event) => setValue("harga", event.target.value)}
            />
            <Input
              label="Kilometer"
              type="number"
              min={0}
              max={1000000}
              required
              value={form.kilometer}
              onChange={(event) => setValue("kilometer", event.target.value)}
            />
            <Input
              label="Kota"
              minLength={3}
              maxLength={100}
              required
              value={form.kota}
              onChange={(event) => setValue("kota", event.target.value)}
            />
            <label
              className="grid gap-1.5 text-sm font-medium text-brand-600 sm:col-span-2"
              htmlFor="listing-description"
            >
              Deskripsi
              <textarea
                id="listing-description"
                rows={5}
                minLength={50}
                maxLength={3000}
                required
                value={form.deskripsi}
                onChange={(event) => setValue("deskripsi", event.target.value)}
                className="w-full rounded-lg border border-silver bg-white p-3 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100"
                placeholder="Jelaskan kondisi dan informasi mobil."
              />
            </label>
          </div>
        </Card>
        <Card>
          <h2 className="text-xl font-bold text-brand-600">Laporan Inspeksi</h2>
          <p className="mt-1 text-sm text-brand-400">
            Isi kondisi kendaraan berdasarkan pemeriksaan Anda.
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {[
              ["Kondisi mesin", "kondisiMesin"],
              ["Kondisi bodi dan cat", "kondisiBodi"],
              ["Kondisi interior", "kondisiInterior"],
              ["Kondisi kaki-kaki", "kondisiKakiKaki"],
            ].map(([label, key]) => (
              <label
                key={key}
                htmlFor={`inspection-${key}`}
                className="grid gap-1.5 text-sm font-medium text-brand-600"
              >
                {label}
                <textarea
                  id={`inspection-${key}`}
                  rows={3}
                  maxLength={500}
                  required
                  value={inspection[key as keyof InspectionForm]}
                  onChange={(event) =>
                    setInspect(key as keyof InspectionForm, event.target.value)
                  }
                  className="w-full rounded-lg border border-silver bg-white p-3 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100"
                  placeholder={`Isi ${label.toLowerCase()}`}
                />
              </label>
            ))}
            <Select
              label="Riwayat kecelakaan"
              required
              value={inspection.pernahKecelakaan}
              onChange={(event) =>
                setInspect("pernahKecelakaan", event.target.value)
              }
            >
              <option value="">Pilih jawaban</option>
              <option value="false">Tidak</option>
              <option value="true">Ya</option>
            </Select>
            <Input
              label="Tanggal inspeksi"
              type="date"
              required
              value={inspection.tanggalInspeksi}
              onChange={(event) =>
                setInspect("tanggalInspeksi", event.target.value)
              }
            />
            <Input
              label="Nomor sertifikat (opsional)"
              maxLength={100}
              value={inspection.nomorSertifikat}
              onChange={(event) =>
                setInspect("nomorSertifikat", event.target.value)
              }
            />
            <label
              htmlFor="inspection-notes"
              className="grid gap-1.5 text-sm font-medium text-brand-600"
            >
              Catatan (opsional)
              <textarea
                id="inspection-notes"
                rows={3}
                maxLength={500}
                value={inspection.catatan}
                onChange={(event) => setInspect("catatan", event.target.value)}
                className="w-full rounded-lg border border-silver bg-white p-3 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100"
              />
            </label>
          </div>
        </Card>
        <Card>
          <h2 className="text-xl font-bold text-brand-600">Foto Kendaraan</h2>
          <p className="mt-1 text-sm text-brand-400">
            1 sampai 8 foto, JPG, PNG, atau WEBP. Maksimal 5 MB per foto.
          </p>
          <label
            htmlFor="car-photos"
            className="mt-4 flex min-h-28 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-silver bg-brand-50 p-5 text-center text-sm text-brand-600 hover:border-accent-500"
          >
            <span className="font-semibold">Pilih Foto Kendaraan</span>
            <span className="mt-1 text-xs text-brand-400">
              Foto diunggah saat iklan disimpan
            </span>
            <input
              ref={fileInputRef}
              id="car-photos"
              className="sr-only"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={selectPhotos}
            />
          </label>
          <p aria-live="polite" className="mt-2 text-sm text-brand-400">
            {files.length} foto dipilih
          </p>
        </Card>
        <div className="flex flex-wrap gap-3">
          <Button type="submit" loading={submitting} disabled={submitting}>
            Simpan Iklan
          </Button>
          <Link
            className="inline-flex min-h-11 items-center rounded-lg px-4 text-sm font-semibold text-brand-600 hover:bg-brand-100"
            href="/penjual/iklan"
          >
            Batal
          </Link>
        </div>
        {needsProfile ? (
          <div className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
            Profil penjual belum lengkap.{" "}
            <Link
              href="/penjual/profil"
              className="font-semibold text-accent-600 underline"
            >
              Lengkapi profil penjual
            </Link>{" "}
            lalu ulangi.
          </div>
        ) : null}
        {notice ? (
          <p
            role="status"
            className={`rounded-lg p-3 text-sm ${
              noticeTone === "error"
                ? "bg-amber-50 text-amber-800"
                : "bg-accent-50 text-accent-800"
            }`}
          >
            {notice}
          </p>
        ) : null}
      </form>
    </>
  );
}

export function EditListingPage({ id }: { id: string }) {
  const router = useRouter();
  const [mobil, setMobil] = useState<ApiSellerMobil | null>(null);
  const [merkOptions, setMerkOptions] = useState<ApiKatalog["merk"]>([]);
  const [form, setForm] = useState<ListingForm>(emptyListing);
  const [inspection, setInspection] = useState<InspectionForm>(emptyInspection);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [inspectBusy, setInspectBusy] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [noticeTone, setNoticeTone] = useState<"info" | "error">("info");
  const [error, setError] = useState("");
  const uploadRef = useRef<HTMLInputElement | null>(null);

  const applyMobil = useCallback(function applyMobil(data: ApiSellerMobil) {
    setMobil(data);
    setForm({
      merkId: String(data.merk.id),
      model: data.model,
      tahun: String(data.tahun),
      transmisi: data.transmisi,
      harga: String(data.harga),
      kilometer: String(data.kilometer),
      kota: data.kota,
      deskripsi: data.deskripsi,
    });
    setInspection({
      kondisiMesin: data.inspeksi?.kondisiMesin ?? "",
      kondisiBodi: data.inspeksi?.kondisiBodi ?? "",
      kondisiInterior: data.inspeksi?.kondisiInterior ?? "",
      kondisiKakiKaki: data.inspeksi?.kondisiKakiKaki ?? "",
      pernahKecelakaan: data.inspeksi
        ? data.inspeksi.pernahKecelakaan
          ? "true"
          : "false"
        : "",
      tanggalInspeksi: data.inspeksi?.tanggalInspeksi?.slice(0, 10) ?? "",
      nomorSertifikat: data.inspeksi?.nomorSertifikat ?? "",
      catatan: data.inspeksi?.catatan ?? "",
    });
  }, []);

  const loadListing = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [detail, katalog] = await Promise.all([
        apiFetch<{ mobil: ApiSellerMobil }>(
          `/api/penjual/mobil/${encodeURIComponent(id)}`,
        ),
        apiFetch<ApiKatalog>("/api/mobil").catch(() => null),
      ]);
      applyMobil(detail.mobil);
      setMerkOptions(katalog?.merk ?? []);
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Gagal memuat iklan.",
      );
    } finally {
      setLoading(false);
    }
  }, [applyMobil, id]);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch<{ mobil: ApiSellerMobil }>(
        `/api/penjual/mobil/${encodeURIComponent(id)}`,
      ),
      apiFetch<ApiKatalog>("/api/mobil").catch(() => null),
    ])
      .then(([detail, katalog]) => {
        if (!active) return;
        applyMobil(detail.mobil);
        setMerkOptions(katalog?.merk ?? []);
      })
      .catch((caught) => {
        if (!active) return;
        setError(
          caught instanceof Error ? caught.message : "Gagal memuat iklan.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [applyMobil, id]);

  function setValue<K extends keyof ListingForm>(key: K, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function setInspect<K extends keyof InspectionForm>(key: K, value: string) {
    setInspection((current) => ({ ...current, [key]: value }));
  }

  async function saveInfo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!mobil) return;
    setSaving(true);
    setNotice("");
    try {
      const data = await apiFetch<{ mobil: ApiSellerMobil }>(
        `/api/penjual/mobil/${encodeURIComponent(mobil.id)}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            merkId: Number(form.merkId),
            model: form.model.trim(),
            tahun: Number(form.tahun),
            transmisi: form.transmisi,
            harga: Number(form.harga),
            kilometer: Number(form.kilometer),
            kota: form.kota.trim(),
            deskripsi: form.deskripsi.trim(),
          }),
        },
      );
      applyMobil(data.mobil);
      setNoticeTone("info");
      setNotice("Perubahan iklan berhasil disimpan.");
      void showToast("success", "Perubahan iklan berhasil disimpan.");
    } catch (caught) {
      const message =
        caught instanceof Error ? caught.message : "Gagal menyimpan iklan.";
      setNoticeTone("error");
      setNotice(message);
      void showToast("error", message);
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(status: "AKTIF" | "NONAKTIF" | "TERJUAL") {
    if (!mobil) return;
    setNotice("");
    try {
      const data = await apiFetch<{ mobil: ApiSellerMobil }>(
        `/api/penjual/mobil/${encodeURIComponent(mobil.id)}/status`,
        { method: "PATCH", body: JSON.stringify({ status }) },
      );
      applyMobil(data.mobil);
      setNoticeTone("info");
      setNotice(`Status iklan diubah menjadi ${statusLabel(status)}.`);
      void showToast("success", `Status iklan diubah menjadi ${statusLabel(status)}.`);
    } catch (caught) {
      const message =
        caught instanceof Error ? caught.message : "Gagal mengubah status.";
      setNoticeTone("error");
      setNotice(message);
      void showToast("error", message);
    }
  }

  async function uploadPhotos(event: ChangeEvent<HTMLInputElement>) {
    if (!mobil) return;
    const selected = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!selected.length) return;
    if ((mobil.foto?.length ?? 0) + selected.length > 8) {
      setNoticeTone("error");
      setNotice("Maksimal 8 foto per iklan.");
      void showToast("error", "Maksimal 8 foto per iklan.");
      return;
    }
    if (selected.some((file) => file.size > 5 * 1024 * 1024)) {
      setNoticeTone("error");
      setNotice("Foto melebihi 5 MB. Kompres foto lalu unggah lagi.");
      void showToast("error", "Foto melebihi 5 MB. Kompres foto lalu unggah lagi.");
      return;
    }

    setPhotoBusy(true);
    setNotice("");
    try {
      const body = new FormData();
      for (const file of selected) body.append("foto", file);
      await apiFetch(`/api/penjual/mobil/${encodeURIComponent(mobil.id)}/foto`, {
        method: "POST",
        body,
      });
      await loadListing();
      setNoticeTone("info");
      setNotice("Foto berhasil diunggah.");
      void showToast("success", "Foto berhasil diunggah.");
    } catch (caught) {
      const message =
        caught instanceof Error ? caught.message : "Gagal mengunggah foto.";
      setNoticeTone("error");
      setNotice(message);
      void showToast("error", message);
    } finally {
      setPhotoBusy(false);
    }
  }

  async function removePhoto(fotoId: string) {
    if (!mobil) return;
    setPhotoBusy(true);
    setNotice("");
    try {
      await apiFetch(
        `/api/penjual/mobil/${encodeURIComponent(mobil.id)}/foto/${encodeURIComponent(fotoId)}`,
        { method: "DELETE" },
      );
      await loadListing();
      setNoticeTone("info");
      setNotice("Foto dihapus.");
      void showToast("success", "Foto dihapus.");
    } catch (caught) {
      const message =
        caught instanceof Error ? caught.message : "Gagal menghapus foto.";
      setNoticeTone("error");
      setNotice(message);
      void showToast("error", message);
    } finally {
      setPhotoBusy(false);
    }
  }

  async function reorderPhoto(fotoId: string, urutan: number) {
    if (!mobil) return;
    setPhotoBusy(true);
    setNotice("");
    try {
      await apiFetch(
        `/api/penjual/mobil/${encodeURIComponent(mobil.id)}/foto/${encodeURIComponent(fotoId)}`,
        { method: "PATCH", body: JSON.stringify({ urutan }) },
      );
      await loadListing();
      setNoticeTone("info");
      setNotice("Urutan foto diperbarui.");
      void showToast("success", "Urutan foto diperbarui.");
    } catch (caught) {
      const message =
        caught instanceof Error ? caught.message : "Gagal mengubah urutan foto.";
      setNoticeTone("error");
      setNotice(message);
      void showToast("error", message);
    } finally {
      setPhotoBusy(false);
    }
  }

  async function saveInspection(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!mobil) return;
    setInspectBusy(true);
    setNotice("");
    try {
      const data = await apiFetch<{
        inspeksi: NonNullable<ApiSellerMobil["inspeksi"]>;
      }>(`/api/penjual/mobil/${encodeURIComponent(mobil.id)}/inspeksi`, {
        method: "PUT",
        body: JSON.stringify({
          kondisiMesin: inspection.kondisiMesin.trim(),
          kondisiBodi: inspection.kondisiBodi.trim(),
          kondisiInterior: inspection.kondisiInterior.trim(),
          kondisiKakiKaki: inspection.kondisiKakiKaki.trim(),
          pernahKecelakaan: inspection.pernahKecelakaan === "true",
          tanggalInspeksi: inspection.tanggalInspeksi,
          nomorSertifikat: inspection.nomorSertifikat.trim() || undefined,
          catatan: inspection.catatan.trim() || undefined,
        }),
      });
      applyMobil({ ...mobil, inspeksi: data.inspeksi, punyaInspeksi: true });
      setNoticeTone("info");
      setNotice("Laporan inspeksi berhasil disimpan.");
      void showToast("success", "Laporan inspeksi berhasil disimpan.");
    } catch (caught) {
      const message =
        caught instanceof Error
          ? caught.message
          : "Gagal menyimpan inspeksi.";
      setNoticeTone("error");
      setNotice(message);
      void showToast("error", message);
    } finally {
      setInspectBusy(false);
    }
  }

  async function removeListing() {
    if (!mobil) return;
    const punyaAktivitas =
      mobil.statistik.penawaran > 0 || mobil.statistik.percakapan > 0;
    const message = punyaAktivitas
      ? "Iklan memiliki aktivitas sehingga akan dinonaktifkan, bukan dihapus. Lanjutkan?"
      : "Hapus iklan ini? Tindakan ini tidak dapat dibatalkan.";
    if (!window.confirm(message)) return;

    setDeleteBusy(true);
    setNotice("");
    try {
      const data = await apiFetch<{
        dihapus: boolean;
        status: string | null;
        pesan: string;
      }>(`/api/penjual/mobil/${encodeURIComponent(mobil.id)}`, {
        method: "DELETE",
      });
      if (data.dihapus) {
        router.push("/penjual/iklan");
        return;
      }
      setNoticeTone("info");
      setNotice(data.pesan);
      void showToast("info", data.pesan);
      await loadListing();
    } catch (caught) {
      const message =
        caught instanceof Error ? caught.message : "Gagal menghapus iklan.";
      setNoticeTone("error");
      setNotice(message);
      void showToast("error", message);
    } finally {
      setDeleteBusy(false);
    }
  }

  if (loading) {
    return (
      <>
        <PageTitle title="Edit Iklan" description="Memuat iklan..." />
        <Card>
          <div className="h-5 w-2/3 animate-pulse rounded bg-brand-100" />
          <div className="mt-3 h-5 w-1/2 animate-pulse rounded bg-brand-100" />
        </Card>
      </>
    );
  }

  if (error || !mobil) {
    return (
      <>
        <PageTitle title="Edit Iklan" description="Iklan tidak tersedia." />
        <Card>
          <p className="text-sm text-amber-800">
            {error || "Iklan tidak ditemukan."}
          </p>
          <Link
            href="/penjual/iklan"
            className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-accent-600"
          >
            Kembali ke Iklan Saya
          </Link>
        </Card>
      </>
    );
  }

  const photos = [...(mobil.foto ?? [])].sort((a, b) => a.urutan - b.urutan);
  const punyaAktivitas =
    mobil.statistik.penawaran > 0 || mobil.statistik.percakapan > 0;

  return (
    <>
      <PageTitle
        title="Edit Iklan"
        description={`${mobil.merk.nama} ${mobil.model} ${mobil.tahun}`}
        className="mb-4"
      />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Badge tone={statusTone(mobil.status)}>
          {statusLabel(mobil.status)}
        </Badge>
        <Link
          href={`/mobil/${mobil.slug}`}
          className="inline-flex min-h-11 items-center text-sm font-semibold text-accent-600"
        >
          Lihat iklan publik
        </Link>
      </div>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_280px]">
        <div className="grid gap-6">
          <form className="grid gap-6" onSubmit={(e) => void saveInfo(e)}>
            <Card>
              <h2 className="text-xl font-bold text-brand-600">
                Informasi Mobil
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <Select
                  label="Merk"
                  value={form.merkId}
                  onChange={(event) => setValue("merkId", event.target.value)}
                  required
                >
                  <option value="">Pilih merk</option>
                  {merkOptions.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.nama}
                    </option>
                  ))}
                </Select>
                <Input
                  label="Model"
                  value={form.model}
                  onChange={(event) => setValue("model", event.target.value)}
                />
                <Input
                  label="Tahun"
                  type="number"
                  value={form.tahun}
                  onChange={(event) => setValue("tahun", event.target.value)}
                />
                <Select
                  label="Transmisi"
                  value={form.transmisi}
                  onChange={(event) =>
                    setValue("transmisi", event.target.value)
                  }
                >
                  <option value="MANUAL">Manual</option>
                  <option value="MATIC">Matic</option>
                </Select>
                <Input
                  label="Harga (Rupiah)"
                  type="number"
                  value={form.harga}
                  onChange={(event) => setValue("harga", event.target.value)}
                />
                <Input
                  label="Kilometer"
                  type="number"
                  value={form.kilometer}
                  onChange={(event) =>
                    setValue("kilometer", event.target.value)
                  }
                />
                <Input
                  label="Kota"
                  value={form.kota}
                  onChange={(event) => setValue("kota", event.target.value)}
                />
                <label
                  className="grid gap-1.5 text-sm font-medium text-brand-600 sm:col-span-2"
                  htmlFor="edit-description"
                >
                  Deskripsi
                  <textarea
                    id="edit-description"
                    rows={5}
                    value={form.deskripsi}
                    onChange={(event) =>
                      setValue("deskripsi", event.target.value)
                    }
                    maxLength={3000}
                    className="w-full rounded-lg border border-silver p-3 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100"
                  />
                </label>
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                <Button type="submit" loading={saving} disabled={saving}>
                  Simpan Perubahan
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() =>
                    void changeStatus(
                      mobil.status === "AKTIF" ? "NONAKTIF" : "AKTIF",
                    )
                  }
                >
                  {mobil.status === "AKTIF" ? "Nonaktifkan" : "Aktifkan"}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => void changeStatus("TERJUAL")}
                >
                  Tandai Terjual
                </Button>
              </div>
            </Card>
          </form>

          <Card>
            <h2 className="text-xl font-bold text-brand-600">Foto Kendaraan</h2>
            <p className="mt-1 text-sm text-brand-400">
              {photos.length} dari maksimal 8 foto. JPG, PNG, atau WEBP,
              maksimal 5 MB per foto.
            </p>
            {photos.length ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {photos.map((foto, index) => (
                  <div
                    key={foto.id}
                    className="overflow-hidden rounded-xl border border-silver"
                  >
                    <Image
                      src={foto.url}
                      alt={`Foto ${index + 1}`}
                      width={480}
                      height={360}
                      unoptimized
                      className="aspect-[4/3] w-full object-cover"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2 p-2">
                      <span className="text-xs text-brand-400">
                        Urutan {foto.urutan}
                      </span>
                      <div className="flex flex-wrap gap-1">
                        <Button
                          type="button"
                          variant="quiet"
                          disabled={photoBusy || index === 0}
                          onClick={() =>
                            void reorderPhoto(
                              foto.id,
                              Math.max(1, photos[index - 1].urutan),
                            )
                          }
                        >
                          Naik
                        </Button>
                        <Button
                          type="button"
                          variant="quiet"
                          disabled={photoBusy || index === photos.length - 1}
                          onClick={() =>
                            void reorderPhoto(
                              foto.id,
                              Math.min(8, photos[index + 1].urutan),
                            )
                          }
                        >
                          Turun
                        </Button>
                        <Button
                          type="button"
                          variant="danger"
                          disabled={photoBusy}
                          onClick={() => void removePhoto(foto.id)}
                        >
                          Hapus
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-brand-400">Belum ada foto.</p>
            )}
            <label
              htmlFor="edit-photos"
              className="mt-4 flex min-h-24 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-silver bg-brand-50 p-5 text-center text-sm text-brand-600 hover:border-accent-500"
            >
              <span className="font-semibold">Tambah Foto</span>
              <input
                ref={uploadRef}
                id="edit-photos"
                className="sr-only"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                disabled={photoBusy || photos.length >= 8}
                onChange={(event) => void uploadPhotos(event)}
              />
            </label>
            {photoBusy ? (
              <p className="mt-2 text-sm text-brand-400">Memproses foto...</p>
            ) : null}
          </Card>

          <form onSubmit={(e) => void saveInspection(e)}>
            <Card>
              <h2 className="text-xl font-bold text-brand-600">
                Laporan Inspeksi
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {[
                  ["Kondisi mesin", "kondisiMesin"],
                  ["Kondisi bodi dan cat", "kondisiBodi"],
                  ["Kondisi interior", "kondisiInterior"],
                  ["Kondisi kaki-kaki", "kondisiKakiKaki"],
                ].map(([label, key]) => (
                  <label
                    key={key}
                    className="grid gap-1 text-sm font-medium text-brand-600"
                  >
                    {label}
                    <textarea
                      value={inspection[key as keyof InspectionForm]}
                      onChange={(event) =>
                        setInspect(
                          key as keyof InspectionForm,
                          event.target.value,
                        )
                      }
                      maxLength={500}
                      rows={3}
                      required
                      className="rounded-lg border border-silver p-3 font-normal"
                    />
                  </label>
                ))}
                <Select
                  label="Riwayat kecelakaan"
                  value={inspection.pernahKecelakaan}
                  onChange={(event) =>
                    setInspect("pernahKecelakaan", event.target.value)
                  }
                  required
                >
                  <option value="">Pilih jawaban</option>
                  <option value="false">Tidak</option>
                  <option value="true">Ya</option>
                </Select>
                <Input
                  label="Tanggal inspeksi"
                  type="date"
                  value={inspection.tanggalInspeksi}
                  onChange={(event) =>
                    setInspect("tanggalInspeksi", event.target.value)
                  }
                  required
                />
                <Input
                  label="Nomor sertifikat (opsional)"
                  value={inspection.nomorSertifikat}
                  onChange={(event) =>
                    setInspect("nomorSertifikat", event.target.value)
                  }
                  maxLength={100}
                />
                <label className="grid gap-1 text-sm font-medium text-brand-600">
                  Catatan (opsional)
                  <textarea
                    value={inspection.catatan}
                    onChange={(event) =>
                      setInspect("catatan", event.target.value)
                    }
                    maxLength={500}
                    rows={3}
                    className="rounded-lg border border-silver p-3 font-normal"
                  />
                </label>
              </div>
              <Button
                type="submit"
                className="mt-5"
                loading={inspectBusy}
                disabled={inspectBusy}
              >
                Simpan Inspeksi
              </Button>
            </Card>
          </form>

          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              variant="danger"
              loading={deleteBusy}
              disabled={deleteBusy}
              onClick={() => void removeListing()}
            >
              {punyaAktivitas ? "Nonaktifkan Iklan" : "Hapus Iklan"}
            </Button>
          </div>
          {notice ? (
            <p
              role="status"
              className={`rounded-lg p-3 text-sm ${
                noticeTone === "error"
                  ? "bg-amber-50 text-amber-800"
                  : "bg-accent-50 text-accent-800"
              }`}
            >
              {notice}
            </p>
          ) : null}
        </div>

        <Card className="h-fit">
          <h2 className="text-lg font-bold text-brand-600">Statistik Iklan</h2>
          <dl className="mt-4 grid gap-4">
            {[
              ["Jumlah dilihat", mobil.statistik.dilihat],
              ["Jumlah wishlist", mobil.statistik.wishlist],
              ["Jumlah penawaran", mobil.statistik.penawaran],
              ["Jumlah percakapan", mobil.statistik.percakapan],
              ["Permintaan test drive", mobil.statistik.testDrive],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm text-brand-400">{label}</dt>
                <dd className="text-2xl font-bold text-brand-600">
                  {formatNumber(Number(value))}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-xs text-brand-400">
            Terakhir diperbarui {formatWaktu(mobil.updatedAt)}
          </p>
        </Card>
      </div>
    </>
  );
}

const sumberLabel: Record<string, string> = {
  CHAT: "Chat",
  PENAWARAN: "Penawaran",
  TEST_DRIVE: "Test drive",
};

export function LeadsPage() {
  const [items, setItems] = useState<ApiCalonPembeli[]>([]);
  const [ringkasan, setRingkasan] = useState<{
    totalCalonPembeli: number;
    totalMobil: number;
    totalPercakapan: number;
    totalPenawaran: number;
    totalTestDrive: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadLeads() {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch<{
        calonPembeli: ApiCalonPembeli[];
        ringkasan: {
          totalCalonPembeli: number;
          totalMobil: number;
          totalPercakapan: number;
          totalPenawaran: number;
          totalTestDrive: number;
        };
      }>("/api/penjual/calon-pembeli");
      setItems(data.calonPembeli ?? []);
      setRingkasan(data.ringkasan ?? null);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Gagal memuat calon pembeli.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    apiFetch<{
      calonPembeli: ApiCalonPembeli[];
      ringkasan: {
        totalCalonPembeli: number;
        totalMobil: number;
        totalPercakapan: number;
        totalPenawaran: number;
        totalTestDrive: number;
      };
    }>("/api/penjual/calon-pembeli")
      .then((data) => {
        if (!active) return;
        setItems(data.calonPembeli ?? []);
        setRingkasan(data.ringkasan ?? null);
      })
      .catch((caught) => {
        if (!active) return;
        setError(
          caught instanceof Error
            ? caught.message
            : "Gagal memuat calon pembeli.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <PageTitle
        title="Calon Pembeli"
        description="Pembeli yang menghubungi, mengajukan penawaran, atau meminta test drive."
      />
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
            onClick={() => void loadLeads()}
          >
            Muat ulang
          </Button>
        </Card>
      ) : items.length ? (
        <>
          {ringkasan ? (
            <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
              {[
                ["Calon pembeli", ringkasan.totalCalonPembeli],
                ["Mobil", ringkasan.totalMobil],
                ["Chat", ringkasan.totalPercakapan],
                ["Penawaran", ringkasan.totalPenawaran],
                ["Test drive", ringkasan.totalTestDrive],
              ].map(([label, value]) => (
                <Card key={label} className="!p-3">
                  <p className="text-xs text-brand-400">{label}</p>
                  <p className="text-xl font-bold text-brand-600">{value}</p>
                </Card>
              ))}
            </div>
          ) : null}
          <div className="grid gap-3">
            {items.map((lead) => {
              const chat = lead.percakapan[0];
              return (
                <Card key={lead.pembeli.id}>
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div>
                      <h2 className="font-semibold text-brand-600">
                        {lead.pembeli.nama}
                      </h2>
                      <p className="mt-1 text-sm text-brand-400">
                        {lead.pembeli.nomorTelepon ?? "Nomor telepon belum ada"}{" "}
                        · Aktivitas {formatWaktu(lead.aktivitasTerakhir)}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {lead.sumber.map((sumber) => (
                          <Badge key={sumber} tone="blue">
                            {sumberLabel[sumber] ?? sumber}
                          </Badge>
                        ))}
                      </div>
                      <ul className="mt-3 grid gap-1 text-sm text-brand-400">
                        {lead.mobil.map((mobil) => (
                          <li key={mobil.id}>
                            {mobil.merk.nama} {mobil.model} {mobil.tahun} ·{" "}
                            {formatRupiah(mobil.harga)}
                          </li>
                        ))}
                      </ul>
                      {lead.penawaran.length ? (
                        <p className="mt-2 text-sm text-brand-400">
                          Penawaran terakhir{" "}
                          {formatRupiah(lead.penawaran[0].nominal)} ·{" "}
                          {statusLabel(lead.penawaran[0].status)}
                        </p>
                      ) : null}
                      {lead.testDrive.length ? (
                        <p className="mt-1 text-sm text-brand-400">
                          Test drive {lead.testDrive[0].tanggal} pukul{" "}
                          {lead.testDrive[0].jam}
                        </p>
                      ) : null}
                    </div>
                    {chat ? (
                      <Link
                        className="inline-flex min-h-11 items-center font-semibold text-accent-600"
                        href={`/chat/${chat.id}`}
                      >
                        Buka Chat
                      </Link>
                    ) : null}
                  </div>
                </Card>
              );
            })}
          </div>
        </>
      ) : (
        <EmptyState
          title="Belum ada calon pembeli."
          description="Chat, penawaran, dan permintaan test drive akan tampil di sini."
        />
      )}
    </>
  );
}

export function IncomingOffersPage() {
  const [offers, setOffers] = useState<ApiPenawaranMasuk[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [noticeTone, setNoticeTone] = useState<"info" | "error">("info");
  const [busyId, setBusyId] = useState<string | null>(null);

  async function loadOffers() {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch<{ penawaran: ApiPenawaranMasuk[] }>(
        "/api/penjual/penawaran",
      );
      setOffers(data.penawaran ?? []);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Gagal memuat penawaran masuk.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    apiFetch<{ penawaran: ApiPenawaranMasuk[] }>("/api/penjual/penawaran")
      .then((data) => {
        if (active) setOffers(data.penawaran ?? []);
      })
      .catch((caught) => {
        if (!active) return;
        setError(
          caught instanceof Error
            ? caught.message
            : "Gagal memuat penawaran masuk.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function respond(id: string, status: "DITERIMA" | "DITOLAK") {
    setBusyId(id);
    setNotice("");
    try {
      const data = await apiFetch<{ penawaran: ApiPenawaranMasuk }>(
        `/api/penjual/penawaran/${encodeURIComponent(id)}`,
        { method: "PATCH", body: JSON.stringify({ status }) },
      );
      setOffers((current) =>
        current.map((offer) => (offer.id === id ? data.penawaran : offer)),
      );
      setNoticeTone("info");
      setNotice(
        status === "DITERIMA"
          ? "Penawaran diterima. Mobil akan ditandai terjual otomatis."
          : "Penawaran ditolak.",
      );
    } catch (caught) {
      setNoticeTone("error");
      setNotice(
        caught instanceof Error ? caught.message : "Gagal menanggapi penawaran.",
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <PageTitle
        title="Penawaran Masuk"
        description="Tinjau penawaran untuk iklan Anda."
      />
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
            onClick={() => void loadOffers()}
          >
            Muat ulang
          </Button>
        </Card>
      ) : offers.length ? (
        <div className="grid gap-3">
          {offers.map((offer) => {
            const busy = busyId === offer.id;
            return (
              <Card key={offer.id}>
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs text-brand-400">
                      {offer.pembeli.nama} · {offer.mobil.merk.nama}{" "}
                      {offer.mobil.model} {offer.mobil.tahun}
                    </p>
                    <p className="mt-1 text-lg font-bold text-brand-600">
                      {formatRupiah(offer.nominal)}
                    </p>
                    <p className="mt-1 text-xs text-brand-400">
                      Harga iklan {formatRupiah(offer.mobil.harga)} ·{" "}
                      {formatTanggal(offer.createdAt)}
                    </p>
                    {offer.pembeli.nomorTelepon ? (
                      <p className="mt-1 text-xs text-brand-400">
                        Telepon {offer.pembeli.nomorTelepon}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={statusTone(offer.status)}>
                      {statusLabel(offer.status)}
                    </Badge>
                    {offer.status === "PENDING" ? (
                      <>
                        <Button
                          variant="secondary"
                          loading={busy}
                          disabled={busy}
                          onClick={() => void respond(offer.id, "DITERIMA")}
                        >
                          Terima
                        </Button>
                        <Button
                          variant="danger"
                          loading={busy}
                          disabled={busy}
                          onClick={() => void respond(offer.id, "DITOLAK")}
                        >
                          Tolak
                        </Button>
                      </>
                    ) : null}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="Belum ada penawaran masuk."
          description="Penawaran pembeli akan tampil di sini."
        />
      )}
      {notice ? (
        <p
          role="status"
          className={`mt-4 rounded-lg p-3 text-sm ${
            noticeTone === "error"
              ? "bg-amber-50 text-amber-800"
              : "bg-accent-50 text-accent-800"
          }`}
        >
          {notice}
        </p>
      ) : null}
    </>
  );
}

export function SellerProfilePage() {
  const [namaToko, setNamaToko] = useState("");
  const [kota, setKota] = useState("");
  const [nomorTelepon, setNomorTelepon] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [noticeTone, setNoticeTone] = useState<"info" | "error">("info");

  useEffect(() => {
    let active = true;

    async function loadSellerProfile() {
      setLoading(true);
      try {
        const data = await apiFetch<{
          profilPenjual: {
            namaToko: string;
            kota: string;
            nomorTelepon: string;
          } | null;
          lengkap: boolean;
        }>("/api/profil/penjual");
        if (!active) return;
        if (data.profilPenjual) {
          setNamaToko(data.profilPenjual.namaToko);
          setKota(data.profilPenjual.kota);
          setNomorTelepon(data.profilPenjual.nomorTelepon);
        } else {
          setNoticeTone("info");
          setNotice("Lengkapi profil penjual sebelum membuat iklan.");
        }
      } catch (error) {
        if (!active) return;
        if (error instanceof ApiError && error.status === 401) {
          setNoticeTone("info");
          setNotice(
            "Masuk dengan Google untuk memuat dan menyimpan profil penjual.",
          );
        } else {
          setNoticeTone("error");
          setNotice(
            error instanceof Error
              ? error.message
              : "Gagal memuat profil penjual.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadSellerProfile();
    return () => {
      active = false;
    };
  }, []);

  async function submitSellerProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const toko = namaToko.trim();
    const city = kota.trim();
    const digits = nomorTelepon.replace(/\D/g, "");

    if (toko.length < 3 || toko.length > 100) {
      setNoticeTone("error");
      setNotice("Nama toko harus berisi 3 sampai 100 karakter.");
      return;
    }
    if (city.length < 3 || city.length > 100) {
      setNoticeTone("error");
      setNotice("Kota harus berisi 3 sampai 100 karakter.");
      return;
    }
    if (digits.length < 10 || digits.length > 15) {
      setNoticeTone("error");
      setNotice("Nomor telepon harus berisi 10 sampai 15 digit.");
      return;
    }

    setSaving(true);
    setNotice("");
    try {
      const data = await apiFetch<{
        profilPenjual: {
          namaToko: string;
          kota: string;
          nomorTelepon: string;
        };
      }>("/api/profil/penjual", {
        method: "PATCH",
        body: JSON.stringify({
          namaToko: toko,
          kota: city,
          nomorTelepon: digits,
        }),
      });
      setNamaToko(data.profilPenjual.namaToko);
      setKota(data.profilPenjual.kota);
      setNomorTelepon(data.profilPenjual.nomorTelepon);
      setNoticeTone("info");
      setNotice("Profil penjual berhasil disimpan.");
    } catch (error) {
      setNoticeTone("error");
      setNotice(
        error instanceof Error
          ? error.message
          : "Gagal menyimpan profil penjual.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageTitle
        title="Profil Penjual"
        description="Lengkapi informasi toko sebelum membuat iklan."
      />
      <Card className="max-w-2xl">
        <form className="grid gap-4" onSubmit={(e) => void submitSellerProfile(e)}>
          <Input
            label="Nama toko"
            value={namaToko}
            onChange={(event) => setNamaToko(event.target.value)}
            minLength={3}
            maxLength={100}
            required
            disabled={loading || saving}
            placeholder={loading ? "Memuat..." : "Dimas Motor Bekasi"}
          />
          <Input
            label="Kota"
            value={kota}
            onChange={(event) => setKota(event.target.value)}
            minLength={3}
            maxLength={100}
            required
            disabled={loading || saving}
            placeholder={loading ? "Memuat..." : "Bekasi"}
          />
          <Input
            label="Nomor telepon"
            value={nomorTelepon}
            onChange={(event) => setNomorTelepon(event.target.value)}
            type="tel"
            required
            disabled={loading || saving}
            placeholder="0812XXXXXXXX"
            hint="Nomor telepon 10 sampai 15 digit angka."
          />
          <Button type="submit" disabled={loading || saving}>
            {saving ? "Menyimpan..." : "Simpan Profil Penjual"}
          </Button>
        </form>
        {notice ? (
          <p
            role="status"
            className={`mt-4 rounded-lg p-3 text-sm ${
              noticeTone === "error"
                ? "bg-amber-50 text-amber-800"
                : "bg-accent-50 text-accent-800"
            }`}
          >
            {notice}
          </p>
        ) : null}
      </Card>
    </>
  );
}
