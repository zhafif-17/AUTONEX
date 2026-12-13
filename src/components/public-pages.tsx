"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  MapPin,
  Phone,
  SlidersHorizontal,
  X,
} from "lucide-react";
import {
  brands,
  carHref,
  cars,
  cities,
  featuredCars,
  formatNumber,
  formatRupiah,
  rentalMapUrl,
  rentalTelHref,
  rentals,
  type Car,
} from "@/lib/data";
import {
  Badge,
  Button,
  CarArtwork,
  CarCard,
  Card,
  EmptyState,
  Input,
  PageTitle,
  Select,
} from "@/components/ui";

const featuredBrands = [
  { name: "BYD", wordmark: "BYD" },
  { name: "JAECOO", wordmark: "JAECOO" },
  { name: "Geely", logo: "/images/brands/geely.png" },
  { name: "Wuling", logo: "/images/brands/wuling.png" },
  { name: "Chery", logo: "/images/brands/chery.png" },
  { name: "Suzuki", logo: "/images/brands/suzuki.png" },
  { name: "Toyota", logo: "/images/brands/toyota.png" },
  { name: "Honda", logo: "/images/brands/honda.png" },
  { name: "Mitsubishi", logo: "/images/brands/mitsubishi.png" },
  { name: "Daihatsu", logo: "/images/brands/daihatsu.png" },
  { name: "Hyundai", logo: "/images/brands/hyundai.png" },
  { name: "Mazda", logo: "/images/brands/mazda.png" },
  { name: "Nissan", logo: "/images/brands/nissan.png" },
  { name: "MG", logo: "/images/brands/mg.png" },
];

export function HomePage() {
  return (
    <>
      <section className="relative isolate overflow-hidden bg-brand-50 text-white">
        <Image
          src="/images/hero-banner-moody-sports-cars.jpg"
          alt=""
          fill
          sizes="100vw"
          preload
          style={{ objectPosition: "center 50%" }}
          className="object-cover"
        />
        <div className="relative z-10 mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="hero-banner-copy max-w-3xl">
            <p className="mb-4 text-sm font-semibold text-accent-200">
              Katalog mobil seken AUTONEX
            </p>
            <h1 className="max-w-3xl text-4xl font-bold leading-[1.12] sm:text-5xl lg:text-[3.25rem]">
              Cari mobil seken, cek inspeksinya, lalu hubungi penjual langsung.
            </h1>
            <p className="mt-5 max-w-xl text-base text-white/95">
              Bandingkan detail kendaraan dan hitung perkiraan cicilan sebelum
              menghubungi penjual.
            </p>
          </div>
        </div>
      </section>
      <section
        aria-labelledby="featured-brands-title"
        className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10"
      >
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2
            id="featured-brands-title"
            className="text-xl font-bold text-brand-600"
          >
            Merek mobil unggulan
          </h2>
          <Link
            href="/mobil"
            className="inline-flex min-h-11 items-center text-sm font-semibold text-accent-600 hover:text-accent-700"
          >
            Lihat Semua
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
          {featuredBrands.map((item) => (
            <Link
              key={item.name}
              href={`/mobil?merk=${encodeURIComponent(item.name)}`}
              aria-label={`Lihat mobil merek ${item.name}`}
              className="group flex min-w-0 flex-col items-center gap-2 text-center"
            >
              <span className="grid h-20 w-full place-items-center rounded-xl border border-silver bg-white p-3 transition-colors group-hover:border-accent-300 group-focus-visible:outline-2 group-focus-visible:outline-accent-500">
                {item.logo ? (
                  <Image
                    src={item.logo}
                    alt=""
                    width={160}
                    height={64}
                    sizes="160px"
                    className="h-10 w-32 object-contain"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className={
                      item.name === "JAECOO"
                        ? "text-sm font-bold italic tracking-[0.22em] text-brand-900"
                        : "text-xl font-black tracking-[0.18em] text-brand-900"
                    }
                  >
                    {item.wordmark}
                  </span>
                )}
              </span>
              <span className="text-sm font-medium text-brand-400">
                {item.name}
              </span>
            </Link>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold text-accent-600">
              Dari katalog aktif
            </p>
            <h2 className="mt-1 text-2xl font-bold text-brand-600 sm:text-3xl">
              Mobil terbaru
            </h2>
          </div>
          <Link
            href="/mobil"
            className="inline-flex min-h-11 items-center text-sm font-semibold text-accent-600 hover:text-accent-700"
          >
            Lihat semua mobil
          </Link>
        </div>
        {featuredCars.length === 0 ? (
          <EmptyState
            title="Belum ada mobil aktif."
            description="Buka katalog untuk melihat mobil yang tersedia."
            href="/mobil"
            action="Buka Katalog"
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {featuredCars.map((car) => (
              <CarCard key={car.slug} car={car} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}

type CatalogFilters = {
  transmission?: string;
  yearFrom?: string;
  yearTo?: string;
  brands?: string[];
  query?: string;
  city?: string;
};
export function CatalogPage({ initial = {} }: { initial?: CatalogFilters }) {
  const router = useRouter();
  const [query, setQuery] = useState(initial.query ?? "");
  const [city, setCity] = useState(initial.city ?? "");
  const [transmission, setTransmission] = useState(initial.transmission ?? "");
  const [yearFrom, setYearFrom] = useState(initial.yearFrom ?? "");
  const [yearTo, setYearTo] = useState(initial.yearTo ?? "");
  const [selectedBrands, setSelectedBrands] = useState<string[]>(
    initial.brands ?? [],
  );
  const [applied, setApplied] = useState(initial);
  const filterBrands = [
    ...new Set([...brands, ...(initial.brands ?? [])]),
  ].sort((left, right) => left.localeCompare(right, "id"));
  const filterCities = [
    ...new Set([...cities, ...(initial.city ? [initial.city] : [])]),
  ].sort((left, right) => left.localeCompare(right, "id"));
  const invalidYears =
    yearFrom !== "" && yearTo !== "" && Number(yearFrom) > Number(yearTo);
  const filtered = useMemo(
    () =>
      cars.filter(
        (car) =>
          (!applied.query ||
            `${car.brand} ${car.model}`
              .toLocaleLowerCase("id")
              .includes(applied.query.toLocaleLowerCase("id"))) &&
          (!applied.city || car.city === applied.city) &&
          (!applied.transmission ||
            car.transmission.toLowerCase() ===
              applied.transmission.toLowerCase()) &&
          (!applied.yearFrom || car.year >= Number(applied.yearFrom)) &&
          (!applied.yearTo || car.year <= Number(applied.yearTo)) &&
          (!applied.brands?.length || applied.brands.includes(car.brand)),
      ),
    [applied],
  );
  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (invalidYears) return;
    const next: CatalogFilters = {
      query,
      city,
      transmission,
      yearFrom,
      yearTo,
      brands: selectedBrands,
    };
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (city) params.set("kota", city);
    if (transmission) params.set("transmisi", transmission.toUpperCase());
    if (yearFrom) params.set("tahunDari", yearFrom);
    if (yearTo) params.set("tahunSampai", yearTo);
    selectedBrands.forEach((item) => params.append("merk", item));
    router.replace(`/mobil${params.size ? `?${params.toString()}` : ""}`, {
      scroll: false,
    });
    setApplied(next);
  }
  const title = applied.brands?.length
    ? `Mobil Seken ${applied.brands.join(", ")}`
    : "Katalog Mobil Seken";
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <PageTitle
        title={title}
        description="Cari berdasarkan merek, model, dan kota, lalu persempit dengan transmisi atau tahun."
      />
      <div className="grid gap-6 lg:grid-cols-[270px_minmax(0,1fr)]">
        <Card className="h-fit">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={18} aria-hidden="true" />
            <h2 className="font-semibold text-brand-600">Filter mobil</h2>
          </div>
          <form className="mt-5 grid gap-4" onSubmit={applyFilters}>
            <Input
              label="Merek atau model"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Contoh: Avanza"
            />
            <Select
              label="Lokasi"
              value={city}
              onChange={(event) => setCity(event.target.value)}
            >
              <option value="">Semua kota</option>
              {filterCities.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
            <Select
              label="Transmisi"
              value={transmission}
              onChange={(event) => setTransmission(event.target.value)}
            >
              <option value="">Semua transmisi</option>
              <option value="manual">Manual</option>
              <option value="matic">Matic</option>
            </Select>
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Tahun dari"
                type="number"
                min="1990"
                max="2026"
                value={yearFrom}
                onChange={(event) => setYearFrom(event.target.value)}
                error={
                  invalidYears
                    ? "Tahun dari harus lebih kecil atau sama dengan tahun sampai."
                    : undefined
                }
              />
              <Input
                label="Tahun sampai"
                type="number"
                min="1990"
                max="2026"
                value={yearTo}
                onChange={(event) => setYearTo(event.target.value)}
              />
            </div>
            <fieldset>
              <legend className="mb-2 text-sm font-medium text-brand-600">
                Merk
              </legend>
              <div className="grid grid-cols-2 gap-x-2 gap-y-1 sm:grid-cols-1">
                {filterBrands.map((item) => (
                  <label
                    key={item}
                    className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-brand-400"
                  >
                    <input
                      className="h-4 w-4 accent-accent-500"
                      type="checkbox"
                      checked={selectedBrands.includes(item)}
                      onChange={(event) =>
                        setSelectedBrands((old) =>
                          event.target.checked
                            ? [...old, item]
                            : old.filter((value) => value !== item),
                        )
                      }
                    />
                    {item}
                  </label>
                ))}
              </div>
            </fieldset>
            <Button type="submit" disabled={invalidYears}>
              Terapkan Filter
            </Button>
            <Button
              type="button"
              variant="quiet"
              onClick={() => {
                setQuery("");
                setCity("");
                setTransmission("");
                setYearFrom("");
                setYearTo("");
                setSelectedBrands([]);
                setApplied({});
                router.replace("/mobil", { scroll: false });
              }}
            >
              Hapus Filter
            </Button>
          </form>
        </Card>
        <section aria-live="polite">
          <p className="mb-4 text-sm text-brand-400">
            {filtered.length} mobil dalam data contoh
          </p>
          {filtered.length === 0 ? (
            <EmptyState
              title="Belum ada mobil yang cocok dengan filter ini."
              description="Coba ubah merk atau rentang tahun."
            />
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {filtered.map((car, index) => (
                <CarCard key={car.slug} car={car} featured={index === 0} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export function ComparePage({
  a,
  b,
  unavailable = false,
}: {
  a?: Car;
  b?: Car;
  unavailable?: boolean;
}) {
  const router = useRouter();
  const left = a ?? cars[0];
  const right = b ?? cars[1];
  const [leftSlug, setLeftSlug] = useState(left.slug);
  const [rightSlug, setRightSlug] = useState(right.slug);
  function updateCompare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.push(
      `/bandingkan?a=${encodeURIComponent(leftSlug)}&b=${encodeURIComponent(rightSlug)}`,
    );
  }
  if (unavailable)
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <PageTitle
          title="Perbandingan Dua Mobil"
          description="Iklan tidak tersedia."
        />
        <EmptyState
          title="Iklan tidak tersedia."
          description="Pilih dua mobil dari katalog untuk membandingkan detailnya."
          href="/mobil"
          action="Buka Katalog"
        />
      </div>
    );
  const rows = [
    { label: "Harga", value: (car: Car) => formatRupiah(car.price) },
    { label: "Tahun", value: (car: Car) => String(car.year) },
    { label: "Transmisi", value: (car: Car) => car.transmission },
    {
      label: "Kilometer",
      value: (car: Car) => `${formatNumber(car.mileage)} km`,
    },
    { label: "Kota", value: (car: Car) => car.city },
    {
      label: "Ringkasan inspeksi",
      value: (car: Car) => `${car.inspection.engine} ${car.inspection.body}`,
    },
  ];
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <PageTitle
        title="Perbandingan Dua Mobil"
        description="Bandingkan harga, spesifikasi, dan ringkasan inspeksi."
      />
      <Card className="mb-6">
        <form onSubmit={updateCompare} className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Mobil pertama"
            value={leftSlug}
            onChange={(event) => setLeftSlug(event.target.value)}
          >
            {cars.map((car) => (
              <option value={car.slug} key={car.slug}>
                {car.brand} {car.model} {car.year}
              </option>
            ))}
          </Select>
          <Select
            label="Mobil kedua"
            value={rightSlug}
            onChange={(event) => setRightSlug(event.target.value)}
          >
            {cars.map((car) => (
              <option value={car.slug} key={car.slug}>
                {car.brand} {car.model} {car.year}
              </option>
            ))}
          </Select>
          <Button className="sm:col-span-2" type="submit">
            Bandingkan Mobil
          </Button>
        </form>
      </Card>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CarArtwork
            name={`${left.brand} ${left.model} ${left.year}`}
            src={left.image}
            objectPosition={left.imagePosition}
            alt={`${left.brand} ${left.model} ${left.year} tampak depan`}
            className="rounded-xl"
          />
          <h2 className="mt-4 text-lg font-bold text-brand-600">
            {left.brand} {left.model} {left.year}
          </h2>
        </Card>
        <Card>
          <CarArtwork
            name={`${right.brand} ${right.model} ${right.year}`}
            src={right.image}
            objectPosition={right.imagePosition}
            alt={`${right.brand} ${right.model} ${right.year} tampak depan`}
            className="rounded-xl"
          />
          <h2 className="mt-4 text-lg font-bold text-brand-600">
            {right.brand} {right.model} {right.year}
          </h2>
        </Card>
      </div>
      <div className="mt-4 overflow-x-auto rounded-2xl border border-silver bg-white">
        <table className="w-full min-w-[600px] border-collapse text-left text-sm">
          <thead className="bg-brand-50 text-brand-600">
            <tr>
              <th className="p-4">Informasi</th>
              <th className="p-4">
                {left.brand} {left.model}
              </th>
              <th className="p-4">
                {right.brand} {right.model}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-t border-silver">
                <th className="p-4 font-semibold text-brand-600">
                  {row.label}
                </th>
                <td className="p-4 text-brand-400">{row.value(left)}</td>
                <td className="p-4 text-brand-400">{row.value(right)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function SellerPublicPage({ id }: { id: string }) {
  const listed = cars.filter((car) => car.sellerId === id);
  const profile =
    id === "toko-nusantara"
      ? { name: "Dimas Motor Bekasi", city: "Bekasi", phone: "0812XXXXXXXX" }
      : id === "garasi-jakarta"
        ? {
            name: "Ratna Auto Serpong",
            city: "Tangerang Selatan",
            phone: "0856XXXXXXXX",
          }
        : null;
  if (!profile)
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <PageTitle
          title="Profil Penjual"
          description="Profil penjual tidak tersedia."
        />
        <EmptyState
          title="Profil penjual tidak ditemukan."
          description="Penjual ini tidak memiliki profil publik yang dapat ditampilkan."
          href="/mobil"
          action="Kembali ke Katalog"
        />
      </div>
    );
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <PageTitle
        title={profile.name}
        description={`Profil penjual contoh di ${profile.city}.`}
      />
      <div className="grid gap-5 lg:grid-cols-[0.75fr_1.25fr]">
        <Card className="h-fit">
          <h2 className="text-lg font-semibold text-brand-600">
            Informasi Penjual
          </h2>
          <p className="mt-3 flex items-center gap-2 text-sm text-brand-400">
            <MapPin size={16} aria-hidden="true" />
            {profile.city}
          </p>
          <p className="mt-2 flex items-center gap-2 text-sm text-brand-400">
            <Phone size={16} aria-hidden="true" />
            {profile.phone}
          </p>
        </Card>
        <section>
          <h2 className="mb-4 text-xl font-bold text-brand-600">Mobil aktif</h2>
          {listed.length ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {listed.map((car) => (
                <CarCard key={car.slug} car={car} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="Belum ada mobil yang dijual."
              description="Iklan aktif penjual akan tampil di bagian ini."
            />
          )}
          <div className="mt-7">
            <h2 className="mb-4 text-xl font-bold text-brand-600">Ulasan</h2>
            <EmptyState
              title="Belum ada ulasan."
              description="Ulasan tampil setelah pembeli menyelesaikan transaksi yang memenuhi syarat."
            />
          </div>
        </section>
      </div>
    </div>
  );
}

export function RentalPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <PageTitle
        title="Jual Mobil ke Tempat Rental"
        description="Hubungi tempat rental berikut untuk menanyakan penjualan kendaraan Anda. Kontak dirangkum dari situs resmi masing-masing rental, Desember 2026."
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {rentals.map((rental) => (
          <Card key={rental.id} className="flex flex-col">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-brand-600">
                  {rental.name}
                </h2>
                <p className="mt-1 flex items-center gap-2 text-sm text-brand-400">
                  <MapPin size={16} aria-hidden="true" />
                  {rental.city}
                </p>
                {rental.hours ? (
                  <p className="mt-1 flex items-center gap-2 text-sm text-brand-400">
                    <Clock size={16} aria-hidden="true" />
                    {rental.hours}
                  </p>
                ) : null}
              </div>
              <Badge tone="blue">Tempat rental</Badge>
            </div>
            <p className="mt-5 text-sm text-brand-400">Alamat</p>
            <p className="text-sm text-brand-600">{rental.address}</p>
            <p className="mt-3 text-sm text-brand-400">Nomor telepon</p>
            <a
              className="inline-flex min-h-11 items-center font-semibold text-brand-600 hover:text-accent-600"
              href={rentalTelHref(rental.phone)}
            >
              {rental.phone}
            </a>
            {rental.email ? (
              <>
                <p className="mt-2 text-sm text-brand-400">Email</p>
                <a
                  className="inline-flex min-h-11 items-center break-all font-medium text-brand-600 hover:text-accent-600"
                  href={`mailto:${rental.email}`}
                >
                  {rental.email}
                </a>
              </>
            ) : null}
            <a
              className="mt-auto inline-flex min-h-11 items-center pt-3 text-sm font-semibold text-accent-600 hover:text-accent-700"
              href={rentalMapUrl(rental)}
              target="_blank"
              rel="noopener noreferrer"
            >
              Lihat Peta
            </a>
          </Card>
        ))}
      </div>
      {rentals.length === 0 ? (
        <EmptyState
          title="Belum ada tempat rental."
          description="Daftar tempat rental akan tampil di sini."
        />
      ) : null}
    </div>
  );
}

export function CarDetailPage({ car }: { car?: Car }) {
  const router = useRouter();
  const [photo, setPhoto] = useState(0);
  const [notice, setNotice] = useState("");
  const [loanPrice, setLoanPrice] = useState(car?.price ?? 0);
  const [downPayment, setDownPayment] = useState(0);
  const [term, setTerm] = useState(36);
  const [rate, setRate] = useState(8);
  const [offer, setOffer] = useState("");
  const [testDate, setTestDate] = useState("");
  const [phone, setPhone] = useState("");
  if (!car)
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <PageTitle
          title="Iklan tidak tersedia"
          description="Mobil ini tidak ditemukan atau iklannya tidak aktif."
        />
        <Link
          className="inline-flex min-h-11 items-center font-semibold text-accent-600"
          href="/mobil"
        >
          Kembali ke katalog
        </Link>
      </div>
    );
  const principal = loanPrice - downPayment;
  const validLoan =
    loanPrice > 0 &&
    downPayment >= 0 &&
    downPayment < loanPrice &&
    term >= 12 &&
    term <= 60 &&
    Number.isInteger(term) &&
    rate >= 0 &&
    rate <= 30;
  const loan = Math.round(
    (principal + (principal * (rate / 100) * term) / 12) / term,
  );
  const totalPayment = Math.round(
    loanPrice + (principal * (rate / 100) * term) / 12,
  );
  function requireLogin() {
    setNotice("Masuk dengan Google untuk menggunakan fitur pembeli.");
  }
  function submitOffer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    requireLogin();
  }
  function submitDrive(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    requireLogin();
  }
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center gap-2 text-sm text-brand-400">
        <Link
          className="inline-flex min-h-11 items-center hover:text-accent-600"
          href="/mobil"
        >
          Katalog
        </Link>
        <span aria-hidden="true">/</span>
        <span>
          {car.brand} {car.model}
        </span>
      </div>
      <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        <section>
          <div className="overflow-hidden rounded-2xl border border-silver bg-white">
            <CarArtwork
              name={`${car.brand} ${car.model} ${car.year}`}
              src={car.image}
              objectPosition={car.imagePosition}
              alt={`${car.brand} ${car.model} ${car.year}, foto 1 tampak depan`}
              className="aspect-[16/10]"
            />
          </div>
          {car.image ? (
            <p className="mt-3 text-sm text-brand-400">Foto 1 dari 1</p>
          ) : (
            <div className="mt-3 flex items-center justify-between gap-3">
              <Button
                variant="secondary"
                aria-label="Foto sebelumnya"
                onClick={() => setPhoto((photo + 2) % 3)}
              >
                <ChevronLeft size={18} />
                <span className="sr-only">Foto sebelumnya</span>
              </Button>
              <p aria-live="polite" className="text-sm text-brand-400">
                Foto {photo + 1} dari 3, pratinjau
              </p>
              <Button
                variant="secondary"
                aria-label="Foto berikutnya"
                onClick={() => setPhoto((photo + 1) % 3)}
              >
                <ChevronRight size={18} />
                <span className="sr-only">Foto berikutnya</span>
              </Button>
            </div>
          )}
        </section>
        <section>
          <div className="flex flex-wrap gap-2">
            <Badge>{car.transmission}</Badge>
            <Badge tone="blue">Tahun {car.year}</Badge>
          </div>
          <h1 className="mt-4 text-3xl font-bold leading-tight text-brand-600 sm:text-4xl">
            {car.brand} {car.model} {car.year}
          </h1>
          <p className="mt-2 flex items-center gap-2 text-sm text-brand-400">
            <MapPin size={16} aria-hidden="true" />
            {car.city} · {formatNumber(car.mileage)} km
          </p>
          <p className="mt-5 text-3xl font-bold text-brand-900">
            {formatRupiah(car.price)}
          </p>
          <p className="mt-4 text-brand-400">{car.description}</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div>
              <Button className="w-full" onClick={requireLogin}>
                Hubungi Penjual
              </Button>
              <p className="mt-1 text-xs text-brand-400">
                Masuk untuk memulai chat.
              </p>
            </div>
            <div>
              <Button
                className="w-full"
                variant="secondary"
                onClick={requireLogin}
              >
                Tambah ke Wishlist
              </Button>
              <p className="mt-1 text-xs text-brand-400">
                Masuk untuk menyimpan mobil.
              </p>
            </div>
          </div>
          <Link
            href={`/penjual/${car.sellerId}`}
            className="mt-6 block rounded-2xl border border-silver bg-white p-4 hover:border-accent-300"
          >
            <p className="text-xs text-brand-400">Penjual</p>
            <p className="mt-1 font-semibold text-brand-600">{car.seller}</p>
            <p className="mt-1 text-sm text-brand-400">Lihat profil penjual</p>
          </Link>
          {notice ? (
            <p
              role="status"
              className="mt-4 rounded-lg bg-accent-50 p-3 text-sm text-accent-800"
            >
              {notice}
            </p>
          ) : null}
        </section>
      </div>
      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="text-2xl font-bold text-brand-600">
            Laporan Inspeksi
          </h2>
          <p className="mt-1 text-sm text-brand-400">
            Diisi oleh penjual, bukan pemeriksaan AUTONEX.
          </p>
          <dl className="mt-5 grid gap-4 sm:grid-cols-2">
            {[
              ["Kondisi mesin", car.inspection.engine],
              ["Kondisi bodi dan cat", car.inspection.body],
              ["Kondisi interior", car.inspection.interior],
              ["Kondisi kaki-kaki", car.inspection.suspension],
              [
                "Riwayat kecelakaan",
                car.inspection.accident
                  ? "Pernah kecelakaan"
                  : "Tidak pernah, sesuai isian penjual",
              ],
              ["Tanggal inspeksi", car.inspection.date],
              ["Nomor sertifikat", car.inspection.certificate],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs font-semibold text-brand-400">
                  {label}
                </dt>
                <dd className="mt-1 text-sm text-brand-600">{value}</dd>
              </div>
            ))}
          </dl>
        </Card>
        <Card>
          <h2 className="text-2xl font-bold text-brand-600">
            Simulasi Cicilan
          </h2>
          <p className="mt-1 text-sm text-brand-400">
            Perkiraan bunga flat per tahun. Hasil tidak disimpan.
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Input
              label="Harga mobil"
              type="number"
              min={1}
              value={loanPrice}
              onChange={(event) => setLoanPrice(Number(event.target.value))}
              error={
                loanPrice <= 0 ? "Harga mobil harus lebih dari 0." : undefined
              }
            />
            <Input
              label="Uang muka (DP)"
              type="number"
              min={0}
              max={loanPrice - 1}
              value={downPayment}
              onChange={(event) => setDownPayment(Number(event.target.value))}
              error={
                downPayment < 0 || downPayment >= loanPrice
                  ? "DP harus lebih kecil dari harga mobil."
                  : undefined
              }
            />
            <Input
              label="Tenor (bulan)"
              type="number"
              min={12}
              max={60}
              value={term}
              onChange={(event) => setTerm(Number(event.target.value))}
              error={
                term < 12 || term > 60 || !Number.isInteger(term)
                  ? "Tenor harus bilangan bulat 12 sampai 60 bulan."
                  : undefined
              }
            />
            <Input
              label="Bunga per tahun (%)"
              type="number"
              min={0}
              max={30}
              step={0.1}
              value={rate}
              onChange={(event) => setRate(Number(event.target.value))}
              error={
                rate < 0 || rate > 30
                  ? "Bunga harus 0 sampai 30 persen."
                  : undefined
              }
            />
          </div>
          <div className="mt-5 rounded-xl bg-brand-50 p-4">
            <p className="text-sm text-brand-400">
              Perkiraan cicilan per bulan
            </p>
            <p className="mt-1 text-2xl font-bold text-brand-600">
              {validLoan ? formatRupiah(loan) : "Periksa kembali input"}
            </p>
            <p className="mt-2 text-sm text-brand-600">
              Total pembayaran:{" "}
              {validLoan ? formatRupiah(totalPayment) : "Periksa input di atas"}
            </p>
            <p className="mt-2 text-xs text-brand-400">
              Estimasi flat, bukan jadwal resmi lembaga leasing.
            </p>
          </div>
        </Card>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="text-xl font-bold text-brand-600">Ajukan Penawaran</h2>
          <p className="mt-1 text-xs text-brand-400">
            Masuk untuk mengajukan penawaran.
          </p>
          <form className="mt-4 grid gap-4" onSubmit={submitOffer}>
            <Input
              label="Nominal penawaran"
              type="number"
              min={1}
              max={car.price * 10}
              value={offer}
              onChange={(event) => setOffer(event.target.value)}
              placeholder="Masukkan nominal rupiah"
            />
            <Button type="submit">Ajukan Penawaran</Button>
          </form>
        </Card>
        <Card>
          <h2 className="text-xl font-bold text-brand-600">Pesan Test Drive</h2>
          <p className="mt-1 text-xs text-brand-400">
            Masuk untuk meminta test drive.
          </p>
          <form className="mt-4 grid gap-4" onSubmit={submitDrive}>
            <Input
              label="Tanggal"
              type="date"
              value={testDate}
              onChange={(event) => setTestDate(event.target.value)}
            />
            <Input
              label="Nomor telepon"
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="08XX-XXXX-XXXX"
              hint="10 sampai 15 digit"
            />
            <Button type="submit">Pesan Test Drive</Button>
          </form>
        </Card>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href={`/bandingkan?a=${car.slug}&b=${cars.find((item) => item.slug !== car.slug)?.slug}`}
          className="inline-flex min-h-11 items-center rounded-lg border border-brand-600 px-4 text-sm font-semibold text-brand-600 hover:bg-brand-50"
        >
          Bandingkan dengan mobil lain
        </Link>
        <Link
          href={`/penjual/${car.sellerId}`}
          className="inline-flex min-h-11 items-center text-sm font-semibold text-accent-600"
        >
          Lihat profil penjual
        </Link>
      </div>
    </div>
  );
}

export function LoginPage() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [notice, setNotice] = useState("");
  const isRegister = mode === "register";
  const canSubmit = isRegister
    ? name.trim().length >= 2 && identifier.trim().length > 0 && password.length >= 8 && acceptedTerms
    : identifier.trim().length > 0 && password.length > 0;

  function switchMode(nextMode: "login" | "register") {
    setMode(nextMode);
    setNotice("");
    setShowPassword(false);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(isRegister
      ? "Pendaftaran akan aktif setelah layanan akun AUTONEX terhubung."
      : "Masuk dengan nomor telepon atau email akan aktif setelah layanan akun terhubung.");
  }

  return (
    <div className="fixed inset-0 z-[60] flex min-h-screen justify-center overflow-y-auto bg-brand-900/45 sm:items-center sm:p-6">
      <section role="dialog" aria-modal="true" aria-labelledby="auth-title" className="flex min-h-screen w-full max-w-[448px] flex-col bg-white px-4 pb-6 pt-5 sm:min-h-0 sm:max-w-sm sm:rounded-2xl sm:p-5 sm:shadow-card">
        <div className="flex items-center justify-between">
          <h1 id="auth-title" className="text-xl font-semibold text-brand-900">{isRegister ? "Daftar" : "Masuk"}</h1>
          <Link href="/" aria-label="Tutup" className="grid min-h-11 min-w-11 place-items-center rounded-lg text-brand-900 hover:bg-brand-50"><X aria-hidden="true" size={24}/></Link>
        </div>

        <form className="mt-5 grid gap-3" onSubmit={submit}>
          {isRegister ? <><label className="sr-only" htmlFor="auth-name">Nama</label><input id="auth-name" autoComplete="name" required minLength={2} maxLength={100} value={name} onChange={(event) => setName(event.target.value)} placeholder="Nama" className="h-14 w-full rounded-2xl border border-silver bg-white px-4 text-base text-brand-900 placeholder:text-brand-300 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100"/></> : null}
          <label className="sr-only" htmlFor="auth-identifier">Nomor handphone atau email</label>
          <input id="auth-identifier" autoComplete="username" required value={identifier} onChange={(event) => setIdentifier(event.target.value)} placeholder="Nomor handphone atau email" className={`h-14 w-full rounded-2xl border ${isRegister ? "border-silver" : "border-brand-900"} bg-white px-4 text-base text-brand-900 placeholder:text-brand-300 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100`}/>
          <div className="relative">
            <label className="sr-only" htmlFor="auth-password">Kata Sandi</label>
            <input id="auth-password" type={showPassword ? "text" : "password"} autoComplete={isRegister ? "new-password" : "current-password"} required minLength={isRegister ? 8 : undefined} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Kata Sandi" className="h-14 w-full rounded-2xl border border-silver bg-white px-4 pr-14 text-base text-brand-900 placeholder:text-brand-300 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100"/>
            <button type="button" aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"} aria-pressed={showPassword} className="absolute inset-y-0 right-0 grid min-h-11 w-12 place-items-center rounded-r-2xl text-brand-400 hover:text-brand-600" onClick={() => setShowPassword((visible) => !visible)}>{showPassword ? <EyeOff aria-hidden="true" size={21}/> : <Eye aria-hidden="true" size={21}/>}</button>
          </div>

          {isRegister ? <label className="flex cursor-pointer items-start gap-3 px-1 text-sm leading-6 text-brand-600"><input type="checkbox" checked={acceptedTerms} onChange={(event) => setAcceptedTerms(event.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-accent-500"/><span>Dengan mendaftar, saya menyetujui <span className="font-semibold text-accent-600">Syarat &amp; Ketentuan</span> dan <span className="font-semibold text-accent-600">Kebijakan Privasi</span> AUTONEX.</span></label> : <div className="flex justify-end"><button type="button" className="min-h-10 text-sm font-semibold text-accent-600 hover:text-accent-700" onClick={() => setNotice("Pemulihan kata sandi akan tersedia setelah layanan akun AUTONEX terhubung.")}>Lupa kata sandi?</button></div>}

          <button type="submit" disabled={!canSubmit} className="mt-1 min-h-12 w-full rounded-md bg-accent-500 px-4 text-base font-semibold text-white transition-colors hover:bg-accent-600 disabled:cursor-not-allowed disabled:bg-silver disabled:text-brand-400">{isRegister ? "Daftar" : "Masuk"}</button>
        </form>

        <div className="mt-6 flex items-center gap-3 text-brand-600"><span aria-hidden="true" className="h-px flex-1 bg-silver"/><span className="text-sm">Atau {isRegister ? "daftar" : "masuk"} dengan</span><span aria-hidden="true" className="h-px flex-1 bg-silver"/></div>
        <button type="button" aria-label={isRegister ? "Daftar dengan Google" : "Masuk dengan Google"} className="mx-auto mt-4 grid h-12 w-12 place-items-center rounded-full border border-silver bg-white hover:bg-brand-50" onClick={() => setNotice("Google akan tersambung setelah integrasi akun AUTONEX tersedia.")}><span aria-hidden="true" className="text-xl font-bold text-[#4285F4]">G</span></button>
        {notice ? <p role="status" className="mt-4 rounded-lg bg-accent-50 p-3 text-sm text-accent-800">{notice}</p> : null}
        <p className="mt-auto pt-6 text-center text-sm text-brand-600">{isRegister ? "Sudah punya akun?" : "Belum punya akun?"} <button type="button" className="font-semibold text-accent-600 hover:text-accent-700" onClick={() => switchMode(isRegister ? "login" : "register")}>{isRegister ? "Masuk" : "Daftar"}</button></p>
      </section>
    </div>
  );
}

export function VerifyPage() {
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [notice, setNotice] = useState("");
  const [cooldown, setCooldown] = useState(60);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(
      () => setCooldown((value) => value - 1),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [cooldown]);
  function setDigit(index: number, value: string) {
    const next = [...digits];
    next[index] = value.slice(-1);
    setDigits(next);
    if (value && index < 5) inputs.current[index + 1]?.focus();
  }
  function resend() {
    setCooldown(60);
    setDigits(["", "", "", "", "", ""]);
    setNotice(
      "Kode verifikasi akan dikirim saat integrasi email tersedia pada Fase 3.",
    );
  }
  return (
    <div className="mx-auto grid min-h-[65vh] max-w-7xl place-items-center px-4 py-12 sm:px-6 lg:px-8">
      <Card className="w-full max-w-md">
        <p className="text-sm font-semibold text-accent-600">
          Verifikasi email
        </p>
        <h1 className="mt-2 text-3xl font-bold text-brand-600">
          Masukkan kode
        </h1>
        <p className="mt-2 text-sm text-brand-400">
          Kode enam digit berlaku selama 10 menit.
        </p>
        <form
          className="mt-6 grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            setNotice(
              digits.join("").length !== 6
                ? "Masukkan 6 digit kode verifikasi."
                : "Kode salah. Sisa percobaan: 3.",
            );
          }}
        >
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-brand-600">
              Kode verifikasi
            </legend>
            <div
              className="grid grid-cols-6 gap-2"
              role="group"
              aria-label="Enam digit kode verifikasi"
            >
              {digits.map((digit, index) => (
                <input
                  key={index}
                  ref={(element) => {
                    inputs.current[index] = element;
                  }}
                  aria-label={`Digit ${index + 1}`}
                  inputMode="numeric"
                  autoComplete={index === 0 ? "one-time-code" : "off"}
                  maxLength={1}
                  pattern="[0-9]?"
                  className="h-12 min-w-0 rounded-lg border border-silver bg-white text-center text-xl font-semibold text-brand-900 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100"
                  value={digit}
                  onChange={(event) =>
                    setDigit(index, event.target.value.replace(/\D/g, ""))
                  }
                  onKeyDown={(event) => {
                    if (event.key === "Backspace" && !digit && index > 0)
                      inputs.current[index - 1]?.focus();
                  }}
                  onPaste={(event) => {
                    if (index !== 0) return;
                    event.preventDefault();
                    const pasted = event.clipboardData
                      .getData("text")
                      .replace(/\D/g, "")
                      .slice(0, 6)
                      .split("");
                    setDigits([
                      ...pasted,
                      ...Array(6 - pasted.length).fill(""),
                    ]);
                    inputs.current[Math.min(pasted.length, 5)]?.focus();
                  }}
                />
              ))}
            </div>
          </fieldset>
          <Button type="submit">Verifikasi</Button>
        </form>
        {notice ? (
          <p
            role="alert"
            className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800"
          >
            {notice}
          </p>
        ) : null}
        <Button
          className="mt-4 w-full"
          variant="secondary"
          disabled={cooldown > 0}
          onClick={resend}
        >
          Kirim Ulang Kode{cooldown > 0 ? ` (${cooldown} detik)` : ""}
        </Button>
        <p className="mt-3 text-xs text-brand-400">
          Kode sudah kedaluwarsa? Kirim ulang kode untuk melanjutkan.
        </p>
      </Card>
    </div>
  );
}
