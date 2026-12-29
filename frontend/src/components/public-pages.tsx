"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  ArrowUpDown,
  Calculator,
  CalendarDays,
  Camera,
  CarFront,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Eye,
  EyeOff,
  FileText,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  Search,
  Send,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { carHref, formatNumber, formatRupiah, type Car } from "@/lib/data";
import { articleHref, type Article } from "@/lib/articles";
import { apiFetch, VERIFIKASI_META_KEY, type VerifikasiMeta } from "@/lib/api";
import { showToast } from "@/lib/notify";
import {
  formatTanggal,
  type ApiProfilPenjualPublik,
  type ApiRingkasanUlasan,
  type ApiUlasan,
  type ApiWishlistItem,
} from "@/lib/api-types";
import type { Banner } from "@/lib/banners";
import { type DemoRole } from "@/lib/demo-accounts";
import { roleHomePath, useAuth } from "@/components/auth-provider";
import { BannerCarousel } from "@/components/banner-carousel";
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

const featuredBrands: { name: string; logo: string; wordmark?: string }[] = [
  { name: "BYD", logo: "/images/brands/byd-logo.png" },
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
];

const howItWorks = [
  {
    id: "cara-membeli",
    label: "Cara Membeli",
    steps: [
      {
        title: "Pilih mobil",
        description:
          "Temukan mobil seken impian dari katalog AUTONEX yang sudah melalui inspeksi.",
        icon: Search,
        href: "/mobil",
        linkLabel: "Cari mobil",
      },
      {
        title: "Ajukan penawaran",
        description:
          "Hubungi penjual atau ajukan penawaran langsung melalui halaman mobil.",
        icon: MessageCircle,
      },
      {
        title: "Inspeksi dan test drive",
        description:
          "Pelajari laporan inspeksi dan jadwalkan test drive sebelum memutuskan.",
        icon: ClipboardCheck,
      },
      {
        title: "Selesaikan transaksi",
        description:
          "Sepakati harga, selesaikan pembayaran, lalu mobil siap diambil.",
        icon: CarFront,
      },
    ],
  },
  {
    id: "cara-menjual",
    label: "Cara Menjual",
    steps: [
      {
        title: "Pasang iklan",
        description:
          "Unggah foto dan detail mobil Anda melalui formulir jual mobil AUTONEX.",
        icon: Camera,
        href: "/jual-mobil",
        linkLabel: "Jual mobil",
      },
      {
        title: "Inspeksi mobil",
        description:
          "Tim AUTONEX memeriksa kondisi mobil agar calon pembeli lebih yakin.",
        icon: ClipboardCheck,
      },
      {
        title: "Terima penawaran",
        description:
          "Kelola penawaran dari calon pembeli lewat dashboard penjual.",
        icon: MessageCircle,
      },
      {
        title: "Selesaikan transaksi",
        description:
          "Sepakati harga dan serahkan mobil setelah pembayaran diterima.",
        icon: FileText,
      },
    ],
  },
  {
    id: "cara-tukar-tambah",
    label: "Cara Tukar Tambah",
    steps: [
      {
        title: "Ajukan mobil lama",
        description:
          "Kirim detail mobil lama Anda untuk mendapatkan estimasi nilai tukar.",
        icon: RefreshCw,
        href: "/tukar-tambah",
        linkLabel: "Mulai tukar tambah",
      },
      {
        title: "Dapatkan penilaian",
        description:
          "Tim kami menghitung nilai mobil lama berdasarkan kondisi dan pasar.",
        icon: Calculator,
      },
      {
        title: "Pilih mobil pengganti",
        description:
          "Pilih mobil AUTONEX yang sesuai dengan kebutuhan dan anggaran Anda.",
        icon: CarFront,
      },
      {
        title: "Selesaikan selisih",
        description: "Bayar selisih harga dan mobil pengganti siap digunakan.",
        icon: Send,
      },
    ],
  },
];

export function HomePage({
  banners,
  cars,
  articles,
}: {
  banners: Banner[];
  cars: Car[];
  articles: Article[];
}) {
  const [activeGuide, setActiveGuide] = useState(howItWorks[0].id);
  const homeArticles = articles.slice(0, 3);

  return (
    <>
      <BannerCarousel banners={banners} />
      <section
        aria-labelledby="featured-brands-title"
        className="mx-auto max-w-7xl px-4 pt-8 pb-4 sm:px-6 lg:px-8 lg:pt-10 lg:pb-5"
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
            className="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap text-sm font-semibold text-accent-600 hover:text-accent-700"
          >
            Lihat Semua
          </Link>
        </div>
        <div className="grid grid-cols-3 gap-x-2 gap-y-3 sm:grid-cols-6 lg:gap-x-3 lg:gap-y-5">
          {featuredBrands.slice(0, 6).map((item) => (
            <Link
              key={item.name}
              href={`/mobil?merk=${encodeURIComponent(item.name)}`}
              aria-label={`Lihat mobil merek ${item.name}`}
              className="group flex min-w-0 flex-col items-center gap-1.5 text-center sm:gap-2"
            >
              <span className="grid h-16 w-full place-items-center rounded-lg border border-silver bg-white p-2 transition-colors group-hover:border-accent-300 group-focus-visible:outline-2 group-focus-visible:outline-accent-500 sm:h-20 sm:rounded-xl sm:p-3">
                {item.logo ? (
                  <Image
                    src={item.logo}
                    alt=""
                    width={160}
                    height={64}
                    sizes="160px"
                    className="h-6 w-16 object-contain sm:h-8 sm:w-20 lg:h-10 lg:w-28"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="text-base font-black tracking-[0.18em] text-brand-900 sm:text-xl"
                  >
                    {item.wordmark}
                  </span>
                )}
              </span>
              <span className="text-xs font-medium text-brand-400 sm:text-sm">
                {item.name}
              </span>
            </Link>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 pt-6 pb-12 sm:px-6 lg:px-8 lg:pt-8 lg:pb-16">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold text-accent-600">
              Dari katalog aktif
            </p>
            <h2 className="mt-1 text-2xl font-bold text-brand-600 sm:text-3xl">
              Rekomendasi Mobil Second
            </h2>
          </div>
          <Link
            href="/mobil"
            className="inline-flex min-h-11 items-center text-sm font-semibold text-accent-600 hover:text-accent-700"
          >
            Lihat semua mobil
          </Link>
        </div>
        {cars.length === 0 ? (
          <EmptyState
            title="Belum ada mobil aktif."
            description="Buka katalog untuk melihat mobil yang tersedia."
            href="/mobil"
            action="Buka Katalog"
          />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
            {cars.map((car) => (
              <CarCard key={car.slug} car={car} />
            ))}
          </div>
        )}
      </section>
      <section
        aria-labelledby="how-it-works-title"
        className="border-t border-silver bg-snow"
      >
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-accent-600">
                Mudah dan transparan
              </p>
              <h2
                id="how-it-works-title"
                className="mt-1 text-2xl font-bold text-brand-600 sm:text-3xl"
              >
                Cara Jual &amp; Beli Mobil
              </h2>
            </div>
            <p className="max-w-md text-sm text-brand-400">
              Empat langkah sederhana untuk membeli, menjual, atau menukar
              tambah mobil Anda di AUTONEX.
            </p>
          </div>
          <div className="short-viewport-top-0 sticky top-[124px] z-20 -mx-4 bg-snow px-4 sm:-mx-6 sm:px-6 lg:top-[116px] lg:-mx-8 lg:px-8">
            <div
              role="tablist"
              aria-label="Panduan cara jual beli mobil"
              className="flex gap-1 overflow-x-auto border-b border-silver pb-px [scrollbar-width:none] sm:gap-2 [&::-webkit-scrollbar]:hidden"
            >
              {howItWorks.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  id={`how-tab-${item.id}`}
                  aria-selected={activeGuide === item.id}
                  aria-controls={`how-panel-${item.id}`}
                  onClick={() => setActiveGuide(item.id)}
                  className={`min-h-11 shrink-0 rounded-t-lg border-b-2 px-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500 sm:px-4 ${
                    activeGuide === item.id
                      ? "border-accent-500 text-accent-600"
                      : "border-transparent text-brand-400 hover:text-brand-600"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
          {howItWorks.map((item) => (
            <div
              key={item.id}
              role="tabpanel"
              id={`how-panel-${item.id}`}
              aria-labelledby={`how-tab-${item.id}`}
              hidden={activeGuide !== item.id}
              className="mt-6"
            >
              <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
                {item.steps.map((step, index) => {
                  const Icon = step.icon;
                  return (
                    <article
                      key={step.title}
                      className="motion-card flex h-full flex-col rounded-2xl border border-silver bg-white p-4 shadow-card sm:p-5"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="grid h-10 w-10 place-items-center rounded-full bg-accent-50 text-accent-600">
                          <Icon size={20} aria-hidden="true" />
                        </span>
                        <span
                          aria-hidden="true"
                          className="text-2xl font-bold text-brand-100"
                        >
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </div>
                      <h4 className="mt-4 text-base font-semibold text-brand-600">
                        {step.title}
                      </h4>
                      <p className="mt-1 text-sm leading-relaxed text-brand-400">
                        {step.description}
                      </p>
                      {step.href && step.linkLabel ? (
                        <Link
                          href={step.href}
                          className="mt-auto inline-flex min-h-11 items-center gap-1 pt-3 text-sm font-semibold text-accent-600 hover:text-accent-700"
                        >
                          {step.linkLabel}
                          <ChevronRight size={16} aria-hidden="true" />
                        </Link>
                      ) : null}
                    </article>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
      {homeArticles.length ? (
        <section
          aria-labelledby="articles-title"
          className="border-t border-silver bg-white"
        >
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-accent-600">
                  Artikel &amp; Panduan
                </p>
                <h2
                  id="articles-title"
                  className="mt-1 text-2xl font-bold text-brand-600 sm:text-3xl"
                >
                  Artikel &amp; Panduan Otomotif
                </h2>
              </div>
              <div className="flex flex-col gap-1 sm:items-end">
                <p className="max-w-md text-sm text-brand-400">
                  Tips, panduan, dan wawasan seputar jual beli mobil untuk
                  membantu keputusan Anda.
                </p>
                <Link
                  href="/artikel"
                  className="inline-flex min-h-11 shrink-0 items-center text-sm font-semibold text-accent-600 hover:text-accent-700"
                >
                  Lihat semua artikel
                  <ChevronRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3 sm:gap-5">
              {homeArticles.map((article) => (
                <Link
                  key={article.slug}
                  href={articleHref(article.slug)}
                  className="motion-card group flex h-full flex-col overflow-hidden rounded-2xl border border-silver bg-white shadow-card hover:border-accent-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500"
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
                    <h3 className="line-clamp-2 text-base font-semibold text-brand-600 transition-colors group-hover:text-accent-600 sm:text-lg">
                      {article.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-brand-400">
                      {article.excerpt}
                    </p>
                    <span className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-4 text-xs text-brand-400">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays size={14} aria-hidden="true" />
                        {article.date}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock size={14} aria-hidden="true" />
                        {article.readTime}
                      </span>
                    </span>
                    <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-accent-600">
                      Baca artikel
                      <ChevronRight size={16} aria-hidden="true" />
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}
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
const sortOptions = [
  { value: "direkomendasikan", label: "Direkomendasikan" },
  { value: "terbaru", label: "Mobil Terbaru" },
  { value: "harga-rendah", label: "Harga: Rendah ke Tinggi" },
  { value: "harga-tinggi", label: "Harga: Tinggi ke Rendah" },
  { value: "jarak-rendah", label: "Jarak Tempuh: Rendah ke Tinggi" },
  { value: "jarak-tinggi", label: "Jarak Tempuh: Tinggi ke Rendah" },
  { value: "tahun-baru", label: "Tahun: Baru ke Lama" },
  { value: "tahun-lama", label: "Tahun: Lama ke Baru" },
  { value: "cicilan-rendah", label: "Cicilan: Rendah ke Tinggi" },
  { value: "cicilan-tinggi", label: "Cicilan: Tinggi ke Rendah" },
] as const;
type SortValue = (typeof sortOptions)[number]["value"];
const MOBIL_PER_HALAMAN = 8;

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

function CatalogPagination({
  halaman,
  totalHalaman,
  totalItem,
  onPilih,
}: {
  halaman: number;
  totalHalaman: number;
  totalItem: number;
  onPilih: (halaman: number) => void;
}) {
  if (totalHalaman <= 1) return null;
  const mulai = (halaman - 1) * MOBIL_PER_HALAMAN + 1;
  const selesai = Math.min(totalItem, halaman * MOBIL_PER_HALAMAN);
  const tombolDasar =
    "inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-sm font-semibold text-brand-600 transition-colors hover:bg-brand-50 disabled:cursor-not-allowed disabled:text-brand-300 disabled:hover:bg-transparent";

  return (
    <nav
      aria-label="Navigasi halaman katalog"
      className="mt-6 flex flex-col items-center justify-between gap-3 rounded-2xl border border-silver bg-white px-4 py-3 sm:flex-row"
    >
      <div className="flex flex-wrap items-center justify-center gap-1">
        <button
          type="button"
          onClick={() => onPilih(halaman - 1)}
          disabled={halaman === 1}
          className={tombolDasar}
        >
          <ChevronLeft size={16} aria-hidden="true" />
          Sebelumnya
        </button>
        <ul className="flex flex-wrap items-center justify-center gap-1">
          {pageWindow(halaman, totalHalaman).map((item, index) =>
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
                  onClick={() => onPilih(item)}
                  aria-label={`Halaman ${item}`}
                  aria-current={item === halaman ? "page" : undefined}
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
                    item === halaman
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
          onClick={() => onPilih(halaman + 1)}
          disabled={halaman === totalHalaman}
          className={tombolDasar}
        >
          Berikutnya
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>
      <p className="text-xs text-brand-400 sm:text-sm">
        Menampilkan {mulai}–{selesai} dari {totalItem} mobil
      </p>
    </nav>
  );
}

export function CatalogPage({
  initial = {},
  cars,
  brands,
}: {
  initial?: CatalogFilters;
  cars: Car[];
  brands: string[];
}) {
  const router = useRouter();
  const initialKey = JSON.stringify({
    query: initial.query ?? "",
    city: initial.city ?? "",
    transmission: initial.transmission ?? "",
    yearFrom: initial.yearFrom ?? "",
    yearTo: initial.yearTo ?? "",
    brands: initial.brands ?? [],
  });
  const [prevInitialKey, setPrevInitialKey] = useState(initialKey);
  const [query, setQuery] = useState(initial.query ?? "");
  const [city, setCity] = useState(initial.city ?? "");
  const [transmission, setTransmission] = useState(initial.transmission ?? "");
  const [yearFrom, setYearFrom] = useState(initial.yearFrom ?? "");
  const [yearTo, setYearTo] = useState(initial.yearTo ?? "");
  const [selectedBrands, setSelectedBrands] = useState<string[]>(
    initial.brands ?? [],
  );
  const [applied, setApplied] = useState(initial);
  const [filterOpen, setFilterOpen] = useState(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [sortBy, setSortBy] = useState<SortValue>("direkomendasikan");
  const [sortOpen, setSortOpen] = useState(false);
  const [halaman, setHalaman] = useState(1);
  if (prevInitialKey !== initialKey) {
    setPrevInitialKey(initialKey);
    setQuery(initial.query ?? "");
    setCity(initial.city ?? "");
    setTransmission(initial.transmission ?? "");
    setYearFrom(initial.yearFrom ?? "");
    setYearTo(initial.yearTo ?? "");
    setSelectedBrands(initial.brands ?? []);
    setApplied(initial);
    setHalaman(1);
  }
  const hasilRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!mobileFilterOpen && !sortOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileFilterOpen, sortOpen]);
  const filterBrands = [
    ...new Set([...brands, ...(initial.brands ?? [])]),
  ].sort((left, right) => left.localeCompare(right, "id"));
  const filterCities = [
    ...new Set([
      ...cars.map((car) => car.city),
      ...(initial.city ? [initial.city] : []),
    ]),
  ].sort((left, right) => left.localeCompare(right, "id"));
  const invalidYears =
    yearFrom !== "" && yearTo !== "" && Number(yearFrom) > Number(yearTo);
  const filtered = useMemo(() => {
    const result = cars.filter(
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
    );
    const comparators: Record<SortValue, (left: Car, right: Car) => number> = {
      direkomendasikan: () => 0,
      terbaru: (left, right) => right.year - left.year,
      "harga-rendah": (left, right) => left.price - right.price,
      "harga-tinggi": (left, right) => right.price - left.price,
      "jarak-rendah": (left, right) => left.mileage - right.mileage,
      "jarak-tinggi": (left, right) => right.mileage - left.mileage,
      "tahun-baru": (left, right) => right.year - left.year,
      "tahun-lama": (left, right) => left.year - right.year,
      "cicilan-rendah": (left, right) => left.price - right.price,
      "cicilan-tinggi": (left, right) => right.price - left.price,
    };
    return [...result].sort(comparators[sortBy]);
  }, [applied, sortBy, cars]);
  const totalHalaman = Math.max(
    1,
    Math.ceil(filtered.length / MOBIL_PER_HALAMAN),
  );
  const halamanAktif = Math.min(halaman, totalHalaman);
  const mobilTampil = filtered.slice(
    (halamanAktif - 1) * MOBIL_PER_HALAMAN,
    halamanAktif * MOBIL_PER_HALAMAN,
  );
  function pindahHalaman(target: number) {
    setHalaman(Math.min(Math.max(1, target), totalHalaman));
    hasilRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (invalidYears) return false;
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
    setHalaman(1);
    return true;
  }
  function renderFilterForm(
    onSubmit: (event: FormEvent<HTMLFormElement>) => void,
    onDone?: () => void,
  ) {
    return (
      <form className="grid gap-4" onSubmit={onSubmit}>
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
            setHalaman(1);
            router.replace("/mobil", { scroll: false });
            onDone?.();
          }}
        >
          Hapus Filter
        </Button>
      </form>
    );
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
        <Card className="hidden h-fit lg:block">
          <button
            type="button"
            onClick={() => setFilterOpen((open) => !open)}
            aria-expanded={filterOpen}
            aria-controls="catalog-filter-body"
            className="flex min-h-11 w-full items-center justify-between gap-2 text-left"
          >
            <span className="flex items-center gap-2">
              <SlidersHorizontal size={18} aria-hidden="true" />
              <span className="font-semibold text-brand-600">Filter mobil</span>
            </span>
            <ChevronDown
              size={20}
              aria-hidden="true"
              className={`shrink-0 text-brand-400 transition-transform ${filterOpen ? "rotate-180" : ""}`}
            />
          </button>
          <div
            id="catalog-filter-body"
            className={filterOpen ? "mt-5" : "mt-5 hidden"}
          >
            {renderFilterForm(applyFilters)}
          </div>
        </Card>
        <section
          aria-live="polite"
          ref={hasilRef}
          className="short-viewport-scroll-mt scroll-mt-32"
        >
          <div className="mb-4 grid grid-cols-2 gap-3 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-silver bg-white px-3 text-sm font-semibold text-brand-600"
            >
              <SlidersHorizontal size={18} aria-hidden="true" />
              Filter mobil
            </button>
            <button
              type="button"
              onClick={() => setSortOpen(true)}
              aria-haspopup="dialog"
              className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-silver bg-white px-3 text-sm font-semibold text-brand-600"
            >
              <ArrowUpDown size={18} aria-hidden="true" />
              Sort
            </button>
          </div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-brand-400">
              {filtered.length} mobil ditemukan
            </p>
            <label className="hidden items-center gap-2 text-sm text-brand-400 lg:flex">
              <span>Urutkan</span>
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(event) => {
                    setSortBy(event.target.value as SortValue);
                    setHalaman(1);
                  }}
                  className="min-h-11 appearance-none rounded-xl border border-silver bg-white pl-3 pr-10 text-sm font-medium text-brand-600 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100"
                >
                  {sortOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={16}
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-brand-400"
                />
              </div>
            </label>
          </div>
          {filtered.length === 0 ? (
            <EmptyState
              title="Belum ada mobil yang cocok dengan filter ini."
              description="Coba ubah merk atau rentang tahun."
            />
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-5">
              {mobilTampil.map((car) => (
                <CarCard key={car.slug} car={car} />
              ))}
            </div>
          )}
          <CatalogPagination
            halaman={halamanAktif}
            totalHalaman={totalHalaman}
            totalItem={filtered.length}
            onPilih={pindahHalaman}
          />
        </section>
      </div>
      {mobileFilterOpen ? (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-white lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filter mobil"
        >
          <div className="flex items-center justify-between gap-2 border-b border-silver px-4 py-3">
            <h2 className="text-base font-semibold text-brand-600">
              Filter mobil
            </h2>
            <button
              type="button"
              onClick={() => setMobileFilterOpen(false)}
              aria-label="Tutup filter"
              className="flex h-11 w-11 items-center justify-center rounded-full text-brand-600 hover:bg-brand-50"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-4 py-5">
            {renderFilterForm(
              (event) => {
                if (applyFilters(event)) setMobileFilterOpen(false);
              },
              () => setMobileFilterOpen(false),
            )}
          </div>
        </div>
      ) : null}
      {sortOpen ? (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-white lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Sort By"
        >
          <div className="flex items-center justify-between gap-2 border-b border-silver px-4 py-3">
            <h2 className="text-base font-semibold text-brand-600">Sort By</h2>
            <button
              type="button"
              onClick={() => setSortOpen(false)}
              aria-label="Tutup sort"
              className="flex h-11 w-11 items-center justify-center rounded-full text-brand-600 hover:bg-brand-50"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto py-2">
            {sortOptions.map((option) => (
              <label
                key={option.value}
                className="flex min-h-12 cursor-pointer items-center gap-3 px-4 text-sm text-brand-600"
              >
                <input
                  type="radio"
                  name="catalog-sort"
                  className="h-4 w-4 accent-accent-500"
                  checked={sortBy === option.value}
                  onChange={() => {
                    setSortBy(option.value);
                    setHalaman(1);
                    setSortOpen(false);
                  }}
                />
                {option.label}
              </label>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

const COMPARE_MAX = 4;
const COMPARE_KEYS = ["a", "b", "c", "d"] as const;

export function ComparePage({
  cars = [],
  unavailable = false,
  options = [],
}: {
  cars?: Car[];
  unavailable?: boolean;
  options?: Car[];
}) {
  const router = useRouter();
  const selectedSlugs = useMemo(
    () => COMPARE_KEYS.map((_, index) => cars[index]?.slug ?? ""),
    [cars],
  );
  const [slugs, setSlugs] = useState<string[]>(selectedSlugs);
  function setSlugAt(index: number, value: string) {
    setSlugs((current) => {
      const next = [...current];
      next[index] = value;
      return next;
    });
  }
  function updateCompare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    slugs.slice(0, COMPARE_MAX).forEach((slug, index) => {
      if (slug) params.set(COMPARE_KEYS[index], slug);
    });
    const query = params.toString();
    router.push(query ? `/bandingkan?${query}` : "/bandingkan");
  }
  if (unavailable || !cars.length)
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <PageTitle
          title="Perbandingan Mobil"
          description="Iklan tidak tersedia."
        />
        <EmptyState
          title="Iklan tidak tersedia."
          description="Pilih hingga empat mobil dari katalog untuk membandingkan detailnya."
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
      value: (car: Car) =>
        car.inspection
          ? `${car.inspection.engine} ${car.inspection.body}`
          : "Belum ada laporan inspeksi.",
    },
  ];
  const gridClass =
    cars.length <= 2
      ? "grid gap-4 md:grid-cols-2"
      : cars.length === 3
        ? "grid gap-4 sm:grid-cols-3"
        : "grid gap-4 sm:grid-cols-2 lg:grid-cols-4";
  const selectLabels = [
    "Mobil pertama",
    "Mobil kedua",
    "Mobil ketiga (opsional)",
    "Mobil keempat (opsional)",
  ];
  const tableMinWidth = Math.max(600, 140 + cars.length * 180);
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <PageTitle
        title="Perbandingan Mobil"
        description="Bandingkan hingga empat mobil: harga, spesifikasi, dan ringkasan inspeksi."
      />
      <Card className="mb-6">
        <form
          onSubmit={updateCompare}
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {COMPARE_KEYS.map((key, index) => (
            <Select
              key={key}
              label={selectLabels[index]}
              value={slugs[index] ?? ""}
              onChange={(event) => setSlugAt(index, event.target.value)}
            >
              {index >= 2 ? <option value="">— Tidak dipilih —</option> : null}
              {options.map((car) => (
                <option value={car.slug} key={car.slug}>
                  {car.brand} {car.model} {car.year}
                </option>
              ))}
            </Select>
          ))}
          <Button className="sm:col-span-2 lg:col-span-4" type="submit">
            Bandingkan Mobil
          </Button>
        </form>
      </Card>
      <div className={gridClass}>
        {cars.map((car, index) => (
          <Card key={`${car.slug}-${index}`}>
            <CarArtwork
              name={`${car.brand} ${car.model} ${car.year}`}
              src={car.image}
              objectPosition={car.imagePosition}
              alt={`${car.brand} ${car.model} ${car.year} tampak depan`}
              className="rounded-xl"
            />
            <h2 className="mt-4 text-base font-bold leading-snug text-brand-600">
              {car.brand} {car.model} {car.year}
            </h2>
          </Card>
        ))}
      </div>
      <div className="mt-4 overflow-x-auto rounded-2xl border border-silver bg-white">
        <table
          className="w-full min-w-[600px] border-collapse text-left text-sm"
          style={{ minWidth: tableMinWidth }}
        >
          <thead className="bg-brand-50 text-brand-600">
            <tr>
              <th className="p-4">Informasi</th>
              {cars.map((car, index) => (
                <th className="p-4" key={`${car.slug}-${index}`}>
                  {car.brand} {car.model}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-t border-silver">
                <th className="p-4 font-semibold text-brand-600">
                  {row.label}
                </th>
                {cars.map((car, index) => (
                  <td
                    className="p-4 text-brand-400"
                    key={`${car.slug}-${index}`}
                  >
                    {row.value(car)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function SellerPublicPage({
  penjual,
  mobil,
  ulasan,
  ringkasan,
}: {
  penjual: ApiProfilPenjualPublik["penjual"];
  mobil: ApiProfilPenjualPublik["mobil"];
  ulasan: ApiUlasan[];
  ringkasan: ApiRingkasanUlasan["ringkasan"] | null;
}) {
  const listed: Car[] = mobil.map((item) => ({
    id: item.id,
    slug: item.slug,
    brand: item.merk.nama,
    model: item.model,
    year: item.tahun,
    image: item.foto[0]?.url,
    transmission: item.transmisi === "MATIC" ? "Matic" : "Manual",
    price: item.harga,
    mileage: item.kilometer,
    city: item.kota,
    sellerId: penjual.id,
    seller: penjual.namaToko,
    description: "",
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <PageTitle
        title={penjual.namaToko}
        description={`Penjual terverifikasi di ${penjual.kota}.`}
      />
      <div className="grid gap-5 lg:grid-cols-[0.75fr_1.25fr]">
        <Card className="h-fit">
          <h2 className="text-lg font-semibold text-brand-600">
            Informasi Penjual
          </h2>
          <p className="mt-3 flex items-center gap-2 text-sm text-brand-400">
            <MapPin size={16} aria-hidden="true" />
            {penjual.kota}
          </p>
          <p className="mt-2 flex items-center gap-2 text-sm text-brand-400">
            <Phone size={16} aria-hidden="true" />
            {penjual.nomorTelepon}
          </p>
          {ringkasan && ringkasan.jumlah > 0 ? (
            <p className="mt-3 text-sm font-semibold text-brand-600">
              Rating {ringkasan.rataRata.toFixed(1)} dari {ringkasan.jumlah}{" "}
              ulasan
            </p>
          ) : null}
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
            <h2 className="mb-4 text-xl font-bold text-brand-600">
              Ulasan{ringkasan ? ` (${ringkasan.jumlah})` : ""}
            </h2>
            {ulasan.length ? (
              <div className="grid gap-3">
                {ulasan.map((item) => (
                  <Card key={item.id} className="!p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-brand-600">
                        {item.namaPembeli}
                      </p>
                      <Badge tone="blue">Rating {item.rating}/5</Badge>
                    </div>
                    <p className="mt-1 text-xs text-brand-400">
                      <Link
                        href={carHref(item.mobil.slug)}
                        className="hover:text-accent-600"
                      >
                        {item.mobil.merk} {item.mobil.model} {item.mobil.tahun}
                      </Link>{" "}
                      · {formatTanggal(item.createdAt)}
                    </p>
                    {item.komentar ? (
                      <p className="mt-2 text-sm text-brand-600">
                        {item.komentar}
                      </p>
                    ) : null}
                  </Card>
                ))}
              </div>
            ) : (
              <EmptyState
                title="Belum ada ulasan."
                description="Ulasan tampil setelah pembeli menyelesaikan transaksi yang memenuhi syarat."
              />
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

const formatRupiahDigits = (digits: string) =>
  digits ? new Intl.NumberFormat("id-ID").format(Number(digits)) : "";
function caretAfterDigits(formatted: string, digitCount: number) {
  if (digitCount <= 0) return 0;
  let seen = 0;
  for (let index = 0; index < formatted.length; index += 1) {
    if (/\d/.test(formatted[index])) {
      seen += 1;
      if (seen === digitCount) return index + 1;
    }
  }
  return formatted.length;
}
function RupiahInput({
  id,
  label,
  value,
  onValueChange,
  placeholder,
  error,
  hint,
  maxDigits = 15,
  prefix = "Rp",
}: {
  id?: string;
  label: string;
  value: string;
  onValueChange: (digits: string) => void;
  placeholder?: string;
  error?: string;
  hint?: string;
  maxDigits?: number;
  prefix?: string;
}) {
  return (
    <Input
      id={id}
      label={label}
      prefix={prefix}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      placeholder={placeholder}
      value={formatRupiahDigits(value)}
      error={error}
      hint={hint}
      onChange={(event) => {
        const element = event.currentTarget;
        const raw = element.value;
        const caret = element.selectionStart ?? raw.length;
        const digitsBefore = raw.slice(0, caret).replace(/\D/g, "").length;
        const digits = raw
          .replace(/\D/g, "")
          .replace(/^0+(?=\d)/, "")
          .slice(0, maxDigits);
        const nextDisplay = formatRupiahDigits(digits);
        element.value = nextDisplay;
        const position = caretAfterDigits(
          nextDisplay,
          Math.min(digitsBefore, digits.length),
        );
        element.setSelectionRange(position, position);
        onValueChange(digits);
      }}
    />
  );
}

export function InstallmentSimulator({
  initialPrice = 0,
  wide = false,
}: {
  initialPrice?: number;
  wide?: boolean;
}) {
  const [loanPrice, setLoanPrice] = useState(
    initialPrice > 0 ? String(Math.round(initialPrice)) : "",
  );
  const [downPayment, setDownPayment] = useState("0");
  const [term, setTerm] = useState("36");
  const [rate, setRate] = useState("8");
  const loanPriceValue = Number(loanPrice || "0");
  const downPaymentValue = Number(downPayment || "0");
  const termValue = Number(term || "0");
  const rateValue = Number(rate || "0");
  const principal = loanPriceValue - downPaymentValue;
  const validLoan =
    loanPriceValue > 0 &&
    downPaymentValue >= 0 &&
    downPaymentValue < loanPriceValue &&
    [24, 36, 48, 60].includes(termValue) &&
    rateValue >= 0 &&
    rateValue <= 30;
  const loan = Math.round(
    (principal + (principal * (rateValue / 100) * termValue) / 12) / termValue,
  );
  const totalPayment = Math.round(
    loanPriceValue + (principal * (rateValue / 100) * termValue) / 12,
  );
  const tenorPlans = [24, 36, 48, 60].map((months) => {
    const monthly = Math.round(
      (principal + (principal * (rateValue / 100) * months) / 12) / months,
    );
    return { months, monthly, tdp: downPaymentValue + monthly };
  });
  const formFields = (
    <div
      className={`grid gap-4 ${
        wide ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-2"
      }`}
    >
      <RupiahInput
        label="Harga mobil"
        placeholder="Contoh: 250.000.000"
        value={loanPrice}
        onValueChange={setLoanPrice}
        error={
          loanPrice.trim() !== "" && loanPriceValue <= 0
            ? "Harga mobil harus lebih dari 0."
            : undefined
        }
      />
      <RupiahInput
        label="Uang muka (DP)"
        value={downPayment}
        onValueChange={setDownPayment}
        error={
          loanPriceValue > 0 &&
          downPayment.trim() !== "" &&
          (downPaymentValue < 0 || downPaymentValue >= loanPriceValue)
            ? "DP harus lebih kecil dari harga mobil."
            : undefined
        }
      />
      <div className="grid content-start gap-1.5">
        <Select
          label="Tenor (bulan)"
          value={term}
          onChange={(event) => setTerm(event.target.value)}
        >
          {[24, 36, 48, 60].map((months) => (
            <option value={String(months)} key={months}>
              {months} bulan
            </option>
          ))}
        </Select>
        <span className="text-xs font-normal text-brand-400">
          24, 36, 48, atau 60 bulan
        </span>
      </div>
      <Input
        label="Bunga per tahun (%)"
        type="number"
        inputMode="decimal"
        min={0}
        max={30}
        step={0.1}
        value={rate}
        onChange={(event) => setRate(event.target.value)}
        hint="Umumnya 6 sampai 12 persen"
        error={
          rate.trim() !== "" && (rateValue < 0 || rateValue > 30)
            ? "Bunga harus 0 sampai 30 persen."
            : undefined
        }
      />
    </div>
  );
  const monthlyCard = (
    <div className="rounded-xl bg-brand-50 p-4">
      <p className="text-sm text-brand-400">Perkiraan cicilan per bulan</p>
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
  );
  const startCard = validLoan ? (
    <div className="rounded-xl bg-brand-50 p-4">
      <p className="text-sm text-brand-400">Cicilan per bulan mulai dari</p>
      <p className="mt-1 text-2xl font-bold text-brand-600">
        {formatRupiah(tenorPlans[tenorPlans.length - 1].monthly)}
      </p>
      <dl className="mt-3 grid gap-2 rounded-lg bg-white p-3 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <dt className="text-brand-400">Total DP (TDP)</dt>
          <dd className="font-semibold text-brand-600">
            {formatRupiah(tenorPlans[tenorPlans.length - 1].tdp)}
          </dd>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <dt className="text-brand-400">Pokok dibiayai</dt>
          <dd className="font-semibold text-brand-600">
            {formatRupiah(principal)}
          </dd>
        </div>
      </dl>
    </div>
  ) : null;
  const tenorCard = validLoan ? (
    <div>
      <h3 className="text-base font-bold text-brand-600">
        Informasi masa tenor dan cicilan Anda
      </h3>
      <div
        className={`mt-3 grid gap-3 ${
          wide ? "sm:grid-cols-2 lg:grid-cols-4" : ""
        }`}
      >
        {tenorPlans.map((plan) => (
          <div
            key={plan.months}
            className={`rounded-xl border p-3 ${
              plan.months === termValue
                ? "border-accent-400 bg-accent-50"
                : "border-silver bg-white"
            }`}
          >
            {wide ? (
              <div>
                <p className="text-sm font-bold text-brand-600">
                  {plan.months} Bulan
                </p>
                <dl className="mt-2 grid gap-1 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-brand-400">Cicilan</dt>
                    <dd className="font-semibold text-brand-600">
                      {formatRupiah(plan.monthly)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-brand-400">TDP</dt>
                    <dd className="font-semibold text-brand-600">
                      {formatRupiah(plan.tdp)}
                    </dd>
                  </div>
                </dl>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <p className="text-xs text-brand-400">Tenor</p>
                  <p className="mt-0.5 text-xs font-semibold text-brand-600 sm:text-sm">
                    {plan.months} Bulan
                  </p>
                </div>
                <div>
                  <p className="text-xs text-brand-400">TDP</p>
                  <p className="mt-0.5 text-xs font-semibold text-brand-600 sm:text-sm">
                    {formatRupiah(plan.tdp)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-brand-400">Cicilan per Bln</p>
                  <p className="mt-0.5 text-xs font-semibold text-brand-600 sm:text-sm">
                    {formatRupiah(plan.monthly)}
                  </p>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-brand-400">
        TDP = DP + cicilan pertama. Angka bersifat simulasi dan tidak mengikat.
      </p>
    </div>
  ) : null;
  if (wide) {
    return (
      <>
        {formFields}
        <div className={`mt-5 grid gap-4 ${validLoan ? "lg:grid-cols-2" : ""}`}>
          {monthlyCard}
          {startCard}
        </div>
        {tenorCard ? <div className="mt-5">{tenorCard}</div> : null}
      </>
    );
  }
  return (
    <>
      {formFields}
      <div className="mt-5">{monthlyCard}</div>
      {startCard ? <div className="mt-5">{startCard}</div> : null}
      {tenorCard ? <div className="mt-5">{tenorCard}</div> : null}
    </>
  );
}

export function InstallmentSimulatorPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <PageTitle
        title="Simulasi Cicilan"
        description="Hitung perkiraan cicilan bulanan mobil seken. Isi harga mobil, uang muka, tenor, dan bunga, lalu lihat hasilnya langsung."
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card>
          <h2 className="text-2xl font-bold text-brand-600">Hitung cicilan</h2>
          <p className="mt-1 text-sm text-brand-400">
            Perkiraan bunga flat per tahun. Hasil tidak disimpan.
          </p>
          <div className="mt-5">
            <InstallmentSimulator />
          </div>
        </Card>
        <aside className="grid content-start gap-4">
          <Card>
            <h2 className="text-lg font-bold text-brand-600">Cara pakai</h2>
            <ol className="mt-3 grid gap-3 text-sm text-brand-400">
              <li>
                <span className="font-semibold text-brand-600">1.</span> Isi
                harga mobil sesuai iklan.
              </li>
              <li>
                <span className="font-semibold text-brand-600">2.</span> Isi
                uang muka (DP) yang akan dibayar di awal.
              </li>
              <li>
                <span className="font-semibold text-brand-600">3.</span> Pilih
                tenor, yaitu lama cicilan dalam bulan.
              </li>
              <li>
                <span className="font-semibold text-brand-600">4.</span> Isi
                bunga per tahun dari leasing, lalu lihat hasilnya.
              </li>
            </ol>
          </Card>
          <Card>
            <p className="text-sm text-brand-400">
              Angka ini hanya perkiraan. Nilai akhir tetap mengikuti perhitungan
              lembaga leasing.
            </p>
            <Link
              className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-accent-600 hover:text-accent-700"
              href="/mobil"
            >
              Cari mobil untuk dihitung
            </Link>
          </Card>
        </aside>
      </div>
    </div>
  );
}

export function CarDetailPage({
  car,
  compareSlug,
}: {
  car?: Car;
  compareSlug?: string;
}) {
  const router = useRouter();
  const { account } = useAuth();
  const [photo, setPhoto] = useState(0);
  const [notice, setNotice] = useState("");
  const [noticeTone, setNoticeTone] = useState<"info" | "error">("info");
  const [wishlistState, setWishlistState] = useState<{
    carId: string;
    found: boolean;
  } | null>(null);
  const [wishlistBusy, setWishlistBusy] = useState(false);
  const [chatBusy, setChatBusy] = useState(false);
  const [offer, setOffer] = useState("");
  const [offerBusy, setOfferBusy] = useState(false);
  const [offerNotice, setOfferNotice] = useState<{
    tone: "info" | "error";
    text: string;
  } | null>(null);
  const [driveName, setDriveName] = useState("");
  const [testDate, setTestDate] = useState("");
  const [testTime, setTestTime] = useState("10:00");
  const [phone, setPhone] = useState("");
  const [driveNote, setDriveNote] = useState("");
  const [driveBusy, setDriveBusy] = useState(false);
  const [driveNotice, setDriveNotice] = useState<{
    tone: "info" | "error";
    text: string;
  } | null>(null);
  const inWishlist = Boolean(
    car?.id &&
    account?.role === "BUYER" &&
    wishlistState?.carId === car.id &&
    wishlistState.found,
  );
  const driveNameValue = driveName || account?.name || "";

  useEffect(() => {
    const carId = car?.id;
    if (!carId || account?.role !== "BUYER") return;
    let active = true;
    apiFetch<{ wishlist: ApiWishlistItem[] }>("/api/wishlist")
      .then((data) => {
        if (!active) return;
        const found = (data.wishlist ?? []).some(
          (item) => item.mobilId === carId,
        );
        setWishlistState({ carId, found });
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, [car?.id, account?.role]);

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

  const photos = car.photos?.length
    ? car.photos
    : car.image
      ? [{ id: "main", url: car.image }]
      : [];
  const activePhoto = photos[photo] ?? photos[0];

  function ensureBuyerRole(actionLabel: string): boolean {
    if (!account) {
      setNoticeTone("info");
      setNotice(`Masuk dengan Google untuk ${actionLabel}.`);
      void showToast(
        "info",
        `Silakan masuk terlebih dahulu untuk ${actionLabel}.`,
      );
      router.push("/masuk");
      return false;
    }
    if (account.role !== "BUYER") {
      setNoticeTone("error");
      setNotice(`Fitur ${actionLabel} hanya tersedia untuk akun Pembeli.`);
      void showToast(
        "warning",
        `Fitur ${actionLabel} hanya tersedia untuk akun Pembeli.`,
      );
      return false;
    }
    return true;
  }

  async function startChat() {
    if (!car || !ensureBuyerRole("menghubungi penjual")) return;
    setChatBusy(true);
    setNotice("");
    try {
      const data = await apiFetch<{ percakapan: { id: string } }>(
        "/api/percakapan",
        {
          method: "POST",
          body: JSON.stringify({ mobilId: car.id }),
        },
      );
      router.push(`/chat/${encodeURIComponent(data.percakapan.id)}`);
    } catch (caught) {
      setNoticeTone("error");
      setNotice(
        caught instanceof Error ? caught.message : "Gagal memulai percakapan.",
      );
      setChatBusy(false);
    }
  }

  async function toggleWishlist() {
    if (!car || !ensureBuyerRole("menyimpan ke wishlist")) return;
    setWishlistBusy(true);
    setNotice("");
    try {
      if (inWishlist) {
        await apiFetch(`/api/wishlist/${encodeURIComponent(car.id)}`, {
          method: "DELETE",
        });
        setWishlistState({ carId: car.id, found: false });
        void showToast("info", "Dihapus dari wishlist.");
      } else {
        await apiFetch("/api/wishlist", {
          method: "POST",
          body: JSON.stringify({ mobilId: car.id }),
        });
        setWishlistState({ carId: car.id, found: true });
        void showToast(
          "success",
          `${car.brand} ${car.model} ditambahkan ke wishlist.`,
        );
      }
    } catch (caught) {
      void showToast(
        "error",
        caught instanceof Error
          ? caught.message
          : "Gagal memperbarui wishlist.",
      );
    } finally {
      setWishlistBusy(false);
    }
  }

  async function submitOffer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!car) return;
    if (!account) {
      setOfferNotice({
        tone: "info",
        text: "Masuk dengan Google untuk mengajukan penawaran.",
      });
      return;
    }
    if (account.role !== "BUYER") {
      setOfferNotice({
        tone: "error",
        text: "Hanya akun Pembeli yang dapat mengajukan penawaran.",
      });
      return;
    }
    const nominal = Number(offer);
    if (!Number.isInteger(nominal) || nominal <= 0) {
      setOfferNotice({
        tone: "error",
        text: "Masukkan nominal penawaran dalam angka bulat lebih dari 0.",
      });
      return;
    }

    setOfferBusy(true);
    setOfferNotice(null);
    try {
      await apiFetch("/api/penawaran", {
        method: "POST",
        body: JSON.stringify({ mobilId: car.id, nominal }),
      });
      setOffer("");
      setOfferNotice({
        tone: "info",
        text: "Penawaran berhasil dikirim ke penjual. Pantau statusnya di Aktivitas.",
      });
    } catch (caught) {
      setOfferNotice({
        tone: "error",
        text:
          caught instanceof Error
            ? caught.message
            : "Gagal mengirim penawaran.",
      });
    } finally {
      setOfferBusy(false);
    }
  }

  async function submitDrive(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!car) return;
    if (!account) {
      setDriveNotice({
        tone: "info",
        text: "Masuk dengan Google untuk memesan test drive.",
      });
      return;
    }
    if (account.role !== "BUYER") {
      setDriveNotice({
        tone: "error",
        text: "Hanya akun Pembeli yang dapat memesan test drive.",
      });
      return;
    }
    const cleanedPhone = phone.replace(/\D/g, "");
    if (!driveNameValue.trim()) {
      setDriveNotice({ tone: "error", text: "Nama wajib diisi." });
      return;
    }
    if (!/^\d{10,15}$/.test(cleanedPhone)) {
      setDriveNotice({
        tone: "error",
        text: "Nomor telepon harus 10 sampai 15 digit angka.",
      });
      return;
    }
    if (!testDate || !testTime) {
      setDriveNotice({
        tone: "error",
        text: "Pilih tanggal dan jam test drive.",
      });
      return;
    }

    setDriveBusy(true);
    setDriveNotice(null);
    try {
      await apiFetch("/api/test-drive", {
        method: "POST",
        body: JSON.stringify({
          mobilId: car.id,
          nama: driveNameValue.trim(),
          nomorTelepon: cleanedPhone,
          tanggal: testDate,
          jam: testTime,
          catatan: driveNote.trim() || undefined,
        }),
      });
      setTestDate("");
      setDriveNote("");
      setDriveNotice({
        tone: "info",
        text: "Permintaan test drive berhasil dikirim ke penjual.",
      });
    } catch (caught) {
      setDriveNotice({
        tone: "error",
        text:
          caught instanceof Error
            ? caught.message
            : "Gagal mengirim permintaan test drive.",
      });
    } finally {
      setDriveBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
      <div className="mb-4 flex flex-wrap items-center gap-2 text-sm text-brand-400 sm:mb-5">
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
      <div className="grid gap-4 sm:gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:gap-8">
        <section>
          <div className="overflow-hidden rounded-2xl border border-silver bg-white">
            <CarArtwork
              name={`${car.brand} ${car.model} ${car.year}`}
              src={activePhoto?.url}
              objectPosition={car.imagePosition}
              alt={`${car.brand} ${car.model} ${car.year}, foto ${photo + 1}`}
              className="aspect-[16/10]"
            />
          </div>
          {photos.length > 1 ? (
            <div className="mt-3 flex items-center justify-between gap-3">
              <Button
                variant="secondary"
                aria-label="Foto sebelumnya"
                onClick={() =>
                  setPhoto((photo - 1 + photos.length) % photos.length)
                }
              >
                <ChevronLeft size={18} />
                <span className="sr-only">Foto sebelumnya</span>
              </Button>
              <p aria-live="polite" className="text-sm text-brand-400">
                Foto {photo + 1} dari {photos.length}
              </p>
              <Button
                variant="secondary"
                aria-label="Foto berikutnya"
                onClick={() => setPhoto((photo + 1) % photos.length)}
              >
                <ChevronRight size={18} />
                <span className="sr-only">Foto berikutnya</span>
              </Button>
            </div>
          ) : (
            <p className="mt-3 text-sm text-brand-400">
              {photos.length === 1 ? "Foto 1 dari 1" : "Belum ada foto"}
            </p>
          )}
        </section>
        <section>
          <div className="flex flex-wrap gap-2">
            <Badge>{car.transmission}</Badge>
            <Badge tone="blue">Tahun {car.year}</Badge>
          </div>
          <h1 className="mt-3 text-xl font-bold leading-snug text-brand-600 sm:mt-4 sm:text-3xl lg:text-4xl">
            {car.brand} {car.model} {car.year}
          </h1>
          <p className="mt-2 flex items-center gap-2 text-sm text-brand-400">
            <MapPin size={16} aria-hidden="true" />
            {car.city} · {formatNumber(car.mileage)} km
          </p>
          <p className="mt-3 text-2xl font-bold leading-tight text-brand-900 sm:mt-5 sm:text-3xl">
            {formatRupiah(car.price)}
          </p>
          <p className="mt-4 whitespace-pre-line text-brand-400">
            {car.description}
          </p>
          <div className="mt-6 grid grid-cols-2 gap-2 sm:gap-3">
            <div className="min-w-0">
              <Button
                className="w-full !px-2 text-xs sm:!px-4 sm:text-sm"
                loading={chatBusy}
                disabled={chatBusy}
                onClick={() => void startChat()}
              >
                Hubungi Penjual
              </Button>
              <p className="mt-1 text-[11px] leading-snug text-brand-400 sm:text-xs">
                {account
                  ? "Mulai percakapan langsung dengan penjual."
                  : "Masuk untuk memulai chat."}
              </p>
            </div>
            <div className="min-w-0">
              <Button
                className="w-full !px-2 text-xs sm:!px-4 sm:text-sm"
                variant="secondary"
                loading={wishlistBusy}
                disabled={wishlistBusy}
                onClick={() => void toggleWishlist()}
              >
                {inWishlist ? "Hapus dari Wishlist" : "Tambah ke Wishlist"}
              </Button>
              <p className="mt-1 text-[11px] leading-snug text-brand-400 sm:text-xs">
                {account
                  ? inWishlist
                    ? "Tersimpan di wishlist Anda."
                    : "Simpan mobil ini ke wishlist Anda."
                  : "Masuk untuk simpan mobil."}
              </p>
            </div>
          </div>
          <Link
            href={`/penjual/${car.sellerId}`}
            className="motion-card mt-6 block rounded-2xl border border-silver bg-white p-4 hover:border-accent-300"
          >
            <p className="text-xs text-brand-400">Penjual</p>
            <p className="mt-1 font-semibold text-brand-600">{car.seller}</p>
            <p className="mt-1 text-sm text-brand-400">Lihat profil penjual</p>
          </Link>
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
        </section>
      </div>
      <div className="mt-6 grid gap-6">
        <Card>
          <h2 className="text-2xl font-bold text-brand-600">
            Laporan Inspeksi
          </h2>
          <p className="mt-1 text-sm text-brand-400">
            Diisi oleh penjual, bukan pemeriksaan AUTONEX.
          </p>
          {car.inspection ? (
            <dl className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
                ["Tanggal inspeksi", formatTanggal(car.inspection.date)],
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
          ) : (
            <p className="mt-5 text-sm text-brand-400">
              Penjual belum menambahkan laporan inspeksi untuk mobil ini.
            </p>
          )}
        </Card>
        <Card>
          <h2 className="text-2xl font-bold text-brand-600">
            Simulasi Cicilan
          </h2>
          <p className="mt-1 text-sm text-brand-400">
            Perkiraan bunga flat per tahun. Hasil tidak disimpan.
          </p>
          <div className="mt-5">
            <InstallmentSimulator initialPrice={car.price} wide />
          </div>
        </Card>
        <Card>
          <h2 className="text-xl font-bold text-brand-600">Ajukan Penawaran</h2>
          <p className="mt-1 text-xs text-brand-400">
            {account
              ? "Tawar harga mobil langsung ke penjual."
              : "Masuk untuk mengajukan penawaran."}
          </p>
          <form
            className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end"
            onSubmit={(e) => void submitOffer(e)}
          >
            <RupiahInput
              label="Nominal penawaran"
              value={offer}
              onValueChange={setOffer}
              placeholder="Masukkan nominal rupiah"
              prefix="Rp."
            />
            <Button
              type="submit"
              loading={offerBusy}
              disabled={offerBusy}
              className="sm:px-8"
            >
              Ajukan Penawaran
            </Button>
          </form>
          {offerNotice ? (
            <p
              role="status"
              className={`mt-3 rounded-lg p-3 text-sm ${
                offerNotice.tone === "error"
                  ? "bg-amber-50 text-amber-800"
                  : "bg-accent-50 text-accent-800"
              }`}
            >
              {offerNotice.text}
            </p>
          ) : null}
        </Card>
        <Card>
          <h2 className="text-xl font-bold text-brand-600">Pesan Test Drive</h2>
          <p className="mt-1 text-xs text-brand-400">
            {account
              ? "Jadwalkan kunjungan dan test drive bersama penjual."
              : "Masuk untuk meminta test drive."}
          </p>
          <form
            className="mt-4 grid gap-4 sm:grid-cols-2"
            onSubmit={(e) => void submitDrive(e)}
          >
            <Input
              label="Nama lengkap"
              value={driveNameValue}
              onChange={(event) => setDriveName(event.target.value)}
              placeholder="Nama Anda"
              maxLength={100}
            />
            <Input
              label="Nomor telepon"
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="081234567890"
              hint="10 sampai 15 digit angka"
            />
            <Input
              label="Tanggal"
              type="date"
              value={testDate}
              onChange={(event) => setTestDate(event.target.value)}
            />
            <Input
              label="Jam (08:00 - 17:00)"
              type="time"
              min="08:00"
              max="17:00"
              value={testTime}
              onChange={(event) => setTestTime(event.target.value)}
            />
            <div className="sm:col-span-2">
              <Input
                label="Catatan (opsional)"
                value={driveNote}
                onChange={(event) => setDriveNote(event.target.value)}
                placeholder="Contoh: Ingin cek kondisi AC dan kaki-kaki"
                maxLength={500}
              />
            </div>
            <Button
              type="submit"
              loading={driveBusy}
              disabled={driveBusy}
              className="sm:col-span-2"
            >
              Pesan Test Drive
            </Button>
          </form>
          {driveNotice ? (
            <p
              role="status"
              className={`mt-3 rounded-lg p-3 text-sm ${
                driveNotice.tone === "error"
                  ? "bg-amber-50 text-amber-800"
                  : "bg-accent-50 text-accent-800"
              }`}
            >
              {driveNotice.text}
            </p>
          ) : null}
        </Card>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href={
            compareSlug
              ? `/bandingkan?a=${encodeURIComponent(car.slug)}&b=${encodeURIComponent(compareSlug)}`
              : `/bandingkan?a=${encodeURIComponent(car.slug)}`
          }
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

type GoogleCredentialResponse = {
  credential?: string;
};

type GoogleIdentityWindow = Window & {
  google?: {
    accounts?: {
      id?: {
        initialize: (config: {
          client_id: string;
          callback: (response: GoogleCredentialResponse) => void;
          ux_mode?: "popup" | "redirect";
        }) => void;
        renderButton: (
          parent: HTMLElement,
          options: {
            type?: "standard" | "icon";
            theme?: "outline" | "filled_blue" | "filled_black";
            size?: "large" | "medium" | "small";
            shape?: "rectangular" | "pill" | "circle" | "square";
          },
        ) => void;
      };
    };
  };
};

const googleClientId = (process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "").trim();

function GoogleMark() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 48 48"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

export function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [notice, setNotice] = useState("");
  const [gisReady, setGisReady] = useState(false);
  const [gisError, setGisError] = useState(false);
  const [googlePending, setGooglePending] = useState(false);
  const googleButtonRef = useRef<HTMLDivElement | null>(null);
  const isRegister = mode === "register";
  const canSubmit = isRegister
    ? name.trim().length >= 2 &&
      identifier.trim().length > 0 &&
      password.length >= 8 &&
      acceptedTerms
    : identifier.trim().length > 0 && password.length > 0;

  useEffect(() => {
    if (!googleClientId) return;
    let cancelled = false;

    async function handleCredential(response: GoogleCredentialResponse) {
      const idToken = response.credential?.trim();
      if (!idToken) {
        setNotice("Google tidak mengembalikan token login. Coba lagi.");
        return;
      }

      setGooglePending(true);
      setNotice("Memverifikasi akun Google...");
      try {
        const hasil = await apiFetch<VerifikasiMeta>("/api/auth/google", {
          method: "POST",
          body: JSON.stringify({ idToken }),
        });
        try {
          window.sessionStorage.setItem(
            VERIFIKASI_META_KEY,
            JSON.stringify(hasil),
          );
        } catch {
          // Abaikan bila sessionStorage dibatasi; cookie verifikasi tetap aktif.
        }
        router.push("/verifikasi");
      } catch (error) {
        setNotice(
          error instanceof Error
            ? error.message
            : "Gagal masuk dengan Google. Coba lagi.",
        );
        setGooglePending(false);
      }
    }

    function renderGoogleButton() {
      if (cancelled || !googleButtonRef.current) return false;
      const gsi = (window as GoogleIdentityWindow).google?.accounts?.id;
      if (!gsi) return false;

      googleButtonRef.current.innerHTML = "";
      gsi.initialize({
        client_id: googleClientId,
        callback: (response) => {
          void handleCredential(response);
        },
        ux_mode: "popup",
      });
      gsi.renderButton(googleButtonRef.current, {
        type: "icon",
        shape: "circle",
        size: "large",
        theme: "outline",
      });
      setGisReady(true);
      setGisError(false);
      return true;
    }

    if (renderGoogleButton()) {
      return () => {
        cancelled = true;
      };
    }

    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]',
    );
    const script = existing ?? document.createElement("script");
    if (!existing) {
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }

    const onLoad = () => {
      if (!renderGoogleButton() && !cancelled) {
        setGisError(true);
      }
    };
    const onError = () => {
      if (!cancelled) setGisError(true);
    };

    script.addEventListener("load", onLoad);
    script.addEventListener("error", onError);
    return () => {
      cancelled = true;
      script.removeEventListener("load", onLoad);
      script.removeEventListener("error", onError);
    };
  }, [router]);

  function switchMode(nextMode: "login" | "register") {
    setMode(nextMode);
    setNotice("");
    setShowPassword(false);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(
      isRegister
        ? "Pendaftaran memakai akun Google. Tekan tombol Google di bawah untuk membuat akun baru."
        : "AUTONEX memakai login Google. Tekan tombol Google di bawah untuk masuk.",
    );
  }

  return (
    <div className="fixed inset-0 z-[60] flex justify-center overflow-y-auto bg-brand-900/45 sm:p-6">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
        className="my-auto flex min-h-screen w-full max-w-[448px] flex-col bg-white px-4 pb-6 pt-5 sm:min-h-0 sm:max-w-sm sm:rounded-2xl sm:p-5 sm:shadow-card"
      >
        <div className="flex items-center justify-between">
          <h1 id="auth-title" className="text-xl font-bold text-brand-900">
            {isRegister ? "Daftar" : "Masuk"}
          </h1>
          <Link
            href="/"
            aria-label="Tutup"
            className="grid min-h-11 min-w-11 place-items-center rounded-lg text-brand-900 hover:bg-brand-50"
          >
            <X aria-hidden="true" size={24} />
          </Link>
        </div>

        <form className="mt-5 grid gap-3" onSubmit={submit}>
          {isRegister ? (
            <>
              <label className="sr-only" htmlFor="auth-name">
                Nama
              </label>
              <input
                id="auth-name"
                autoComplete="name"
                required
                minLength={2}
                maxLength={100}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Nama"
                className="h-14 w-full rounded-2xl border border-silver bg-white px-4 text-base text-brand-900 placeholder:text-brand-300 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100"
              />
            </>
          ) : null}
          <label className="sr-only" htmlFor="auth-identifier">
            Nomor handphone atau email
          </label>
          <input
            id="auth-identifier"
            autoComplete="username"
            required
            value={identifier}
            onChange={(event) => setIdentifier(event.target.value)}
            placeholder="Nomor handphone atau email"
            className={`h-14 w-full rounded-2xl border ${isRegister ? "border-silver" : "border-brand-900"} bg-white px-4 text-base text-brand-900 placeholder:text-brand-300 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100`}
          />
          <div className="relative">
            <label className="sr-only" htmlFor="auth-password">
              Kata Sandi
            </label>
            <input
              id="auth-password"
              type={showPassword ? "text" : "password"}
              autoComplete={isRegister ? "new-password" : "current-password"}
              required
              minLength={isRegister ? 8 : undefined}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Kata Sandi"
              className="h-14 w-full rounded-2xl border border-silver bg-white px-4 pr-14 text-base text-brand-900 placeholder:text-brand-300 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100"
            />
            <button
              type="button"
              aria-label={
                showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
              }
              aria-pressed={showPassword}
              className="absolute inset-y-0 right-0 grid min-h-11 w-12 place-items-center rounded-r-2xl text-brand-400 hover:text-brand-600"
              onClick={() => setShowPassword((visible) => !visible)}
            >
              {showPassword ? (
                <EyeOff aria-hidden="true" size={21} />
              ) : (
                <Eye aria-hidden="true" size={21} />
              )}
            </button>
          </div>

          {isRegister ? (
            <label className="flex cursor-pointer items-start gap-3 px-1 text-sm leading-6 text-brand-600">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(event) => setAcceptedTerms(event.target.checked)}
                className="mt-1 h-5 w-5 shrink-0 accent-accent-500"
              />
              <span>
                Dengan mendaftar, saya menyetujui{" "}
                <span className="font-semibold text-accent-600">
                  Syarat &amp; Ketentuan
                </span>{" "}
                dan{" "}
                <span className="font-semibold text-accent-600">
                  Kebijakan Privasi
                </span>{" "}
                AUTONEX.
              </span>
            </label>
          ) : (
            <div className="flex justify-end">
              <button
                type="button"
                className="min-h-10 text-sm font-semibold text-accent-600 hover:text-accent-700"
                onClick={() =>
                  setNotice(
                    "Pemulihan kata sandi akan tersedia setelah layanan akun AUTONEX terhubung.",
                  )
                }
              >
                Lupa kata sandi?
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={!canSubmit}
            className="mt-1 min-h-12 w-full rounded-md bg-accent-500 px-4 text-base font-semibold text-white transition-colors hover:bg-accent-600 disabled:cursor-not-allowed disabled:bg-silver disabled:text-brand-400"
          >
            {isRegister ? "Daftar" : "Masuk"}
          </button>
        </form>

        <div className="mt-6 flex items-center gap-3 text-brand-600">
          <span aria-hidden="true" className="h-px flex-1 bg-silver" />
          <span className="text-sm">
            Atau {isRegister ? "daftar" : "masuk"} dengan
          </span>
          <span aria-hidden="true" className="h-px flex-1 bg-silver" />
        </div>
        <div className="mt-4 flex flex-col items-center">
          <div className="relative h-12 w-12">
            <button
              type="button"
              disabled={googlePending}
              aria-label={
                isRegister ? "Daftar dengan Google" : "Masuk dengan Google"
              }
              className="grid h-12 w-12 place-items-center rounded-full border border-silver bg-white transition-colors hover:bg-brand-50 disabled:cursor-wait disabled:opacity-60"
              onClick={() => {
                if (!googleClientId) {
                  setNotice(
                    "Login Google belum dikonfigurasi. Isi NEXT_PUBLIC_GOOGLE_CLIENT_ID di .env.local dan GOOGLE_CLIENT_ID di api/.env.",
                  );
                } else if (gisError) {
                  setNotice(
                    "Layanan Google tidak dapat dimuat. Periksa koneksi atau nonaktifkan pemblokir pelacak browser.",
                  );
                } else {
                  setNotice("Menyiapkan tombol Google, tunggu sebentar...");
                }
              }}
            >
              <GoogleMark />
            </button>
            <div
              ref={googleButtonRef}
              className={`absolute inset-0 flex items-center justify-center overflow-hidden rounded-full ${
                gisReady && !googlePending
                  ? "opacity-0"
                  : "pointer-events-none opacity-0"
              }`}
            />
          </div>
        </div>
        {notice ? (
          <p
            role="status"
            className="mt-4 rounded-lg bg-accent-50 p-3 text-sm text-accent-800"
          >
            {notice}
          </p>
        ) : null}
        <p className="mt-auto pt-6 text-center text-sm text-brand-600">
          {isRegister ? "Sudah punya akun?" : "Belum punya akun?"}{" "}
          <button
            type="button"
            className="font-semibold text-accent-600 hover:text-accent-700"
            onClick={() => switchMode(isRegister ? "login" : "register")}
          >
            {isRegister ? "Masuk" : "Daftar"}
          </button>
        </p>
      </section>
    </div>
  );
}

export function VerifyPage() {
  const router = useRouter();
  const { signIn } = useAuth();
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [targetEmail, setTargetEmail] = useState("");
  const [notice, setNotice] = useState("");
  const [noticeTone, setNoticeTone] = useState<"error" | "info">("error");
  const [cooldown, setCooldown] = useState(60);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const raw = window.sessionStorage.getItem(VERIFIKASI_META_KEY);
        if (raw) {
          const meta = JSON.parse(raw) as Partial<VerifikasiMeta>;
          if (typeof meta.email === "string") setTargetEmail(meta.email);
          if (
            typeof meta.cooldownDetik === "number" &&
            meta.cooldownDetik >= 0
          ) {
            setCooldown(meta.cooldownDetik);
          }
        }
      } catch {
        // Abaikan bila sessionStorage tidak tersedia.
      }
    });
    return () => {
      active = false;
    };
  }, []);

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

  async function submitVerify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const kode = digits.join("");
    if (kode.length !== 6) {
      setNoticeTone("error");
      setNotice("Masukkan 6 digit kode verifikasi.");
      return;
    }

    setSubmitting(true);
    setNotice("");
    try {
      const data = await apiFetch<{
        user: { id: string; email: string; nama: string; role: DemoRole };
      }>("/api/auth/verifikasi", {
        method: "POST",
        body: JSON.stringify({ kode }),
      });

      try {
        window.sessionStorage.removeItem(VERIFIKASI_META_KEY);
      } catch {
        // Abaikan error sessionStorage.
      }

      signIn(
        {
          id: data.user.id,
          name: data.user.nama,
          email: data.user.email,
          role: data.user.role,
        },
        "api",
      );
      void showToast(
        "success",
        `Login berhasil. Selamat datang, ${data.user.nama}.`,
      );
      router.push(roleHomePath(data.user.role));
    } catch (error) {
      setNoticeTone("error");
      setNotice(
        error instanceof Error ? error.message : "Kode verifikasi tidak valid.",
      );
      setSubmitting(false);
    }
  }

  async function resend() {
    setResending(true);
    setNotice("");
    try {
      const data = await apiFetch<VerifikasiMeta>("/api/auth/kirim-ulang", {
        method: "POST",
      });
      try {
        window.sessionStorage.setItem(
          VERIFIKASI_META_KEY,
          JSON.stringify(data),
        );
      } catch {
        // Abaikan error sessionStorage.
      }
      if (data.email) setTargetEmail(data.email);
      setCooldown(data.cooldownDetik || 60);
      setDigits(["", "", "", "", "", ""]);
      setNoticeTone("info");
      setNotice("Kode verifikasi baru telah dikirim ke email Anda.");
      inputs.current[0]?.focus();
    } catch (error) {
      setNoticeTone("error");
      setNotice(
        error instanceof Error ? error.message : "Gagal mengirim ulang kode.",
      );
    } finally {
      setResending(false);
    }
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
          {targetEmail
            ? `Kode enam digit dikirim ke ${targetEmail} dan berlaku selama 10 menit.`
            : "Kode enam digit berlaku selama 10 menit."}
        </p>
        <form className="mt-6 grid gap-4" onSubmit={submitVerify}>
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
          <Button type="submit" disabled={submitting}>
            {submitting ? "Memverifikasi..." : "Verifikasi"}
          </Button>
        </form>
        {notice ? (
          <p
            role="alert"
            className={`mt-4 rounded-lg p-3 text-sm ${
              noticeTone === "info"
                ? "bg-accent-50 text-accent-800"
                : "bg-amber-50 text-amber-800"
            }`}
          >
            {notice}
          </p>
        ) : null}
        <Button
          className="mt-4 w-full"
          variant="secondary"
          disabled={cooldown > 0 || resending}
          onClick={resend}
        >
          {resending
            ? "Mengirim..."
            : `Kirim Ulang Kode${cooldown > 0 ? ` (${cooldown} detik)` : ""}`}
        </Button>
        <p className="mt-3 text-xs text-brand-400">
          Kode sudah kedaluwarsa? Kirim ulang kode atau{" "}
          <Link href="/masuk" className="font-semibold text-accent-600">
            masuk ulang
          </Link>
          .
        </p>
      </Card>
    </div>
  );
}
