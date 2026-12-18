"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { apiFetch, ApiError } from "@/lib/api";
import { cars, brands, formatNumber, formatRupiah } from "@/lib/data";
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
  return status === "Aktif" || status === "Diterima"
    ? ("green" as const)
    : status === "Pending"
      ? ("amber" as const)
      : status === "Ditolak"
        ? ("red" as const)
        : ("neutral" as const);
}

export function SellerListingsPage() {
  return (
    <>
      <PageTitle
        title="Iklan Saya"
        description="Kelola status, harga, dan statistik iklan mobil."
        action={
          <Link
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-accent-500 px-4 text-sm font-semibold text-white hover:bg-accent-600"
            href="/penjual/iklan/baru"
          >
            Buat Iklan
          </Link>
        }
      />
      <div className="mb-4">
        <Badge tone="blue">Data contoh</Badge>
      </div>
      {cars.length ? (
        <>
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
                {cars.slice(0, 5).map((car) => (
                  <tr className="border-t border-silver" key={car.id}>
                    <td className="p-4 font-semibold text-brand-600">
                      {car.brand} {car.model} {car.year}
                    </td>
                    <td className="p-4">
                      <Badge tone="green">Aktif</Badge>
                    </td>
                    <td className="p-4">{formatRupiah(car.price)}</td>
                    <td className="p-4">{formatNumber(car.views)}</td>
                    <td className="p-4">{formatNumber(car.wishlists)}</td>
                    <td className="p-4">{formatNumber(car.offers)}</td>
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
            {cars.slice(0, 5).map((car) => (
              <Card key={car.id}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-semibold text-brand-600">
                      {car.brand} {car.model} {car.year}
                    </h2>
                    <p className="mt-1 text-sm text-brand-400">
                      {formatRupiah(car.price)}
                    </p>
                  </div>
                  <Badge tone="green">Aktif</Badge>
                </div>
                <dl className="mt-4 grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <dt className="text-brand-400">Dilihat</dt>
                    <dd className="font-semibold text-brand-600">
                      {car.views}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-brand-400">Wishlist</dt>
                    <dd className="font-semibold text-brand-600">
                      {car.wishlists}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-brand-400">Penawaran</dt>
                    <dd className="font-semibold text-brand-600">
                      {car.offers}
                    </dd>
                  </div>
                </dl>
                <Link
                  className="mt-3 inline-flex min-h-11 items-center font-semibold text-accent-600"
                  href={`/penjual/iklan/${car.id}`}
                >
                  Edit iklan
                </Link>
              </Card>
            ))}
          </div>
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

export function NewListingPage() {
  const [photoCount, setPhotoCount] = useState(0);
  const [notice, setNotice] = useState("");
  const [brand, setBrand] = useState("");
  function selectPhotos(files: FileList | null) {
    if (!files) return;
    if (files.length > 8) {
      setNotice("Maksimal 8 foto per iklan.");
      return;
    }
    const tooLarge = Array.from(files).some(
      (file) => file.size > 5 * 1024 * 1024,
    );
    if (tooLarge) {
      setNotice("Foto melebihi 5 MB. Kompres foto lalu unggah lagi.");
      return;
    }
    setPhotoCount(files.length);
    setNotice("");
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (photoCount < 1) {
      setNotice("Unggah minimal 1 foto kendaraan.");
      return;
    }
    setNotice(
      "Pratinjau Fase 1. Iklan berhasil diperiksa, tetapi belum disimpan ke server.",
    );
  }
  return (
    <>
      <PageTitle
        title="Buat Iklan"
        description="Isi data mobil, laporan inspeksi, dan foto kendaraan."
      />
      <form className="grid gap-6" onSubmit={submit}>
        <Card>
          <h2 className="text-xl font-bold text-brand-600">Data Mobil</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Select
              label="Merk"
              value={brand}
              onChange={(event) => setBrand(event.target.value)}
              required
            >
              <option value="">Pilih merk</option>
              {brands.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </Select>
            <Input label="Model" required minLength={1} maxLength={100} />
            <Input label="Tahun" type="number" min={1990} max={2026} required />
            <Select label="Transmisi" required>
              <option value="">Pilih transmisi</option>
              <option>Manual</option>
              <option>Matic</option>
            </Select>
            <Input
              label="Harga (Rupiah)"
              type="number"
              min={1}
              step={1}
              required
            />
            <Input
              label="Kilometer"
              type="number"
              min={0}
              max={1000000}
              required
            />
            <Input label="Kota" minLength={3} maxLength={100} required />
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
              ["Kondisi mesin", "inspection-engine"],
              ["Kondisi bodi dan cat", "inspection-body"],
              ["Kondisi interior", "inspection-interior"],
              ["Kondisi kaki-kaki", "inspection-suspension"],
            ].map(([label, id]) => (
              <label
                key={id}
                htmlFor={id}
                className="grid gap-1.5 text-sm font-medium text-brand-600"
              >
                {label}
                <textarea
                  id={id}
                  rows={3}
                  maxLength={500}
                  required
                  className="w-full rounded-lg border border-silver bg-white p-3 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100"
                  placeholder={`Isi ${label.toLowerCase()}`}
                />
              </label>
            ))}
            <Select label="Riwayat kecelakaan" required>
              <option value="">Pilih jawaban</option>
              <option value="false">Tidak</option>
              <option value="true">Ya</option>
            </Select>
            <Input label="Tanggal inspeksi" type="date" required />
            <Input label="Nomor sertifikat (opsional)" maxLength={100} />
            <label
              htmlFor="inspection-notes"
              className="grid gap-1.5 text-sm font-medium text-brand-600"
            >
              Catatan (opsional)
              <textarea
                id="inspection-notes"
                rows={3}
                maxLength={500}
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
              Belum ada unggahan ke server
            </span>
            <input
              id="car-photos"
              className="sr-only"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={(event) => selectPhotos(event.target.files)}
            />
          </label>
          <p aria-live="polite" className="mt-2 text-sm text-brand-400">
            {photoCount} foto dipilih
          </p>
        </Card>
        <div className="flex flex-wrap gap-3">
          <Button type="submit">Simpan Iklan</Button>
          <Link
            className="inline-flex min-h-11 items-center rounded-lg px-4 text-sm font-semibold text-brand-600 hover:bg-brand-100"
            href="/penjual/iklan"
          >
            Batal
          </Link>
        </div>
        {notice ? (
          <p
            role="status"
            className="rounded-lg bg-accent-50 p-3 text-sm text-accent-800"
          >
            {notice}
          </p>
        ) : null}
      </form>
    </>
  );
}

export function EditListingPage({ id }: { id: string }) {
  const car = cars.find((item) => item.id.toLowerCase() === id.toLowerCase());
  const [status, setStatus] = useState("Aktif");
  const [notice, setNotice] = useState("");
  const [photoCount, setPhotoCount] = useState(3);
  if (!car)
    return (
      <>
        <PageTitle title="Edit Iklan" description="Iklan tidak tersedia." />
        <EmptyState
          title="Iklan tidak ditemukan."
          description="Kembali ke daftar iklan untuk memilih iklan yang tersedia."
          href="/penjual/iklan"
          action="Kembali ke Iklan Saya"
        />
      </>
    );
  return (
    <>
      <PageTitle
        title="Edit Iklan"
        description={`${car.brand} ${car.model} ${car.year}, data contoh.`}
      />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_280px]">
        <form
          className="grid gap-6"
          onSubmit={(event) => {
            event.preventDefault();
            setNotice("Pratinjau Fase 1. Perubahan belum disimpan ke server.");
          }}
        >
          <Card>
            <h2 className="text-xl font-bold text-brand-600">
              Informasi Mobil
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Input label="Merk" value={car.brand} readOnly />
              <Input label="Model" defaultValue={car.model} />
              <Input label="Tahun" type="number" defaultValue={car.year} />
              <Select label="Transmisi" defaultValue={car.transmission}>
                <option>Manual</option>
                <option>Matic</option>
              </Select>
              <Input
                label="Harga (Rupiah)"
                type="number"
                defaultValue={car.price}
              />
              <Input
                label="Kilometer"
                type="number"
                defaultValue={car.mileage}
              />
              <Input label="Kota" defaultValue={car.city} />
              <Select
                label="Status Iklan"
                value={status}
                onChange={(event) => setStatus(event.target.value)}
              >
                <option>Aktif</option>
                <option>Nonaktif</option>
                <option>Terjual</option>
              </Select>
              <label
                className="grid gap-1.5 text-sm font-medium text-brand-600 sm:col-span-2"
                htmlFor="edit-description"
              >
                Deskripsi
                <textarea
                  id="edit-description"
                  rows={5}
                  defaultValue={car.description}
                  maxLength={3000}
                  className="w-full rounded-lg border border-silver p-3 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100"
                />
              </label>
            </div>
          </Card>
          <Card>
            <h2 className="text-xl font-bold text-brand-600">Foto Kendaraan</h2>
            <p className="mt-1 text-sm text-brand-400">
              {photoCount} foto contoh. Maksimal 8 foto, JPG, PNG, atau WEBP.
              Maksimal 5 MB per foto.
            </p>
            <label
              htmlFor="edit-photos"
              className="mt-4 flex min-h-24 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-silver bg-brand-50 p-5 text-center text-sm text-brand-600 hover:border-accent-500"
            >
              <span className="font-semibold">Pilih Foto Pengganti</span>
              <input
                id="edit-photos"
                className="sr-only"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={(event) => {
                  const files = event.target.files;
                  if (!files) return;
                  if (files.length + photoCount > 8) {
                    setNotice("Maksimal 8 foto per iklan.");
                    return;
                  }
                  if (
                    Array.from(files).some(
                      (file) => file.size > 5 * 1024 * 1024,
                    )
                  ) {
                    setNotice(
                      "Foto melebihi 5 MB. Kompres foto lalu unggah lagi.",
                    );
                    return;
                  }
                  setPhotoCount(photoCount + files.length);
                  setNotice(
                    "Foto dipilih pada pratinjau ini, belum diunggah ke server.",
                  );
                }}
              />
            </label>
          </Card>
          <Card>
            <h2 className="text-xl font-bold text-brand-600">
              Laporan Inspeksi
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                ["Kondisi mesin", car.inspection.engine],
                ["Kondisi bodi dan cat", car.inspection.body],
                ["Kondisi interior", car.inspection.interior],
                ["Kondisi kaki-kaki", car.inspection.suspension],
              ].map(([label, value]) => (
                <label
                  key={label}
                  className="grid gap-1 text-sm font-medium text-brand-600"
                >
                  {label}
                  <textarea
                    defaultValue={value}
                    maxLength={500}
                    rows={3}
                    className="rounded-lg border border-silver p-3 font-normal"
                  />
                </label>
              ))}
            </div>
            <p className="mt-3 text-sm text-brand-400">
              Riwayat kecelakaan: {car.inspection.accident ? "Ya" : "Tidak"}.
              Tanggal: {car.inspection.date}.
            </p>
          </Card>
          <div className="flex flex-wrap gap-3">
            <Button type="submit">Simpan Perubahan</Button>
            <Button
              type="button"
              variant="danger"
              onClick={() => {
                setStatus("Nonaktif");
                setNotice(
                  car.offers > 0
                    ? "Iklan dinonaktifkan pada pratinjau karena sudah memiliki aktivitas."
                    : "Perubahan penghapusan hanya tersimpan pada pratinjau ini.",
                );
              }}
            >
              {car.offers > 0 ? "Nonaktifkan Iklan" : "Hapus Iklan"}
            </Button>
          </div>
          {notice ? (
            <p
              role="status"
              className="rounded-lg bg-accent-50 p-3 text-sm text-accent-800"
            >
              {notice}
            </p>
          ) : null}
        </form>
        <Card className="h-fit">
          <h2 className="text-lg font-bold text-brand-600">Statistik Iklan</h2>
          <p className="mt-1 text-xs text-brand-400">Angka contoh</p>
          <dl className="mt-4 grid gap-4">
            {[
              ["Jumlah dilihat", car.views],
              ["Jumlah wishlist", car.wishlists],
              ["Jumlah penawaran", car.offers],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm text-brand-400">{label}</dt>
                <dd className="text-2xl font-bold text-brand-600">{value}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>
    </>
  );
}

const sampleLeads = [
  {
    name: "Bayu Saputra",
    action: "Mengajukan penawaran",
    car: "Toyota Avanza G 2019",
    status: "Pending",
  },
  {
    name: "Sinta Wulandari",
    action: "Meminta test drive",
    car: "Honda HR-V SE 2021",
    status: "Jadwal diajukan",
  },
  {
    name: "Bayu Saputra",
    action: "Mengirim chat",
    car: "Mitsubishi Xpander Ultimate 2020",
    status: "Percakapan baru",
  },
];
export function LeadsPage() {
  return (
    <>
      <PageTitle
        title="Calon Pembeli"
        description="Pembeli yang menghubungi, mengajukan penawaran, atau meminta test drive."
      />
      <div className="mb-4">
        <Badge tone="blue">Data contoh</Badge>
      </div>
      {sampleLeads.length ? (
        <div className="grid gap-3">
          {sampleLeads.map((lead, index) => (
            <Card key={`${lead.name}-${index}`}>
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-semibold text-brand-600">{lead.name}</h2>
                  <p className="mt-1 text-sm text-brand-400">
                    {lead.action} · {lead.car}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge>{lead.status}</Badge>
                  <Link
                    className="inline-flex min-h-11 items-center font-semibold text-accent-600"
                    href="/chat/percakapan-01"
                  >
                    Buka Chat
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          title="Belum ada calon pembeli."
          description="Chat, penawaran, dan permintaan test drive akan tampil di sini."
        />
      )}
    </>
  );
}

const offersSeed = [
  {
    id: "T-001",
    buyer: "Bayu Saputra",
    car: "Toyota Avanza G 2019",
    amount: 158000000,
    status: "Pending",
  },
  {
    id: "T-002",
    buyer: "Sinta Wulandari",
    car: "Honda HR-V SE 2021",
    amount: 275000000,
    status: "Pending",
  },
  {
    id: "T-003",
    buyer: "Bayu Saputra",
    car: "Mitsubishi Xpander 2020",
    amount: 220000000,
    status: "Diterima",
  },
];
export function IncomingOffersPage() {
  const [offers, setOffers] = useState(offersSeed);
  function respond(id: string, status: "Diterima" | "Ditolak") {
    setOffers((list) =>
      list.map((offer) => (offer.id === id ? { ...offer, status } : offer)),
    );
  }
  return (
    <>
      <PageTitle
        title="Penawaran Masuk"
        description="Tinjau penawaran untuk iklan Anda."
      />
      <div className="mb-4">
        <Badge tone="blue">Data contoh</Badge>
      </div>
      {offers.length ? (
        <div className="grid gap-3">
          {offers.map((offer) => (
            <Card key={offer.id}>
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs text-brand-400">
                    {offer.buyer} · {offer.car}
                  </p>
                  <p className="mt-1 text-lg font-bold text-brand-600">
                    {formatRupiah(offer.amount)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={statusTone(offer.status)}>{offer.status}</Badge>
                  {offer.status === "Pending" ? (
                    <>
                      <Button
                        variant="secondary"
                        onClick={() => respond(offer.id, "Diterima")}
                      >
                        Terima
                      </Button>
                      <Button
                        variant="danger"
                        onClick={() => respond(offer.id, "Ditolak")}
                      >
                        Tolak
                      </Button>
                    </>
                  ) : null}
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          title="Belum ada penawaran masuk."
          description="Penawaran pembeli akan tampil di sini."
        />
      )}
      <p className="mt-4 text-xs text-brand-400">
        Perubahan status hanya tersimpan pada pratinjau ini.
      </p>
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
            "Anda sedang memakai sesi pratinjau lokal. Masuk dengan Google untuk menyimpan profil penjual ke server.",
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
        <form className="grid gap-4" onSubmit={submitSellerProfile}>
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
