"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import {
  ChevronDown,
  Globe,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Search,
  X,
} from "lucide-react";
import { brands, cities } from "@/lib/data";
import { useAuth } from "@/components/auth-provider";

const publicLinks = [
  { href: "/mobil", label: "Katalog" },
  { href: "/jual-mobil", label: "Jual Mobil" },
  { href: "/tukar-tambah", label: "Tukar Tambah" },
  { href: "/bandingkan", label: "Bandingkan" },
  { href: "/artikel", label: "Artikel" },
  { href: "/faq", label: "FAQ" },
  { href: "/tentang-kami", label: "Tentang Kami" },
];
const simulatorLink = { href: "/simulasi-cicilan", label: "Simulasi Cicilan" };
const buyerLinks = [
  { href: "/akun/wishlist", label: "Wishlist" },
  { href: "/chat", label: "Chat" },
  { href: "/akun/aktivitas", label: "Riwayat Aktivitas" },
  { href: "/akun/profil", label: "Profil Saya" },
];
const sellerLinks = [
  { href: "/penjual/iklan", label: "Iklan Saya" },
  { href: "/penjual/calon-pembeli", label: "Calon Pembeli" },
  { href: "/penjual/penawaran", label: "Penawaran Masuk" },
  { href: "/chat", label: "Chat" },
  { href: "/penjual/profil", label: "Profil Penjual" },
];
const adminLinks = [
  { href: "/admin/pengguna", label: "Kelola Pengguna" },
  { href: "/admin/merk", label: "Master Merk" },
  { href: "/admin/artikel", label: "Kelola Artikel" },
];
const popularCities = [
  "Jakarta Selatan",
  "Surabaya",
  "Bandung",
  "Yogyakarta",
].filter((city) => cities.includes(city));
const footerBrands = ["Toyota", "Honda", "Suzuki", "Mitsubishi"].filter(
  (brand) => brands.includes(brand),
);

export function SiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { account, signOut, homePath } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchCity, setSearchCity] = useState("");
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState("");
  const sellerWorkspace =
    pathname.startsWith("/penjual/iklan") ||
    pathname === "/penjual/calon-pembeli" ||
    pathname === "/penjual/penawaran" ||
    pathname === "/penjual/profil";
  const chatArea =
    account?.role === "SELLER"
      ? "seller"
      : account?.role === "ADMIN"
        ? "admin"
        : "buyer";
  const area = pathname.startsWith("/admin")
    ? "admin"
    : sellerWorkspace
      ? "seller"
      : pathname.startsWith("/akun")
        ? "buyer"
        : pathname.startsWith("/chat")
          ? chatArea
          : "public";
  const workspaceLinks =
    area === "admin"
      ? adminLinks
      : area === "seller"
        ? sellerLinks
        : buyerLinks;
  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    if (searchCity) params.set("kota", searchCity);
    router.push(`/mobil${params.size ? `?${params.toString()}` : ""}`);
  }
  const roleLabel =
    account?.role === "ADMIN"
      ? "Admin"
      : account?.role === "SELLER"
        ? "Penjual"
        : account?.role === "BUYER"
          ? "Pembeli"
          : "";
  function isLinkActive(href: string) {
    return (
      pathname === href ||
      (href === "/artikel" && pathname.startsWith("/artikel/")) ||
      (href === "/chat" && pathname.startsWith("/chat/"))
    );
  }
  function submitNewsletter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = newsletterEmail.trim();
    if (!email) return;
    try {
      const stored = window.localStorage.getItem("autonex-demo-newsletter");
      const list = stored ? (JSON.parse(stored) as string[]) : [];
      if (!list.includes(email)) list.push(email);
      window.localStorage.setItem(
        "autonex-demo-newsletter",
        JSON.stringify(list),
      );
    } catch {
      // Abaikan kegagalan penyimpanan lokal pada mode demo.
    }
    setNewsletterStatus(
      "Terima kasih! Email kamu tersimpan di perangkat ini. Newsletter aktif saat layanan diluncurkan.",
    );
    setNewsletterEmail("");
  }
  function logout() {
    signOut();
    setMenuOpen(false);
    router.push("/");
  }

  return (
    <>
      {area === "public" ? (
        <>
          <div className="bg-white text-brand-900">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6 lg:flex-nowrap lg:px-8">
              <Link
                href="/"
                className="order-1 rounded-sm text-xl font-bold tracking-[0.08em]"
                aria-label="AUTONEX, beranda"
              >
                AUTONEX
              </Link>
              <form
                className="order-3 flex w-full min-w-0 flex-wrap items-center gap-2 lg:order-1 lg:w-auto lg:flex-1 lg:flex-nowrap"
                onSubmit={submitSearch}
              >
                <div className="order-1 flex w-full min-w-0 rounded-lg shadow-sm lg:order-2 lg:w-auto lg:flex-1 lg:rounded-none lg:shadow-none">
                  <label className="sr-only" htmlFor="header-car-search">
                    Cari merek atau model mobil
                  </label>
                  <input
                    id="header-car-search"
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Cari merek, model, atau tipe mobil..."
                    className="min-h-11 min-w-0 flex-1 rounded-l-lg border border-silver bg-white px-3 text-sm text-brand-900 placeholder:text-brand-300 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100"
                  />
                  <button
                    type="submit"
                    aria-label="Cari mobil"
                    className="inline-flex min-h-11 min-w-12 items-center justify-center rounded-r-lg bg-accent-500 text-white hover:bg-accent-600"
                  >
                    <Search aria-hidden="true" size={20} />
                  </button>
                </div>
                <label className="sr-only" htmlFor="header-city">
                  Pilih kota
                </label>
                <div className="relative order-2 w-full min-w-0 shrink-0 lg:order-1 lg:w-48">
                  <MapPin
                    aria-hidden="true"
                    size={16}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-brand-400"
                  />
                  <select
                    id="header-city"
                    aria-label="Pilih kota"
                    value={searchCity}
                    onChange={(event) => setSearchCity(event.target.value)}
                    className="min-h-11 w-full appearance-none rounded-lg border border-silver bg-white pl-9 pr-9 text-sm text-brand-900 shadow-sm focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100"
                  >
                    <option value="">Semua kota</option>
                    {cities.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    aria-hidden="true"
                    size={16}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-brand-400"
                  />
                </div>
              </form>
              <div className="order-2 ml-auto flex shrink-0 items-center gap-2 lg:order-2">
                {account ? (
                  <>
                    <Link
                      className="inline-flex min-h-11 max-w-[9rem] items-center truncate px-2 text-sm font-semibold text-brand-600 hover:text-accent-600 sm:max-w-[12rem]"
                      href={homePath}
                      title={`${account.name} (${roleLabel})`}
                    >
                      {account.name}
                    </Link>
                    <button
                      type="button"
                      onClick={logout}
                      className="hidden min-h-11 items-center px-2 text-sm font-medium text-brand-400 hover:text-accent-600 sm:inline-flex"
                    >
                      Keluar
                    </button>
                  </>
                ) : (
                  <Link
                    className="inline-flex min-h-11 items-center rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
                    href="/masuk"
                  >
                    Login/daftar
                  </Link>
                )}
                <button
                  type="button"
                  aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
                  aria-expanded={menuOpen}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-brand-600 hover:bg-brand-50 lg:hidden"
                  onClick={() => setMenuOpen((open) => !open)}
                >
                  {menuOpen ? <X size={20} /> : <Menu size={20} />}
                </button>
              </div>
            </div>
          </div>
          <header className="relative z-10 bg-brand-600 text-white">
            <div className="mx-auto hidden min-h-12 max-w-7xl items-center justify-between px-4 sm:px-6 lg:flex lg:px-8">
              <nav
                className="hidden items-center gap-6 lg:flex"
                aria-label="Navigasi utama"
              >
                {publicLinks.map((item) => (
                  <Link
                    key={item.href}
                    className={`min-h-11 content-center text-sm font-medium transition-colors hover:text-accent-200 ${isLinkActive(item.href) ? "font-semibold text-white" : "text-brand-100"}`}
                    href={item.href}
                  >
                    {item.label}
                  </Link>
                ))}
                <Link
                  className={`min-h-11 content-center text-sm font-medium transition-colors hover:text-accent-200 ${pathname === simulatorLink.href ? "font-semibold text-white" : "text-brand-100"}`}
                  href={simulatorLink.href}
                >
                  {simulatorLink.label}
                </Link>
              </nav>
            </div>
            {menuOpen ? (
              <nav
                className="grid gap-1 border-t border-white/15 px-4 py-3 lg:hidden"
                aria-label="Navigasi seluler"
              >
                {publicLinks.map((item) => (
                  <Link
                    key={item.href}
                    className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-brand-100 hover:bg-white/10 hover:text-white"
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                  >
                    {item.label}
                  </Link>
                ))}
                <Link
                  className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-brand-100 hover:bg-white/10 hover:text-white"
                  href={simulatorLink.href}
                  onClick={() => setMenuOpen(false)}
                >
                  {simulatorLink.label}
                </Link>
                {account ? (
                  <>
                    <Link
                      className="flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-white hover:bg-white/10"
                      href={homePath}
                      onClick={() => setMenuOpen(false)}
                    >
                      {account.name} ({roleLabel})
                    </Link>
                    <button
                      type="button"
                      className="flex min-h-11 items-center rounded-lg px-3 text-left text-sm font-medium text-brand-100 hover:bg-white/10 hover:text-white"
                      onClick={logout}
                    >
                      Keluar
                    </button>
                  </>
                ) : (
                  <Link
                    className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-brand-100 hover:bg-white/10 hover:text-white"
                    href="/masuk"
                    onClick={() => setMenuOpen(false)}
                  >
                    Login/daftar
                  </Link>
                )}
              </nav>
            ) : null}
          </header>
        </>
      ) : (
        <header className="relative z-10 bg-brand-600 text-white">
          <div className="mx-auto flex min-h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <Link
              href="/"
              className="rounded-sm text-xl font-bold tracking-[0.08em]"
              aria-label="AUTONEX, beranda"
            >
              AUTONEX
            </Link>
            <nav
              className="hidden items-center gap-5 lg:flex"
              aria-label="Navigasi utama"
            >
              {publicLinks.map((item) => (
                <Link
                  key={item.href}
                  className={`min-h-11 content-center text-sm font-medium transition-colors hover:text-accent-200 ${isLinkActive(item.href) ? "text-white" : "text-brand-100"}`}
                  href={item.href}
                >
                  {item.label}
                </Link>
              ))}
              <Link
                className={`min-h-11 content-center text-sm font-medium transition-colors hover:text-accent-200 ${pathname === simulatorLink.href ? "text-white" : "text-brand-100"}`}
                href={simulatorLink.href}
              >
                {simulatorLink.label}
              </Link>
              {account ? (
                <>
                  <Link
                    className="inline-flex min-h-11 max-w-[12rem] items-center truncate px-2 text-sm font-semibold text-white hover:text-accent-200"
                    href={homePath}
                    title={`${account.name} (${roleLabel})`}
                  >
                    {account.name}
                  </Link>
                  <button
                    type="button"
                    onClick={logout}
                    className="inline-flex min-h-11 items-center rounded-lg border border-white/30 px-4 text-sm font-semibold hover:bg-white/10"
                  >
                    Keluar
                  </button>
                </>
              ) : (
                <Link
                  className="inline-flex min-h-11 items-center rounded-lg border border-white/30 px-4 text-sm font-semibold hover:bg-white/10"
                  href="/masuk"
                >
                  Masuk
                </Link>
              )}
            </nav>
            <button
              type="button"
              aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
              aria-expanded={menuOpen}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg hover:bg-white/10 lg:hidden"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
          {menuOpen ? (
            <nav
              className="grid gap-1 border-t border-white/15 px-4 py-3 lg:hidden"
              aria-label="Navigasi seluler"
            >
              {publicLinks.map((item) => (
                <Link
                  key={item.href}
                  className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium hover:bg-white/10"
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
              <Link
                className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium hover:bg-white/10"
                href={simulatorLink.href}
                onClick={() => setMenuOpen(false)}
              >
                {simulatorLink.label}
              </Link>
              {account ? (
                <>
                  <Link
                    className="flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold hover:bg-white/10"
                    href={homePath}
                    onClick={() => setMenuOpen(false)}
                  >
                    {account.name} ({roleLabel})
                  </Link>
                  <button
                    type="button"
                    className="flex min-h-11 items-center rounded-lg px-3 text-left text-sm font-medium hover:bg-white/10"
                    onClick={logout}
                  >
                    Keluar
                  </button>
                </>
              ) : (
                <Link
                  className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium hover:bg-white/10"
                  href="/masuk"
                  onClick={() => setMenuOpen(false)}
                >
                  Masuk
                </Link>
              )}
            </nav>
          ) : null}
        </header>
      )}
      <div className="bg-brand-50">
        <p className="mx-auto max-w-7xl px-4 py-1.5 text-xs text-brand-400 sm:px-6 lg:px-8">
          Pratinjau Fase 1. Data yang tampil merupakan data contoh.
        </p>
      </div>
      {area === "public" ? (
        <main className="w-full min-w-0 flex-1">{children}</main>
      ) : (
        <div className="mx-auto w-full min-w-0 max-w-7xl flex-1 px-4 py-5 sm:px-6 lg:px-8">
          <div className="grid min-w-0 gap-6 lg:grid-cols-[230px_minmax(0,1fr)]">
            <aside
              className={`min-w-0 rounded-2xl ${area === "buyer" ? "border border-silver bg-white" : "bg-brand-900 text-white"} p-3 md:p-4`}
            >
              <p
                className={`px-3 pb-2 pt-1 text-xs font-semibold uppercase tracking-wide ${area === "buyer" ? "text-brand-400" : "text-brand-200"}`}
              >
                {area === "buyer"
                  ? "Akun Pembeli"
                  : area === "seller"
                    ? "Area Penjual"
                    : "Area Admin"}
              </p>
              <nav
                aria-label={`Navigasi ${area}`}
                className="flex min-w-0 gap-1 overflow-x-auto lg:grid"
              >
                {workspaceLinks.map((item) => (
                  <Link
                    key={item.href}
                    className={`flex min-h-11 shrink-0 items-center rounded-lg px-3 text-sm font-medium transition-colors ${isLinkActive(item.href) ? (area === "buyer" ? "bg-brand-100 text-brand-600" : "bg-brand-700 text-white") : area === "buyer" ? "text-brand-400 hover:bg-brand-50 hover:text-brand-600" : "text-brand-200 hover:bg-brand-800 hover:text-white"}`}
                    href={item.href}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </aside>
            <main className="min-w-0">{children}</main>
          </div>
        </div>
      )}
      <footer className="mt-12 bg-brand-600 text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-3">
              <Link
                href="/"
                className="inline-block font-heading text-xl font-bold tracking-[0.08em]"
              >
                AUTONEX
              </Link>
              <p className="mt-5 max-w-sm text-sm leading-relaxed text-brand-200">
                AUTONEX merupakan katalog jual beli mobil bekas yang membantu
                pembeli dan penjual menemukan informasi harga, spesifikasi, dan
                simulasi cicilan yang lebih jelas.
              </p>
              <div
                aria-hidden="true"
                className="mt-6 flex items-center gap-4 text-brand-300"
              >
                <Globe size={18} />
                <Mail size={18} />
                <MessageCircle size={18} />
              </div>
            </div>
            <div className="lg:col-span-9">
              <div className="mb-10">
                <h2 className="font-heading text-[1.25rem] font-bold text-white">
                  Berlangganan Newsletter Kami
                </h2>
                <p className="mt-2 text-sm text-brand-200">
                  Dapatkan info stok terbaru, promo, dan tips membeli mobil
                  bekas langsung ke email Anda.
                </p>
                <form
                  className="mt-5 flex w-full max-w-md"
                  onSubmit={submitNewsletter}
                >
                  <label className="sr-only" htmlFor="newsletter-email">
                    Alamat email
                  </label>
                  <input
                    id="newsletter-email"
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(event) => setNewsletterEmail(event.target.value)}
                    placeholder="Alamat email"
                    className="min-h-12 min-w-0 flex-1 rounded-l-lg border border-transparent bg-white px-4 text-sm text-brand-900 placeholder:text-brand-400 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-300"
                  />
                  <button
                    type="submit"
                    className="min-h-12 shrink-0 rounded-r-lg bg-accent-500 px-6 text-sm font-semibold text-white transition-colors hover:bg-accent-600"
                  >
                    Kirim
                  </button>
                </form>
                {newsletterStatus ? (
                  <p
                    role="status"
                    className="mt-3 max-w-md text-xs leading-relaxed text-brand-200"
                  >
                    {newsletterStatus}
                  </p>
                ) : null}
              </div>
              <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
                <nav aria-label="Layanan AUTONEX">
                  <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-300">
                    Layanan
                  </h2>
                  <ul className="mt-3 flex flex-col text-sm text-brand-100">
                    <li>
                      <Link
                        className="inline-flex min-h-11 items-center transition-colors hover:text-accent-300"
                        href="/mobil"
                      >
                        Katalog mobil
                      </Link>
                    </li>
                    <li>
                      <Link
                        className="inline-flex min-h-11 items-center transition-colors hover:text-accent-300"
                        href="/jual-mobil"
                      >
                        Jual mobil
                      </Link>
                    </li>
                    <li>
                      <Link
                        className="inline-flex min-h-11 items-center transition-colors hover:text-accent-300"
                        href="/tukar-tambah"
                      >
                        Tukar tambah
                      </Link>
                    </li>
                    <li>
                      <Link
                        className="inline-flex min-h-11 items-center transition-colors hover:text-accent-300"
                        href="/simulasi-cicilan"
                      >
                        Simulasi cicilan
                      </Link>
                    </li>
                  </ul>
                </nav>
                <nav aria-label="Bantuan AUTONEX">
                  <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-300">
                    Bantuan
                  </h2>
                  <ul className="mt-3 flex flex-col text-sm text-brand-100">
                    <li>
                      <Link
                        className="inline-flex min-h-11 items-center transition-colors hover:text-accent-300"
                        href="/faq"
                      >
                        FAQ
                      </Link>
                    </li>
                    <li>
                      <Link
                        className="inline-flex min-h-11 items-center transition-colors hover:text-accent-300"
                        href="/artikel"
                      >
                        Artikel &amp; panduan
                      </Link>
                    </li>
                    <li>
                      <Link
                        className="inline-flex min-h-11 items-center transition-colors hover:text-accent-300"
                        href="/bandingkan"
                      >
                        Bandingkan mobil
                      </Link>
                    </li>
                    <li>
                      <Link
                        className="inline-flex min-h-11 items-center transition-colors hover:text-accent-300"
                        href="/tentang-kami"
                      >
                        Tentang kami
                      </Link>
                    </li>
                  </ul>
                </nav>
                <nav aria-label="Merek populer AUTONEX">
                  <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-300">
                    Merek populer
                  </h2>
                  <ul className="mt-3 flex flex-col text-sm text-brand-100">
                    {footerBrands.map((brand) => (
                      <li key={brand}>
                        <Link
                          className="inline-flex min-h-11 items-center transition-colors hover:text-accent-300"
                          href={`/mobil?merk=${encodeURIComponent(brand)}`}
                        >
                          {brand}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
                <nav aria-label="Kota populer AUTONEX">
                  <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-300">
                    Kota populer
                  </h2>
                  <ul className="mt-3 flex flex-col text-sm text-brand-100">
                    {popularCities.map((city) => (
                      <li key={city}>
                        <Link
                          className="inline-flex min-h-11 items-center transition-colors hover:text-accent-300"
                          href={`/mobil?kota=${encodeURIComponent(city)}`}
                        >
                          {city}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              </div>
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 py-6 text-center">
          <p className="text-xs text-brand-300">© 2026 AUTONEX.</p>
        </div>
      </footer>
    </>
  );
}
